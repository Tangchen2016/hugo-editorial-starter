#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execAsync = promisify(exec);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HUGO_TOML = path.join(ROOT, 'config/_default/hugo.toml');
const BLOG_DIR = path.join(ROOT, 'content/blog');
const AUTH_FILE = path.join(ROOT, '.studio-auth.json');
const DEPLOY_FILE = path.join(ROOT, '.studio-deploy.json');
const PORT = Number(process.env.STUDIO_PORT || 4321);
const SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const SESSIONS = new Map();

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

async function ensureAuthFile() {
  try {
    const raw = await fs.readFile(AUTH_FILE, 'utf-8');
    return { created: false, auth: JSON.parse(raw) };
  } catch {
    const username = 'admin';
    const plainPassword = crypto.randomBytes(9).toString('base64url');
    const salt = crypto.randomBytes(16).toString('hex');
    const auth = { username, salt, hash: hashPassword(plainPassword, salt), createdAt: new Date().toISOString() };
    await fs.writeFile(AUTH_FILE, JSON.stringify(auth, null, 2), { mode: 0o600 });
    return { created: true, auth, plainPassword };
  }
}

function getSessionUser(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/(?:^|;\s*)studio_sid=([^;]+)/);
  if (!m) return null;
  const sess = SESSIONS.get(m[1]);
  if (!sess || sess.exp < Date.now()) {
    if (sess) SESSIONS.delete(m[1]);
    return null;
  }
  return sess.username;
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { fm: {}, rawFm: '', body: md };
  const rawFm = m[1], body = m[2];
  const fm = {};
  for (const line of rawFm.split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const k = kv[1], v = kv[2].trim();
    if (v === 'true') fm[k] = true;
    else if (v === 'false') fm[k] = false;
    else if (v.startsWith('[') && v.endsWith(']')) {
      fm[k] = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      fm[k] = v.replace(/^["']|["']$/g, '');
    }
  }
  return { fm, rawFm, body };
}

async function listPosts() {
  const entries = await fs.readdir(BLOG_DIR, { withFileTypes: true });
  const posts = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const slug = ent.name;
    const mdPath = path.join(BLOG_DIR, slug, 'index.md');
    try {
      const content = await fs.readFile(mdPath, 'utf-8');
      const { fm, body } = parseFrontmatter(content);
      const files = await fs.readdir(path.join(BLOG_DIR, slug));
      const hasCover = files.some(f => f.startsWith('cover.'));
      const cjk = (body.match(/[\u4e00-\u9fff]/g) || []).length;
      const words = cjk + (body.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
      posts.push({
        slug,
        title: fm.title || slug,
        date: (fm.date || '').slice(0, 10),
        draft: Boolean(fm.draft),
        featured: Boolean(fm.featured),
        category: Array.isArray(fm.categories) ? fm.categories[0] || '' : (fm.categories || ''),
        tags: Array.isArray(fm.tags) ? fm.tags : [],
        description: fm.description || '',
        words,
        hasCover
      });
    } catch { /* skip non-post dirs */ }
  }
  posts.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return posts;
}

const PARAM_DEFAULTS = {
  style: 'editorial',
  particles: 'constellation',
  cursor: 'glow',
  click: 'burst',
  uifx: 'progress,cardglow,gridbg,cursorblink',
  protectCopy: true,
  maxCopyChars: 280,
  protectWatermark: true,
  watermarkOpacity: 0.055,
  protectZeroWidth: true,
  protectNoScript: true,
  protectDrag: true,
  protectPrint: true,
  protectShortcuts: true,
  protectAutomation: true,
  protectAiHoneypot: true
};

async function readParams() {
  const txt = await fs.readFile(HUGO_TOML, 'utf-8');
  const sec = txt.match(/\[params\]([\s\S]*?)(?=\n\[|$)/);
  const res = { ...PARAM_DEFAULTS };
  if (!sec) return res;
  for (const line of sec[1].split(/\r?\n/)) {
    const clean = line.replace(/#.*$/, '').trim();
    const m = clean.match(/^([A-Za-z0-9_]+)\s*=\s*(.+)$/);
    if (!m) continue;
    const k = m[1], v = m[2].trim();
    if (v === 'true') res[k] = true;
    else if (v === 'false') res[k] = false;
    else if (/^-?\d+(\.\d+)?$/.test(v)) res[k] = Number(v);
    else res[k] = v.replace(/^["']|["']$/g, '');
  }
  return res;
}

async function writeParams(patch) {
  const cur = await readParams();
  const next = { ...cur, ...patch };
  const txt = await fs.readFile(HUGO_TOML, 'utf-8');
  const lines = ['[params]'];
  for (const [k, v] of Object.entries(next)) {
    if (typeof v === 'string') lines.push(`  ${k} = ${JSON.stringify(v)}`);
    else lines.push(`  ${k} = ${v}`);
  }
  const block = lines.join('\n') + '\n';
  const updated = /\[params\][\s\S]*?(?=\n\[|$)/.test(txt)
    ? txt.replace(/\[params\][\s\S]*?(?=\n\[|$)/, block.trimEnd())
    : txt.trimEnd() + '\n\n' + block;
  await fs.writeFile(HUGO_TOML, updated, 'utf-8');
  return next;
}

async function runCmd(cmd, timeout = 120000) {
  try {
    const { stdout, stderr } = await execAsync(cmd, { cwd: ROOT, timeout, maxBuffer: 10 * 1024 * 1024 });
    return { ok: true, output: (stdout + (stderr ? '\n' + stderr : '')).trim() };
  } catch (err) {
    return { ok: false, output: ((err.stdout || '') + '\n' + (err.stderr || err.message)).trim() };
  }
}

const DEFAULT_DEPLOY = {
  baseURL: 'https://example.com/',
  sshHost: '',
  jumpHost: '',
  remoteDir: '/var/www/blog',
  nginxLogGlob: '/var/log/nginx/*access*log*',
  gitBranch: 'main'
};

async function readDeployConfig() {
  let fileCfg = {};
  try { fileCfg = JSON.parse(await fs.readFile(DEPLOY_FILE, 'utf-8')); } catch {}
  let tomlUrl = '';
  try {
    const txt = await fs.readFile(HUGO_TOML, 'utf-8');
    const m = txt.match(/^baseURL\s*=\s*["']([^"']+)["']/m);
    if (m) tomlUrl = m[1];
  } catch {}
  return { ...DEFAULT_DEPLOY, ...fileCfg, baseURL: tomlUrl || fileCfg.baseURL || DEFAULT_DEPLOY.baseURL };
}

async function writeDeployConfig(patch) {
  const cur = await readDeployConfig();
  const next = {
    baseURL: String(patch.baseURL || cur.baseURL).trim(),
    sshHost: String(patch.sshHost ?? cur.sshHost).trim(),
    jumpHost: String(patch.jumpHost ?? cur.jumpHost).trim(),
    remoteDir: String(patch.remoteDir || cur.remoteDir).trim(),
    nginxLogGlob: String(patch.nginxLogGlob || cur.nginxLogGlob).trim(),
    gitBranch: String(patch.gitBranch || cur.gitBranch).trim() || 'main'
  };
  await fs.writeFile(DEPLOY_FILE, JSON.stringify(next, null, 2), { mode: 0o600 });
  if (next.baseURL) {
    const txt = await fs.readFile(HUGO_TOML, 'utf-8');
    if (/^baseURL\s*=\s*["'][^"']*["']/m.test(txt)) {
      await fs.writeFile(HUGO_TOML, txt.replace(/^baseURL\s*=\s*["'][^"']*["']/m, `baseURL = ${JSON.stringify(next.baseURL)}`), 'utf-8');
    }
  }
  return next;
}

function sshFlags(d) {
  const jump = d.jumpHost ? `-J ${d.jumpHost} ` : '';
  return `${jump}-o ServerAliveInterval=15 -o ConnectTimeout=10`;
}

async function fetchRemoteAnalytics() {
  const d = await readDeployConfig();
  if (!d.sshHost) return { ok: false, error: '请先在「构建与发布」中填写目标服务器 SSH 配置' };
  const py = `python3 - <<'PY'
import glob, re, json
from collections import Counter
logs = sorted(glob.glob('${d.nginxLogGlob.replace(/'/g, '')}'))
pv = 0
ips = set()
paths = Counter()
refs = Counter()
days = Counter()
pat = re.compile(r'^(\\S+) \\S+ \\S+ \\[(\\d+/\\w+/\\d+):[^\\]]+\\] "GET ([^\\s?]+)[^"]*" (200|304) \\d+ "([^"]*)"')
for lp in logs[:2]:
    if lp.endswith('.gz'): continue
    try:
        with open(lp, errors='ignore') as f:
            for line in f:
                m = pat.match(line)
                if not m: continue
                ip, day, p, st, ref = m.groups()
                if any(p.endswith(ext) for ext in ('.jpg','.png','.svg','.css','.js','.ico','.xml','.json','.txt','.woff2')): continue
                if p.startswith('/_'): continue
                pv += 1
                ips.add(ip)
                days[day] += 1
                paths[p] += 1
                if ref and ref != '-':
                    refs[ref[:60]] += 1
    except Exception:
        pass
print(json.dumps({
    'pv': pv,
    'uv': len(ips),
    'topPaths': paths.most_common(10),
    'topRefs': refs.most_common(8),
    'daily': sorted(days.items())[-14:]
}))
PY`;
  const r = await runCmd(`ssh ${sshFlags(d)} -o BatchMode=yes ${d.sshHost} "${py.replace(/"/g, '\\"')}"`, 20000);
  if (!r.ok) return { ok: false, error: r.output };
  try {
    const lastLine = r.output.split('\n').filter(l => l.trim().startsWith('{')).pop();
    return { ok: true, data: JSON.parse(lastLine) };
  } catch (e) {
    return { ok: false, error: 'Parse error: ' + r.output.slice(0, 300) };
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (req.method === 'GET' && url.pathname === '/') {
      const html = await fs.readFile(path.join(__dirname, 'index.html'), 'utf-8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    // Auth endpoints (public)
    if (req.method === 'GET' && url.pathname === '/api/auth/me') {
      const user = getSessionUser(req);
      return sendJson(res, 200, { authenticated: Boolean(user), username: user });
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/login') {
      const { username, password } = await readBody(req);
      const { auth } = await ensureAuthFile();
      const expected = Buffer.from(auth.hash, 'hex');
      const actual = Buffer.from(hashPassword(String(password || ''), auth.salt), 'hex');
      if (username !== auth.username || expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
        return sendJson(res, 401, { ok: false, error: '账号或密码错误' });
      }
      const sid = crypto.createHmac('sha256', SESSION_SECRET).update(crypto.randomBytes(24)).digest('hex');
      SESSIONS.set(sid, { username: auth.username, exp: Date.now() + 7 * 24 * 3600 * 1000 });
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Set-Cookie': `studio_sid=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800`
      });
      return res.end(JSON.stringify({ ok: true, username: auth.username }));
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
      const cookie = req.headers.cookie || '';
      const m = cookie.match(/(?:^|;\s*)studio_sid=([^;]+)/);
      if (m) SESSIONS.delete(m[1]);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Set-Cookie': 'studio_sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'
      });
      return res.end(JSON.stringify({ ok: true }));
    }

    // Protect all other /api/* routes
    if (url.pathname.startsWith('/api/')) {
      const user = getSessionUser(req);
      if (!user) return sendJson(res, 401, { ok: false, error: '未登录，请先登录后台' });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/password') {
      const { newUsername, newPassword } = await readBody(req);
      if (!newPassword || String(newPassword).length < 6) {
        return sendJson(res, 400, { ok: false, error: '新密码至少 6 位' });
      }
      const { auth } = await ensureAuthFile();
      const salt = crypto.randomBytes(16).toString('hex');
      const next = {
        username: (newUsername || auth.username).trim() || 'admin',
        salt,
        hash: hashPassword(String(newPassword), salt),
        updatedAt: new Date().toISOString()
      };
      await fs.writeFile(AUTH_FILE, JSON.stringify(next, null, 2), { mode: 0o600 });
      return sendJson(res, 200, { ok: true, username: next.username });
    }

    if (req.method === 'GET' && url.pathname === '/api/overview') {
      const posts = await listPosts();
      const published = posts.filter(p => !p.draft);
      const drafts = posts.filter(p => p.draft);
      const cats = {};
      for (const p of published) cats[p.category || '未分类'] = (cats[p.category || '未分类'] || 0) + 1;
      const totalWords = published.reduce((s, p) => s + p.words, 0);
      const git = await runCmd('git status --short');
      return sendJson(res, 200, {
        publishedCount: published.length,
        draftCount: drafts.length,
        totalWords,
        categories: Object.entries(cats).sort((a, b) => b[1] - a[1]),
        dirtyFiles: git.output ? git.output.split('\n').filter(Boolean).length : 0,
        gitStatus: git.output || 'Working tree clean'
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/analytics') {
      return sendJson(res, 200, await fetchRemoteAnalytics());
    }

    if (req.method === 'GET' && url.pathname === '/api/config') {
      return sendJson(res, 200, await readParams());
    }

    if (req.method === 'POST' && url.pathname === '/api/config') {
      const body = await readBody(req);
      const saved = await writeParams(body);
      return sendJson(res, 200, { ok: true, config: saved });
    }

    if (req.method === 'GET' && url.pathname === '/api/deploy-config') {
      return sendJson(res, 200, await readDeployConfig());
    }

    if (req.method === 'POST' && url.pathname === '/api/deploy-config') {
      const body = await readBody(req);
      const saved = await writeDeployConfig(body);
      return sendJson(res, 200, { ok: true, deploy: saved });
    }

    if (req.method === 'GET' && url.pathname === '/api/posts') {
      return sendJson(res, 200, { posts: await listPosts() });
    }

    if (req.method === 'GET' && url.pathname === '/api/post') {
      const slug = (url.searchParams.get('slug') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!slug) return sendJson(res, 400, { error: 'Invalid slug' });
      const content = await fs.readFile(path.join(BLOG_DIR, slug, 'index.md'), 'utf-8');
      return sendJson(res, 200, { slug, content });
    }

    if (req.method === 'POST' && url.pathname === '/api/post') {
      const { slug, content, toggleDraft, toggleFeatured } = await readBody(req);
      const safe = (slug || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safe) return sendJson(res, 400, { error: 'Invalid slug' });
      const dir = path.join(BLOG_DIR, safe);
      const file = path.join(dir, 'index.md');
      await fs.mkdir(dir, { recursive: true });
      if (typeof content === 'string') {
        await fs.writeFile(file, content, 'utf-8');
      } else {
        let md = await fs.readFile(file, 'utf-8');
        if (typeof toggleDraft === 'boolean') {
          if (/^draft:\s*(true|false)/m.test(md)) md = md.replace(/^draft:\s*(true|false)/m, `draft: ${toggleDraft}`);
          else md = md.replace(/^---\r?\n/, `---\ndraft: ${toggleDraft}\n`);
        }
        if (typeof toggleFeatured === 'boolean') {
          if (/^featured:\s*(true|false)/m.test(md)) md = md.replace(/^featured:\s*(true|false)/m, `featured: ${toggleFeatured}`);
          else md = md.replace(/^---\r?\n/, `---\nfeatured: ${toggleFeatured}\n`);
        }
        await fs.writeFile(file, md, 'utf-8');
      }
      return sendJson(res, 200, { ok: true, slug: safe });
    }

    if (req.method === 'POST' && url.pathname === '/api/action') {
      const { action, commitMsg } = await readBody(req);
      if (action === 'build') {
        const r = await runCmd(`hugo --minify --cleanDestinationDir && python3 - <<'PY'
import glob, os, re
pub, broken, bolds = 0, [], []
for md in sorted(glob.glob('content/blog/*/index.md')):
    txt = open(md, encoding='utf-8').read()
    if re.search(r'^draft:\\s*true\\s*$', txt, re.M): continue
    pub += 1
    slug, d = os.path.basename(os.path.dirname(md)), os.path.dirname(md)
    if not glob.glob(f'{d}/cover.*'): broken.append(f'{slug}: missing cover')
    html = open(f'public/blog/{slug}/index.html', encoding='utf-8').read()
    cleaned = re.sub(r'<(pre|code|script|style)[^>]*>.*?</\\1>', '', html, flags=re.S | re.I)
    if '**' in cleaned: bolds.append(slug)
print(f'AUDIT OK | Published: {pub} | Broken: {len(broken)} | Bold ** errs: {len(bolds)}')
for x in broken + bolds: print('ISSUE:', x)
PY`);
        return sendJson(res, 200, r);
      }
      const d = await readDeployConfig();
      const flags = sshFlags(d);
      if (action === 'test-ssh') {
        if (!d.sshHost) return sendJson(res, 200, { ok: false, output: '请先填写目标服务器 SSH 别名或地址' });
        const r = await runCmd(`ssh ${flags} -o BatchMode=yes ${d.sshHost} 'echo "SSH_CONNECTED_OK: $(hostname) | $(uname -sr)" && ls -ld ${d.remoteDir}'`, 20000);
        return sendJson(res, 200, r);
      }
      if (action === 'deploy-html') {
        if (!d.sshHost || !d.remoteDir) return sendJson(res, 200, { ok: false, output: '请先配置目标服务器与远程目录' });
        const r = await runCmd(`set -e
hugo --minify --cleanDestinationDir
COPYFILE_DISABLE=1 tar --exclude='*.jpg' -czf /tmp/studio-html.tar.gz -C public .
scp ${flags} /tmp/studio-html.tar.gz ${d.sshHost}:/tmp/studio-html.tar.gz
rm -f /tmp/studio-html.tar.gz
ssh ${flags} ${d.sshHost} 'set -e; mkdir -p ${d.remoteDir}; tar -xzf /tmp/studio-html.tar.gz -C ${d.remoteDir}; rm -f /tmp/studio-html.tar.gz; echo "DEPLOY_HTML_OK"'`);
        return sendJson(res, 200, r);
      }
      if (action === 'deploy-full') {
        if (!d.sshHost || !d.remoteDir) return sendJson(res, 200, { ok: false, output: '请先配置目标服务器与远程目录' });
        const r = await runCmd(`set -e
hugo --minify --cleanDestinationDir
COPYFILE_DISABLE=1 tar -czf /tmp/studio-full.tar.gz -C public .
scp ${flags} /tmp/studio-full.tar.gz ${d.sshHost}:/tmp/studio-full.tar.gz
rm -f /tmp/studio-full.tar.gz
ssh ${flags} ${d.sshHost} 'set -e; mkdir -p ${d.remoteDir}; rm -rf ${d.remoteDir}/*; tar -xzf /tmp/studio-full.tar.gz -C ${d.remoteDir}; rm -f /tmp/studio-full.tar.gz; echo "DEPLOY_FULL_OK"'`, 180000);
        return sendJson(res, 200, r);
      }
      if (action === 'git-push') {
        const msg = (commitMsg || 'chore: update via Blog Studio').replace(/"/g, '\\"');
        const r = await runCmd(`set -e; git add -A; git diff --cached --quiet && echo "NOTHING_TO_COMMIT" || (git commit -m "${msg}" && git push origin ${d.gitBranch} && echo "GIT_PUSH_OK")`);
        return sendJson(res, 200, r);
      }
      return sendJson(res, 400, { ok: false, output: 'Unknown action' });
    }

    res.writeHead(404);
    res.end('Not Found');
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message });
  }
});

ensureAuthFile().then(({ created, auth, plainPassword }) => {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`\n✨ Blog Studio running at http://127.0.0.1:${PORT}`);
    if (created) {
      console.log('===============================================');
      console.log('🔐 首次初始化已自动生成管理员账号（保存于 .studio-auth.json）：');
      console.log(`   账号: ${auth.username}`);
      console.log(`   密码: ${plainPassword}`);
      console.log('===============================================\n');
    } else {
      console.log(`🔐 管理员账号: ${auth.username}（凭证位于 .studio-auth.json）\n`);
    }
  });
});
