/**
 * 树洞 V2.0 —— Node.js + SQLite 二次开发
 * 功能：留言发布 / 点赞互动（AJAX 无刷新）/ 学号子路由 / IP 归属省份展示
 * 学号：249210212  姓名：叶星喆
 */
const express = require('express');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// ===== 配置 =====
const STUDENT_ID = '249210212';            // 所有功能路径挂载在 /学号 下
const PORT = process.env.PORT || 3000;

const app = express();
app.set('trust proxy', true);              // 经 ngrok / Render 反向代理时取真实 IP
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== 数据库初始化 =====
const dbDir = path.join(__dirname, 'db');
fs.mkdirSync(dbDir, { recursive: true });   // 云端环境目录不存在时自动创建
const db = new Database(path.join(dbDir, 'treehole.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname   TEXT    NOT NULL,
    content    TEXT    NOT NULL,
    likes      INTEGER NOT NULL DEFAULT 0,
    ip         TEXT,
    province   TEXT,
    created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

// 首次启动写入 4 条演示留言（保证页面至少展示 4 条带省份的记录）
const rowCount = db.prepare('SELECT COUNT(*) AS c FROM messages').get().c;
if (rowCount === 0) {
  const seed = db.prepare(
    'INSERT INTO messages (nickname, content, likes, ip, province) VALUES (?, ?, ?, ?, ?)'
  );
  const seeds = [
    ['晚风', '今天图书馆靠窗的位置阳光很好，希望期末一切顺利。', 12, '127.0.0.1', '浙江省（演示）'],
    ['追光的人', '树洞真的可以随便说吗？把不敢发朋友圈的话留在这儿。', 8, '127.0.0.1', '广东省（演示）'],
    ['小橙子', '想念家里的猫了，周末一定要回去看看它。', 15, '127.0.0.1', '江苏省（演示）'],
    ['远山', '跑完步吹着风的那一刻，感觉所有压力都被释放了。', 6, '127.0.0.1', '四川省（演示）']
  ];
  seeds.forEach((s) => seed.run(...s));
}

// ===== IP 归属省份解析 =====
function isPrivateIp(ip) {
  if (!ip) return true;
  return (
    ip === '::1' ||
    ip.startsWith('127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('169.254.')
  );
}

async function lookupProvince(ip) {
  if (isPrivateIp(ip)) return '本地网络';
  try {
    // 免费公开接口：ip-api.com（HTTP 免费额度），失败时降级为“未知”
    const resp = await fetch(
      `http://ip-api.com/json/${ip}?lang=zh-CN&fields=status,regionName`
    );
    const data = await resp.json();
    if (data.status === 'success' && data.regionName) return data.regionName;
    return '未知';
  } catch (err) {
    return '未知';
  }
}

// ===== 学号子路由 =====
const router = express.Router();

// 1. 留言列表
router.get('/api/messages', (req, res) => {
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
  res.json(rows);
});

// 2. 发布留言（记录 IP 与归属省份）
router.post('/api/messages', async (req, res) => {
  let { nickname, content } = req.body || {};
  nickname = String(nickname || '').trim();
  content = String(content || '').trim();

  if (!nickname || !content) {
    return res.status(400).json({ ok: false, message: '昵称和留言内容不能为空' });
  }

  let ip = String(req.ip || '').replace(/^::ffff:/, '');
  const province = await lookupProvince(ip);

  const info = db.prepare(
    'INSERT INTO messages (nickname, content, ip, province) VALUES (?, ?, ?, ?)'
  ).run(nickname, content, ip, province);

  const row = db.prepare('SELECT * FROM messages WHERE id = ?').get(info.lastInsertRowid);
  res.json({ ok: true, message: row });
});

// 3. 点赞（likes + 1，AJAX 无刷新）
router.post('/api/messages/:id/like', (req, res) => {
  const id = Number(req.params.id);
  const exists = db.prepare('SELECT id FROM messages WHERE id = ?').get(id);
  if (!exists) return res.status(404).json({ ok: false, message: '留言不存在' });

  db.prepare('UPDATE messages SET likes = likes + 1 WHERE id = ?').run(id);
  const updated = db.prepare('SELECT likes FROM messages WHERE id = ?').get(id);
  res.json({ ok: true, likes: updated.likes });
});

// 4. 首页
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 关键一步：所有 /学号 开头的请求交给 router 处理
app.use('/' + STUDENT_ID, router);
// 静态资源（CSS / JS）同样挂在学号路径下
app.use('/' + STUDENT_ID, express.static(path.join(__dirname, 'public')));

// 根路径自动跳转到学号路径
app.get('/', (req, res) => res.redirect('/' + STUDENT_ID));

app.listen(PORT, () => {
  console.log(`树洞已启动：http://localhost:${PORT}/${STUDENT_ID}`);
});
