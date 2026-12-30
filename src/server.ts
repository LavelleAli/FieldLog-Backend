import express from "express";
import pool from "./db/pool.js";
import cors from "cors";
import createIssueSchema, {
  updateIssueSchema,
  issueIdSchema,
} from "./schemas/issue.js";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 4000;
const rateLimiter = rateLimit({
  windowMs: 60000,
  limit: 50, 
  standardHeaders: true,
  legacyHeaders: false, 
  message:{ status: "error", message: "Request exceed rate limits please try again in 1 minute"}
});


app.use( helmet() );
app.use(
  cors({
    origin: ["http://localhost:3000", "https://field-log-ivory.vercel.app"],
  }),
);
app.use( rateLimiter );
app.use(express.json());

// ===== Check Server Health =======
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/health/db", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (err) {
    console.error("There was an error:", err);
    res.status(503).json({ status: "error" });
  }
});

// ====== Render Issues ======
app.get("/issues", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;

    if (page < 1 || !Number.isInteger(page)) {
      return res.status(400).json({
        status: "error",
        message: "Page must be a whole number, 1 or higher",
      });
    }

    const offset = (page - 1) * 8;

    const result = await pool.query(
      `
      SELECT 
      id,
      created_at AS "createdAt",
      title, 
      equipment, 
      priority, 
      type, 
      status, 
      notes, 
      updated_at AS "updatedAt" 
      FROM issues 
      ORDER BY updated_at DESC 
      LIMIT 8 OFFSET $1
      `,
      [offset],
    );

    res.json({ issues: result.rows });
  } catch (err) {
    console.error("There was an error", err);
    res.status(503).json({ status: "error" });
  }
});

// ====== Create Issues ======
app.post("/issues", async (req, res) => {
  try {
    const result = createIssueSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid issue data",
      });
    }

    const results = await pool.query(
      `INSERT INTO issues (
    title, 
    equipment, 
    priority, 
    type, 
    status, 
    notes
    ) 
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING 
    id, 
    created_at AS "createdAt", 
    title, 
    equipment, 
    priority, 
    type, 
    status, 
    notes, 
    updated_at AS "updatedAt"
    `,
      [
        result.data.title,
        result.data.equipment,
        result.data.priority,
        result.data.type,
        result.data.status,
        result.data.notes ?? "",
      ],
    );
    res.status(201).json(results.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error" });
  }
});

// ===== Edit an Issue =====
app.patch(`/issues/:id`, async (req, res) => {
  try {
    const id = req.params.id;
    const issueIdCheck = issueIdSchema.safeParse(id);
    const results = updateIssueSchema.safeParse(req.body);

    if (!results.success || !issueIdCheck.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid issue data",
      });
    }

    const result = await pool.query(
      `
        UPDATE issues
        SET 
          title = COALESCE($2, title), 
          equipment = COALESCE($3, equipment), 
          priority = COALESCE($4, priority), 
          type = COALESCE($5, type),
          status =COALESCE($6, status),
          notes = COALESCE($7, notes),
          updated_at = now()
        WHERE 
          id = $1
        RETURNING 
        id,
        created_at AS "createdAt",
        title,
        equipment,
        priority,
        type,
        status,
        notes,
        updated_at AS "updatedAt"
        `,

      [
        id,
        results.data.title,
        results.data.equipment,
        results.data.priority,
        results.data.type,
        results.data.status,
        results.data.notes,
      ],
    );

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ status: "error", message: "Issue not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error" });
  }
});

// ===== Delete an Issue =====
app.delete(`/issues/:id`, async (req, res) => {
  try {
    const id = req.params.id;
    const issueIdCheck = issueIdSchema.safeParse(id);

    if (!issueIdCheck.success) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid issue query" });
    }

    const results = await pool.query(
      `
        DELETE FROM issues
        WHERE id = $1
        RETURNING 
        id,
        created_at AS "createdAt",
        title,
        equipment,
        priority,
        type,
        status,
        notes,
        updated_at AS "updatedAt"
      `,
      [id],
    );

    if (results.rowCount === 0) {
      return res
        .status(404)
        .json({ status: "error", message: "Issue not found" });
    }

    res.status(200).json(results.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
