import pg from "pg";
import  table_data  from "./seed-data.js";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });



await client.connect();
try {
  await client.query("BEGIN;");
  await client.query("DELETE FROM issues;");
  for (const row of table_data) {
    await client.query(
      " INSERT INTO issues (id, created_at, title, equipment, priority, type, status, notes, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
      [
        row.id,
        row.createdAt,
        row.title,
        row.equipment,
        row.priority,
        row.type,
        row.status,
        row.notes,
        row.updatedAt,
      ],
    );
  }
  const res = await client.query("SELECT COUNT(*) FROM issues;")
  console.log(res.rows)
  await client.query("COMMIT;");
} catch (err) {
  await client.query("ROLLBACK;");
  console.error(err);
} finally {
  await client.end();
}
