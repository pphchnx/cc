const path = require('path');
const express = require('express');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

app.use(express.static(path.join(process.cwd(), 'public')));

app.get('/', (req, res) => {
  res.render('index', { title: 'คำนวณค่าใช้จ่าย' });
});

app.use((req, res) => {
  res.status(404).render('index', { title: 'ไม่พบหน้าที่ต้องการ' });
});

module.exports = app;
