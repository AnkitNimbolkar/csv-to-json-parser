const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({
  host: config.pg.host,
  port: config.pg.port,
  user: config.pg.user,
  password: config.pg.password,
  database: config.pg.database
});

async function printAgeDistribution() {
  const client = await pool.connect();
  try {
    const res = await client.query(`
      SELECT
        SUM(CASE WHEN age < 20 THEN 1 ELSE 0 END) AS less_20,
        SUM(CASE WHEN age BETWEEN 20 AND 40 THEN 1 ELSE 0 END) AS between_20_40,
        SUM(CASE WHEN age BETWEEN 41 AND 60 THEN 1 ELSE 0 END) AS between_41_60,
        SUM(CASE WHEN age > 60 THEN 1 ELSE 0 END) AS greater_60,
        COUNT(*) AS total
      FROM public.users
    `);

    const row = res.rows[0];
    const total = Number(row.total) || 0;

    if (total === 0) {
      console.log('\nNo records found to compute age distribution.\n');
      return;
    }

    const groups = [
      { label: '< 20', count: Number(row.less_20) },
      { label: '20 to 40', count: Number(row.between_20_40) },
      { label: '40 to 60', count: Number(row.between_41_60) },
      { label: '> 60', count: Number(row.greater_60) }
    ];

    console.log('\n==============================');
    console.log('     Age Group Distribution     ');
    console.log('==============================\n');

    groups.forEach(g => {
      const pct = Math.round((g.count / total) * 100);
      console.log(`${g.label.padEnd(10)} : ${String(pct).padStart(3)}% (${g.count} users)`);
    });

    console.log('\n==============================\n');

  } finally {
    client.release();
  }
}


async function close() {
  await pool.end();
}

module.exports = { printAgeDistribution, close };
