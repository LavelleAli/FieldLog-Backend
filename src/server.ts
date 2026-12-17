import express from "express";
import pool from "./db/pool.js";



const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/health/db", async  ( _req, res ) => {
  try {
     
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  }catch (err) {
    console.error("There was an error:", err)
    res.status(503).json({ status: "error"})
  }
});

app.get("/issues", async (_req, res) => {
  try {
    const result = await pool.query(`SELECT 
      id,
      created_at AS "createdAt",
      title, 
      equipment, 
      priority, 
      type, 
      status, 
      notes, 
      updated_at 
      AS "updatedAt"   FROM issues`)
    res.json({ issues: result.rows })
  }catch (err) {
    console.error("There was an error", err)
    res.status(503).json({ status: "error" })
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
