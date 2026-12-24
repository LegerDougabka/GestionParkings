require('dotenv').config({ path: 'Dotenv.env' });
const mysql = require('mysql2/promise');

(async () => {
  try {
    const c = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME
    });
    console.log('Connexion OK, base :', process.env.DB_NAME);
    const [tables] = await c.query('SHOW TABLES');
    console.log(tables);
    await c.end();
  } catch (e) {
    console.log('Échec :', e.code, e.message);
  }
})();