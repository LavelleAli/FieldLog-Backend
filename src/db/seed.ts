import pg from "pg";


const client = new pg.Client({connectionString: process.env.DATABASE_URL });


await client.connect();
const res = await client.query("SELECT COUNT(*) FROM issues");
console.log(res.rows);
await client.end();