const express = require('express');
const config = require('./config');
const { buildObjectsFromCsv } = require('./parser');
const { insertBatch, closePool } = require('./db');
const { printAgeDistribution, close: closeReportPool } = require('./report');

const app = express();

function transformRowToDbObject(row) {
  const firstName = row?.name?.firstName ?? row['name.firstName'] ?? null;
  const lastName = row?.name?.lastName ?? row['name.lastName'] ?? null;
  const ageRaw = row?.age ?? row['age'] ?? null;
  const age = ageRaw == null ? null : parseInt(String(ageRaw).trim(), 10);
  const nameCombined = `${firstName ?? ''}${(firstName && lastName) ? ' ' : ''}${lastName ?? ''}`.trim();


  const address = row?.address ? row.address : null;

  const additional_info = {};
  for (const key of Object.keys(row)) {
    if (key === 'age') continue;
    if (key === 'name') continue;
    if (key === 'address') continue;
    additional_info[key] = row[key];
  }
  const additional = Object.keys(additional_info).length ? additional_info : null;

  return {
    name: nameCombined || null,
    age: Number.isFinite(age) ? age : null,
    address: address || null,
    additional_info: additional
  };
}

async function main() {
  try {
    console.log('Starting CSV -> JSON -> Postgres import');
    const rowsIter = buildObjectsFromCsv(config.csvPath);
    const batch = [];
    let count = 0;
    for await (const row of rowsIter) {
      const dbObj = transformRowToDbObject(row);
      if (!dbObj.name) {
        console.warn(`Skipping row ${count + 1} due to missing name:`, row);
        continue;
      }
      if (dbObj.age == null || Number.isNaN(dbObj.age)) {
        console.warn(`Skipping row ${count + 1} due to non-numeric or missing age:`, row);
        continue;
      }
      batch.push(dbObj);
      if (batch.length >= config.batchSize) {
        await insertBatch(batch);
        count += batch.length;
        console.log(`Inserted ${count} records...`);
        batch.length = 0;
      }
    }
    if (batch.length > 0) {
      await insertBatch(batch);
      count += batch.length;
      console.log(`Inserted total ${count} records.`);
    }
    // compute and print distribution
    await printAgeDistribution();
    await closePool();
    await closeReportPool();
    console.log('Import finished.');
  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  }
}

app.get('/', (req, res) => {
  res.send('CSV-to-JSON API runner. Run the import from CLI (node src/index.js).');
});

if (require.main === module) {
  main();
}

module.exports = app;
