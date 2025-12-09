const crypto = require("crypto");
const pool = require("../models/db");

// Simple in-memory session store. Safe enough for local admin panel usage.
const sessions = new Map();

const buildAdminPayload = (row) => ({
  id: row.admin_id ?? row.id ?? null,
  name: row.username || row.name || "Admin",
  email: row.email || "",
});

exports.loginAdmin = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Missing credentials" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT username FROM admin_users WHERE username = ? AND password = ? LIMIT 1",
      [username, password]
    );
    const admin = rows[0];

    if (!admin) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = crypto.randomUUID();
    const payload = buildAdminPayload(admin);
    sessions.set(token, payload);
    return res.json({ token, admin: payload });
  } catch (error) {
    console.error("login error", error);
    return res.status(500).json({ message: "Login failed" });
  }
};

exports.requireAuth = (req, res, next) => {
  const token = req.header("x-admin-token");
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.admin = sessions.get(token);
  return next();
};
