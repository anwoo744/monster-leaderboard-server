const express = require("express");
const { Pool } = require("pg");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(express.json({ limit: "10kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false }));
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes("localhost")
    ? false : { rejectUnauthorized: false }
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leaderboard (
      id BIGSERIAL PRIMARY KEY,
      nickname VARCHAR(16) NOT NULL,
      score INTEGER NOT NULL CHECK (score >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS leaderboard_score_idx ON leaderboard(score DESC, created_at ASC);
  `);
}
app.get("/health", (req, res) => res.json({ ok: true, service: "monster-leaderboard" }));

app.get("/api/leaderboard/top10", async (req, res) => {
  try {
    const q = await pool.query(`
      SELECT nickname, score, TO_CHAR(created_at AT TIME ZONE 'Asia/Seoul','MM/DD HH24:MI') AS date
      FROM (
        SELECT DISTINCT ON (nickname) nickname, score, created_at
        FROM leaderboard ORDER BY nickname, score DESC, created_at ASC
      ) best
      ORDER BY score DESC, created_at ASC LIMIT 10
    `);
    res.json({ ok: true, items: q.rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, message: "순위를 불러오지 못했습니다." });
  }
});

app.post("/api/leaderboard/score", async (req, res) => {
  const nickname = String(req.body?.nickname || "플레이어")
    .replace(/[<>\\u0000-\\u001f]/g, "").trim().slice(0, 12) || "플레이어";
  const score = Number(req.body?.score);
  if (!Number.isSafeInteger(score) || score < 0 || score > 10000000) {
    return res.status(400).json({ ok: false, message: "점수가 올바르지 않습니다." });
  }
  try {
    await pool.query("INSERT INTO leaderboard(nickname, score) VALUES($1,$2)", [nickname, score]);
    res.json({ ok: true, message: "기록이 저장되었습니다." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, message: "기록 저장에 실패했습니다." });
  }
});

const port = process.env.PORT || 3000;
initDb().then(() => app.listen(port, () => console.log(`Leaderboard server listening on ${port}`)))
  .catch(err => { console.error("Database initialization failed:", err); process.exit(1); });
