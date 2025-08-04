const express = require('express');
const path = require('path');
const mysql = require('mysql2');
const cors = require('cors');
const fs = require('fs');
const app = express();
const port = 5000;

// ✅ 設定允許跨來源（跨裝置）訪問，若想限制來源可以指定 origin
app.use(cors({
  origin: '*', // 或寫死：'http://192.168.1.108:3000'
}));

app.use(express.json());

// ✅ 提供 React build 的靜態檔案
app.use(express.static(path.join(__dirname, 'client', 'build')));

// ✅ MySQL 連線設定（依照你電腦的 MySQL 帳號密碼修改）
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Jjack930203',
  database: 'order_system',
});

db.connect((err) => {
  if (err) {
    console.error('❌ MySQL 連線錯誤:', err);
    process.exit(1);
  }
  console.log('✅ MySQL connected');
});

// ✅ 提交訂單 API
app.post('/api/order', (req, res) => {
  const { customer, items, total } = req.body;

  if (!customer || !Array.isArray(items) || typeof total !== 'number') {
    return res.status(400).json({ error: '請提供完整訂單資料' });
  }

  // 只取出 name 與 quantity 存入資料庫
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

// ✅ 取得所有訂單 API
app.get('/api/orders', (req, res) => {
  db.query('SELECT * FROM orders ORDER BY created_at DESC', (err, results) => {
    if (err) {
      console.error('❌ 讀取訂單失敗:', err);
      return res.status(500).json({ error: '資料庫錯誤' });
    }
    res.json(results);
  });
});

// ✅ fallback route for React SPA
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'client', 'build', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('前端頁面不存在');
  }
});

// ✅ 啟動伺服器
app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
