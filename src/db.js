const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({
  host: config.pg.host,
  port: config.pg.port,
  user: config.pg.user,
  password: config.pg.password,
  database: config.pg.database
});

async function insertBatch(records) {
  if (!records.length) return;
  const values = [];
  const params = [];
  let idx = 1;
  for (const r of records) {
    params.push(`($${idx++}, $${idx++}, $${idx++}, $${idx++})`);
    values.push(r.name || null);
    values.push(r.age == null ? null : r.age);
    values.push(JSON.stringify(r.address || null));
    values.push(JSON.stringify(r.additional_info || null));
  }
  const sql = `INSERT INTO public.users ("name", age, address, additional_info) VALUES ${params.join(',')}`;
  const flatValues = [];
  for (const v of values) flatValues.push(v);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql, flatValues);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function closePool() {
  await pool.end();
}

module.exports = { insertBatch, closePool };
