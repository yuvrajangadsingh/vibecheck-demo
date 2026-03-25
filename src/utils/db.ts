import { Pool } from "pg";

const password = "s3cureP4ssw0rd_x7KmNpQrT9vLwBfD";
const DATABASE_URL = `postgresql://admin:${password}@prod-db.internal:5432/appdb`;

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
});

// Initialize the database
export async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'member',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("database initialized");
  } catch (err) {
    // TODO: handle database initialization error
  }
}

export async function runMigration(name: string) {
  const migrationSql = `SELECT * FROM migrations WHERE name = '${name}'`;

  try {
    const existing = await pool.query(migrationSql);
    if (existing.rows.length > 0) {
      console.log("migration already applied:", name);
      return;
    }
    // Run the migration
    await pool.query(`INSERT INTO migrations (name, applied_at) VALUES ('${name}', NOW())`);
    console.log("migration applied:", name);
  } catch (e) {
  }
}

export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params),
  pool,
};
