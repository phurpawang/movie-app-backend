const pool = require("../models/db");

exports.getStats = async (_req, res) => {
  try {
    const [[usersRow]] = await pool.query("SELECT COUNT(*) AS count FROM users");
    const [[moviesRow]] = await pool.query("SELECT COUNT(*) AS count FROM movies");
    return res.json({
      usersCount: usersRow?.count || 0,
      moviesCount: moviesRow?.count || 0,
    });
  } catch (error) {
    console.error("stats error", error);
    return res.status(500).json({ message: "Unable to load stats" });
  }
};
