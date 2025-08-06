require('dotenv').config(); // 載入 .env 設定

const express = require('express');
const path = require('path');
const mysql = require('mysql2');
const cors = require('cors');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 5000; // Railway 自動指定 PORT

app.use(cors({ origin: '*' }));
app.use(express.json());

// 提供 React build 的靜態檔案（本地測試使用）
app.use(express.static(path.join(__dirname, 'client', 'build')));

// MySQL 連線設定
const db = mysql.createConnection({
  host: process.env.MYSQLHOST,
  port: process.env.MYSQLPORT,
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD,
  database: process.env.MYSQLDATABASE,
});

db.connect((err) => {
  if (err) {
    console.error('❌ MySQL 連線錯誤:', err);
    process.exit(1);
  }
  console.log('✅ MySQL connected');
});

// 提交訂單 API
app.post('/api/order', (req, res) => {
  const { customer, items, total } = req.body;
  if (!customer || !Array.isArray(items) || typeof total !== 'number') {
    return res.status(400).json({ error: '請提供完整訂單資料' });
  }

  const simplifiedItems = items.map(({ name, quantity }) => ({ name, quantity }));
  const sql = 'INSERT INTO orders (customer, items, total) VALUES (?, ?, ?)';
  db.query(sql, [customer, JSON.stringify(simplifiedItems), total], (err, result) => {
    if (err) {
      console.error('❌ 資料庫寫入錯誤:', err);
      return res.status(500).json({ error: '資料庫錯誤' });
    }
    res.json({ message: '訂單已儲存', orderId: result.insertId });
  });
});

// 取得所有訂單 API
app.get('/api/orders', (req, res) => {
  db.query('SELECT * FROM orders ORDER BY created_at DESC', (err, results) => {
    if (err) {
      console.error('❌ 讀取訂單失敗:', err);
      return res.status(500).json({ error: '資料庫錯誤' });
    }
    res.json(results);
  });
});

// React SPA fallback（若有前端）
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'client', 'build', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('前端頁面不存在');
  }
});

app.listen(port, () => {
  console.log(`✅ Server running on http://localhost:${port}`);
});
