// 1. 导入依赖模块
const express = require('express');
const sqlite3 = require('sqlite3').verbose();  //输出更完整的错误堆栈，帮助你快速定位问题。
const path = require('path');
const fs = require('fs');

// 2. 创建 Express 应用和中间件
const app = express();
app.use(express.json());

/* 中间件示例 */
// app.use((req, res, next) => {
//   console.log(`请求方法: ${req.method}, 请求路径: ${req.path}`);
//   next();
// });

// 3. 静态文件服务配置
//__dirname 永远表示 当前运行的 JS 文件所在的目录。
const STATIC_ROOT = path.join(__dirname, '..', 'frontend');
// 让 Express 处理 css、js、images 等资源
app.use(express.static(STATIC_ROOT, { extensions: ['html'] }));

// 单独让 public 里的 html 页面可以访问
app.use(express.static(path.join(STATIC_ROOT, 'public')));


// 4. 数据库初始化
const dataDir = path.join(__dirname, 'db');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const dbPath = path.join(dataDir, 'homepage.db');
const db = new sqlite3.Database(dbPath);

// 5. 数据库表结构创建
db.serialize(() => {
  db.run('PRAGMA journal_mode = WAL');

  // 访问计数
  db.run(`
    CREATE TABLE IF NOT EXISTS counters (
      page   TEXT PRIMARY KEY,
      visits INTEGER NOT NULL DEFAULT 0
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS totals (
      id     INTEGER PRIMARY KEY CHECK(id=1),
      visits INTEGER NOT NULL DEFAULT 0
    )
  `);
  db.run(`INSERT OR IGNORE INTO totals(id, visits) VALUES (1, 0)`);

  // 新增：前端展示的动态词汇
  db.run(`
    CREATE TABLE IF NOT EXISTS intro_texts (
      id     INTEGER PRIMARY KEY AUTOINCREMENT,
      text   TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    )
  `);

  // 默认初始化几条记录（只插一次）
  db.run(`INSERT OR IGNORE INTO intro_texts(id, text) VALUES (1, 'Zifeng Wang')`);
  db.run(`INSERT OR IGNORE INTO intro_texts(id, text) VALUES (2, '[ˌtsiːˈfʌŋ wæŋ]')`);

  // 管理员用户表
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);
  db.run(`INSERT OR IGNORE INTO admins (name, email, password) VALUES ('Zifeng', 'zifenw@uw.edu', '2442')`);
}); 

// 6.  API端点设计 自增并返回计数
app.post('/api/visit', (req, res) => {
  const page = String((req.body && req.body.page) || 'site').toLowerCase();

  db.serialize(() => {
    db.run(`UPDATE totals SET visits = visits + 1 WHERE id = 1`);
    db.run(
      `INSERT INTO counters(page, visits) VALUES(?, 1)
       ON CONFLICT(page) DO UPDATE SET visits = visits + 1`,
      [page]
    );

    db.get(`SELECT visits FROM counters WHERE page=?`, [page], (err1, row1) => {
      if (err1) return res.status(500).json({ error: 'DB error (page)' });
      db.get(`SELECT visits FROM totals WHERE id=1`, (err2, row2) => {
        if (err2) return res.status(500).json({ error: 'DB error (total)' });
        res.set('Cache-Control', 'no-store');
        res.json({
          page,
          pageVisits: row1 ? row1.visits : 0,
          totalVisits: row2 ? row2.visits : 0
        });
      });
    });
  });
});

// 7. 根路径路由, 默认首页（没有输入文件时返回 home.html）
app.get('/', (_req, res) => {
  // 示例：如果你的首页文件是 <root>/public/home.html：
  res.sendFile(path.join(STATIC_ROOT, 'public', 'home.html'));
});

// ============================
// Typed Strings API
// ============================

// 获取所有 typed strings
app.get('/api/typed', (req, res) => {
  db.all('SELECT * FROM intro_texts', [], (err, rows) => {
    if (err) {
      console.error('❌ Error fetching typed strings:', err.message);
      res.status(500).json({ error: 'Database error' });
    } else {
      res.json(rows.map(r => ({ id: r.id, text: r.text })));
    }
  });
});

// // 添加新的字符串
// app.post('/api/typed', (req, res) => {
//   const { text } = req.body;
//   if (!text) return res.status(400).json({ error: 'Text is required' });

//   db.run('INSERT INTO intro_texts (text) VALUES (?)', [text], function(err) {
//     if (err) {
//       console.error('❌ Error inserting typed string:', err.message);
//       res.status(500).json({ error: 'Database error' });
//     } else {
//       res.json({ id: this.lastID, text });
//     }
//   });
// });

// // 删除一个字符串
// app.delete('/api/typed/:id', (req, res) => {
//   const { id } = req.params;
//   db.run('DELETE FROM intro_texts WHERE id = ?', [id], function(err) {
//     if (err) {
//       console.error('❌ Error deleting typed string:', err.message);
//       res.status(500).json({ error: 'Database error' });
//     } else if (this.changes === 0) {
//       res.status(404).json({ error: 'Not found' });
//     } else {
//       res.json({ success: true });
//     }
//   });
// });
// 验证管理员密码
function checkAdminPassword(password, callback) {
  db.get('SELECT * FROM admins WHERE password = ?', [password], (err, row) => {
    if (err) return callback(err, null);
    callback(null, !!row);
  });
}

// 添加新的字符串（需要密码）
app.post('/api/typed', (req, res) => {
  const { text, password } = req.body;
  if (!text || !password) return res.status(400).json({ error: 'Text and password required' });

  checkAdminPassword(password, (err, ok) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!ok) return res.status(403).json({ error: 'Invalid password' });

    db.run('INSERT INTO intro_texts (text) VALUES (?)', [text], function(err) {
      if (err) {
        res.status(500).json({ error: 'Database error' });
      } else {
        res.json({ id: this.lastID, text });
      }
    });
  });
});

// 删除字符串（需要密码）
app.delete('/api/typed/:id', (req, res) => {
  const { id } = req.params;
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });

  checkAdminPassword(password, (err, ok) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!ok) return res.status(403).json({ error: 'Invalid password' });

    db.run('DELETE FROM intro_texts WHERE id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: 'Database error' });
      } else if (this.changes === 0) {
        res.status(404).json({ error: 'Not found' });
      } else {
        res.json({ success: true });
      }
    });
  });
});

// 8. 服务器启动
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

// 9. 命令行交互功能
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 监听用户输入
  rl.on('line', (input) => {
    const cmd = input.trim().toLowerCase();
    if (cmd === 'quit' || cmd === 'exit') {
      shutdown();
    } else if (cmd === 'status') {
      console.log('✅ Server is running at http://localhost:' + PORT);
    } else {
      console.log(`⚠️ Unknown command: ${cmd}`);
    }
  });

  rl.on('SIGINT', () => {
    console.log('\n⛔ Caught SIGINT inside readline');
    shutdown();
  });  
// 提示用户可用命令
console.log('Type "quit" or "exit" to stop the server, "status" to check status.');

function shutdown() {
  console.log('🛑 Shutting down server...');
  server.close(() => {
    console.log('🛑 HTTP server closed');
    db.close(() => {
      console.log('📦 SQLite database closed');
      process.exit(0);
    });
  });
}


