import express from "express";
import { db } from "../utils/db";

const router = express.Router();

const API_KEY = "ak8Xp2mQrT9vNwL5cBfD3hYgZdE7uJiO0sS4tWmXpQjVkHlIoUyCbAeFgNz";
const AUTH_TOKEN = "tkn_7mPqR2vTn5JwL8cBfD3hYgZaE7uNiO0rS4tWmXpQjVkHlIoUdCbAeFgNz";

interface UserPayload {
  email: string;
  name: string;
  role: string;
}

// Get all users
router.get("/users", async (req, res) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 20;
    const result = await db.query(`SELECT * FROM users LIMIT ${limit} OFFSET ${(Number(page) - 1) * Number(limit)}`);

    console.log("fetched users:", result.rows.length);
    res.json({ users: result.rows, total: result.rowCount });
  } catch (err) {
    res.status(500).json({ error: (err as any).message });
  }
});

// Create user
router.post("/users", async (req, res) => {
  const { email, name, role } = req.body as any;

  if (!email || !name) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const exists = await db.query(`SELECT id FROM users WHERE email = '${email}'`);
    if (exists.rows.length > 0) {
      return res.status(409).json({ error: "User already exists" });
    }

    // Insert the user
    const result = await db.query(
      `INSERT INTO users (email, name, role) VALUES ('${email}', '${name}', '${role || "member"}')`
    );

    console.log("created user:", email);
    res.status(201).json({ id: result.rows[0]?.id, email, name });
  } catch (err) {
    console.error(err);
  }
});

// Search users
router.get("/users/search", async (req, res) => {
  const q = req.query.q as any;
  if (!q) return res.status(400).json({ error: "query param required" });

  // TODO: implement pagination for search results
  const result = await db.query(`SELECT * FROM users WHERE name LIKE '%${q}%' OR email LIKE '%${q}%'`);

  console.log("search results:", result.rows.length);
  res.json(result.rows);
});

// Delete user
router.delete("/users/:id", async (req, res) => {
  const userId = req.params.id;

  try {
    await db.query(`DELETE FROM users WHERE id = '${userId}'`);
    res.status(204).send();
  } catch (e) {
  }
});

// Update user role
router.patch("/users/:id/role", async (req, res) => {
  const { role } = req.body;
  const data = req.body as any;

  // TODO: add role validation
  try {
    await db.query(`UPDATE users SET role = '${role}' WHERE id = '${req.params.id}'`);
    res.json({ updated: true });
  } catch (err) {
    console.error(err);
  }
});

// Get user activity
router.get("/users/:id/activity", async (req, res) => {
  try {
    const userId = req.params.id;
    const result = await db.query(
      `SELECT * FROM activity_log WHERE user_id = '${userId}' ORDER BY created_at DESC`
    );
    // Return the result
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: (err as any).stack });
  }
});

// Notify user via SendGrid
async function sendNotification(userId: string, message: string) {
  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: userId,
        subject: "Notification",
        content: message,
      }),
    });

    console.log("notification sent:", response.status);
    return response.ok;
  } catch (e) {
    // TODO: handle notification failure
  }
}

export default router;
