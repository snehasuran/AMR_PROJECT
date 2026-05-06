const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 🔌 DB connection (fix user/password)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',            
  password: '#includeiostream',
  database: 'amr_db'
});

db.connect(err => {
  if (err) {
    console.error('DB error:', err);
    process.exit(1);
  }
  console.log('MySQL Connected');
});

// 📥 GET all
app.get('/genes', (req, res) => {
  db.query('SELECT * FROM genes', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

// 🔎 SEARCH
app.get('/genes/search', (req, res) => {
  const q = `%${req.query.q || ''}%`;
  const sql = `
    SELECT * FROM genes
    WHERE gene LIKE ? OR pathogen LIKE ? OR drug LIKE ?
  `;
  db.query(sql, [q, q, q], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

// ➕ ADD
app.post('/genes', (req, res) => {
  const { pathogen, gene, drug, mechanism } = req.body;
  const sql = `INSERT INTO genes (pathogen, gene, drug, mechanism) VALUES (?,?,?,?)`;
  db.query(sql, [pathogen, gene, drug, mechanism], err => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ message: 'Inserted' });
  });
});

// ❌ DELETE
app.delete('/genes/:id', (req, res) => {
  db.query('DELETE FROM genes WHERE id=?', [req.params.id], err => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ message: 'Deleted' });
  });
});

app.listen(3000, () => console.log('API running on http://localhost:3000'));