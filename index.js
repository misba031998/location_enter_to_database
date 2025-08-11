require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const app = express();
app.use(express.json());

const sqlConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PWD,
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT),
  database: process.env.DB_NAME,
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

app.post('/Api/receive-location', async (req, res) => {
  try {
    await sql.connect(sqlConfig);
    const table = new sql.Table('TestLocationData');
    table.columns.add('userId', sql.VarChar(50));
    table.columns.add('userName', sql.VarChar(100));
    table.columns.add('latitude', sql.Float);
    table.columns.add('longitude', sql.Float);
    table.columns.add('latLongAddress', sql.VarChar(255));
    table.columns.add('timeStamp', sql.DateTimeOffset);

    for (const loc of req.body.locations) {
      table.rows.add(
        loc.userId, loc.userName, loc.latitude, loc.longitude,
        loc.latLongAddress, loc.timeStamp
      );
    }

    const request = new sql.Request();
    await request.bulk(table);

    res.send("Inserted to SQL");
  } catch (err) {
    console.error("SQL insert error:", err);
    res.status(500).send(`SQL Error: ${err.message}`);
  }
});

const PORT = process.env.PORT || 7755;  // fallback for local dev
app.listen(PORT, '0.0.0.0', () => console.log(`API running on port ${PORT}`));