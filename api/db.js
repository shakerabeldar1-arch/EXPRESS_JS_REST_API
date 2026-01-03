const { Pool } = require('pg');
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'Khan',
  password: 'Shakera15072003',
  port: 5432,
});
module.exports = pool;






