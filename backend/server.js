const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
const port = 3000;

let db;

function connectWithRetry() {
  db = mysql.createConnection({
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'user',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'petsdb'
  });

  db.connect((err) => {
    if (err) {
      console.error('❌ Database connection failed, retrying in 5 seconds...', err.code);
      setTimeout(connectWithRetry, 5000);
    } else {
      console.log('✅ Connected to MySQL database');
    }
  });

  db.on('error', (err) => {
    console.error('❌ MySQL error:', err.code);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
      connectWithRetry();
    }
  });
}

connectWithRetry();

app.get('/', (req, res) => {
  res.send('Welcome to the Pet Adoption API!');
});

app.get('/pets', (req, res) => {
  if (!db) {
    return res.status(500).send('Database not connected');
  }

  db.query('SELECT * FROM pets', (err, results) => {
    if (err) {
      console.error('Error querying database:', err);
      res.status(500).send('Database error');
    } else {
      res.json(results);
    }
  });
});

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});