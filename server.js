// ใช้รันในเครื่องเท่านั้น (Vercel ใช้ api/index.js)
const app = require('./app');

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`เซิร์ฟเวอร์ทำงานที่ http://localhost:${port}`);
});
