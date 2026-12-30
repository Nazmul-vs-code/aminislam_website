import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import rateLimit from "express-rate-limit";
import { pool, initializeDatabase } from "./db.js";

const app = express();
const google = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000
};

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 200 }));

const requireAuth = (req, res, next) => {
  try {
    req.user = jwt.verify(req.cookies.session, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Authentication required" });
  }
};
const requireAdmin = (req, res, next) =>
  req.user.role === "admin" ? next() : res.status(403).json({ error: "Admin access required" });

const postSelect = `
  SELECT p.*, u.name AS author_name,
    COALESCE((SELECT COUNT(*) FROM reactions r WHERE r.post_id=p.id),0)::int AS like_count,
    COALESCE((SELECT json_object_agg(r.emoji, r.count)
      FROM (SELECT emoji, COUNT(*)::int AS count FROM reactions WHERE post_id=p.id GROUP BY emoji) r),
      '{}'::json) AS reactions
  FROM posts p JOIN users u ON u.id=p.author_id
`;

app.post("/api/auth/google", async (req, res, next) => {
  try {
    const ticket = await google.verifyIdToken({
      idToken: req.body.credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    const role = payload.email?.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase() ? "admin" : "reader";
    const result = await pool.query(`
      INSERT INTO users (google_sub,email,name,picture,role)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (google_sub) DO UPDATE SET email=EXCLUDED.email,name=EXCLUDED.name,picture=EXCLUDED.picture,
        role=CASE WHEN LOWER(EXCLUDED.email)=LOWER($6) THEN 'admin' ELSE users.role END
      RETURNING id,email,name,picture,role
    `, [payload.sub, payload.email, payload.name, payload.picture, role, process.env.ADMIN_EMAIL]);
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("session", token, cookieOptions).json({ user });
  } catch (error) { next(error); }
});

app.get("/api/auth/me", (req, res) => {
  try { res.json({ user: jwt.verify(req.cookies.session, process.env.JWT_SECRET) }); }
  catch { res.json({ user: null }); }
});
app.post("/api/auth/logout", (req, res) => res.clearCookie("session", cookieOptions).json({ ok: true }));

app.get("/api/posts", async (req, res, next) => {
  try {
    const result = await pool.query(`${postSelect} WHERE p.status='published' ORDER BY p.published_at DESC`);
    res.json(result.rows);
  } catch (error) { next(error); }
});

app.get("/api/posts/:id", async (req, res, next) => {
  try {
    const result = await pool.query(`${postSelect} WHERE p.id=$1 AND p.status='published'`, [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: "Post not found" });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

app.get("/api/admin/posts", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(`${postSelect} ORDER BY p.updated_at DESC`);
    res.json(result.rows);
  } catch (error) { next(error); }
});

app.post("/api/admin/posts", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { title, content, featuredImage, status } = req.body;
    if (!title?.trim() || !content?.trim() || !["draft", "published"].includes(status)) {
      return res.status(400).json({ error: "Title, content, and valid status are required" });
    }
    const result = await pool.query(
      `INSERT INTO posts(author_id,title,content,featured_image,status,published_at)
       VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.id, title.trim(), content.trim(), featuredImage || null, status, status === "published" ? new Date() : null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
});

app.put("/api/admin/posts/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { title, content, featuredImage, status } = req.body;
    if (!title?.trim() || !content?.trim() || !["draft", "published"].includes(status)) {
      return res.status(400).json({ error: "Invalid post data" });
    }
    const result = await pool.query(
      `UPDATE posts SET title=$1,content=$2,featured_image=$3,status=$4,
       published_at=CASE WHEN status!='published' AND $4='published' THEN NOW() ELSE published_at END,
       updated_at=NOW() WHERE id=$5 RETURNING *`,
      [title.trim(), content.trim(), featuredImage || null, status, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Post not found" });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

app.delete("/api/admin/posts/:id", requireAuth, requireAdmin, async (req, res, next) => {
  await pool.query("DELETE FROM posts WHERE id=$1", [req.params.id]);
  res.status(204).end();
});

app.put("/api/posts/:id/reactions", requireAuth, async (req, res, next) => {
  try {
    const emoji = req.body.emoji;
    if (!["👍","❤️","😂","😮","😢","🙏"].includes(emoji)) return res.status(400).json({ error: "Invalid reaction" });
    await pool.query(`INSERT INTO reactions(post_id,user_id,emoji) VALUES($1,$2,$3)
      ON CONFLICT(post_id,user_id) DO UPDATE SET emoji=EXCLUDED.emoji`, [req.params.id, req.user.id, emoji]);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.delete("/api/posts/:id/reactions", requireAuth, async (req, res, next) => {
  await pool.query("DELETE FROM reactions WHERE post_id=$1 AND user_id=$2", [req.params.id, req.user.id]);
  res.json({ ok: true });
});

app.get("/api/posts/:id/comments", async (req, res, next) => {
  const result = await pool.query(`SELECT c.*,u.name,u.picture FROM comments c JOIN users u ON u.id=c.user_id
    WHERE post_id=$1 ORDER BY c.created_at`, [req.params.id]);
  res.json(result.rows);
});

app.post("/api/posts/:id/comments", requireAuth, async (req, res, next) => {
  const content = req.body.content?.trim();
  if (!content || content.length > 2000) return res.status(400).json({ error: "Comment must be 1-2000 characters" });
  const result = await pool.query(`INSERT INTO comments(post_id,user_id,content) VALUES($1,$2,$3)
    RETURNING *`, [req.params.id, req.user.id, content]);
  res.status(201).json(result.rows[0]);
});

app.put("/api/comments/:id", requireAuth, async (req, res, next) => {
  const content = req.body.content?.trim();
  if (!content || content.length > 2000) return res.status(400).json({ error: "Invalid comment" });
  const result = await pool.query(`UPDATE comments SET content=$1,updated_at=NOW()
    WHERE id=$2 AND (user_id=$3 OR $4='admin') RETURNING *`, [content, req.params.id, req.user.id, req.user.role]);
  if (!result.rows[0]) return res.status(404).json({ error: "Comment not found" });
  res.json(result.rows[0]);
});

app.delete("/api/comments/:id", requireAuth, async (req, res, next) => {
  const result = await pool.query(`DELETE FROM comments WHERE id=$1 AND (user_id=$2 OR $3='admin') RETURNING id`,
    [req.params.id, req.user.id, req.user.role]);
  if (!result.rows[0]) return res.status(404).json({ error: "Comment not found" });
  res.status(204).end();
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({ error: "Something went wrong" });
});

initializeDatabase().then(() => app.listen(process.env.PORT || 5000));
