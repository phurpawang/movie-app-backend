const pool = require("../models/db");

exports.listMovies = async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM movies ORDER BY updated_at DESC LIMIT 50");
    const normalized = rows.map((row) => ({
      title: row.title || row.name || "Untitled",
      trailer: row.trailer_url || row.trailer || "",
      genre: row.genre || row.category || "Unknown",
      runtime: row.runtime || row.runtime_minutes || row.duration || null,
      status: row.status || "approved",
      description: row.description || row.synopsis || "",
      updatedAt: row.updated_at,
    }));
    return res.json(normalized);
  } catch (error) {
    console.error("movies list error", error);
    return res.status(500).json({ message: "Unable to load movies" });
  }
};

exports.createMovie = async (req, res) => {
  const { title, genre, trailer, runtime, releaseDate, synopsis } = req.body;
  if (!title || !trailer) {
    return res.status(400).json({ message: "Title and trailer are required" });
  }

  try {
    await pool.query(
      "INSERT INTO movies (title, genre, trailer_url, runtime, release_date, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [title, genre || null, trailer, runtime || null, releaseDate || null, synopsis || null]
    );
    return res.status(201).json({ message: "Movie stored" });
  } catch (error) {
    console.error("movie create error", error);
    return res.status(500).json({ message: "Unable to store movie" });
  }
};
