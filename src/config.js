const path = require('path');
require('dotenv').config();

module.exports = {
  csvPath: process.env.CSV_PATH || path.join(process.cwd(), 'data', 'input.csv'),
  pg: {
    host: process.env.PG_HOST || 'localhost',
    port: Number(process.env.PG_PORT || 5432),
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || '',
    database: process.env.PG_DATABASE || 'postgres'
  },
  batchSize: Number(process.env.BATCH_SIZE || 1000)
};
