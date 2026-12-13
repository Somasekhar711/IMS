import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool, types } = pg;

// Postgres DATE columns default to parsing into JS Date objects, which then
// serialize to a full UTC ISO timestamp (shifted by the server's timezone)
// instead of the plain YYYY-MM-DD the column actually holds. Keep them as
// the raw string Postgres sends back.
types.setTypeParser(types.builtins.DATE, (value) => value);

const useSsl = process.env.DB_SSL === 'true'
  || (process.env.NODE_ENV === 'production'
    && process.env.DB_SSL !== 'false'
    && Boolean(process.env.DATABASE_URL)
    && !/@(localhost|127\.0\.0\.1)(:|\/|$)/.test(process.env.DATABASE_URL));

const ssl = useSsl ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' } : undefined;

const pool = new Pool(process.env.DATABASE_URL ? {
  connectionString: process.env.DATABASE_URL,
  ssl,
} : {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl,
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool error', err);
});

export default pool;
