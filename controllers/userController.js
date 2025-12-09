const pool = require("../models/db");

exports.registerUser = async (req, res) => {
  const { email, name, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  try {
    const [existing] = await pool.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "ACCOUNT_EXISTS" });
    }

    const [result] = await pool.query(
      "INSERT INTO users (email, name, password, created_at) VALUES (?, ?, ?, NOW())",
      [email, name || null, password]
    );
    
    console.log("User registered successfully:", { email, insertId: result.insertId });
    return res.status(201).json({ message: "Account created", userId: result.insertId });
  } catch (error) {
    console.error("registerUser error:", error.message, error.code);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({ message: "Database table 'users' not found. Please create it first." });
    }
    return res.status(500).json({ message: "Unable to create account" });
  }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email required" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (!rows.length) {
      console.log("Login failed: user not found", email);
      return res.status(404).json({ message: "ACCOUNT_NOT_FOUND" });
    }

    const user = rows[0];

    if (password && user.password && user.password !== password) {
      console.log("Login failed: invalid password", email);
      return res.status(401).json({ message: "INVALID_CREDENTIALS" });
    }

    console.log("User logged in successfully:", email);
    return res.json({
      user: { id: user.user_id || user.id, email: user.email, name: user.name || null },
    });
  } catch (error) {
    console.error("loginUser error:", error.message, error.code);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({ message: "Database table 'users' not found." });
    }
    return res.status(500).json({ message: "Login failed" });
  }
};

exports.addUserMovie = async (req, res) => {
  const { userId, title, description, posterUri, trailerUrl, genre, year, actors } = req.body;
  console.log("addUserMovie called with:", { userId, title, description });
  
  if (!userId || !title || !description) {
    return res.status(400).json({ message: "userId, title, and description required" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO movies (title, description, poster_url, trailer_url, genre, year, actors, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [
        title,
        description,
        posterUri || null,
        trailerUrl || null,
        genre || null,
        year || null,
        actors ? JSON.stringify(actors) : null,
        userId,
      ]
    );
    console.log("Movie added successfully:", { movieId: result.insertId, title });
    return res.status(201).json({ message: "Movie added", movieId: result.insertId });
  } catch (error) {
    console.error("addUserMovie error:", error.message, error.code, error.sqlMessage);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({ message: "Database table 'movies' not found. Please create it first." });
    }
    if (error.code === 'ER_BAD_FIELD_ERROR') {
      return res.status(500).json({ message: "Column mismatch in 'movies' table. Check schema." });
    }
    return res.status(500).json({ message: "Unable to add movie", error: error.message });
  }
};

exports.getUserMovies = async (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ message: "userId required" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM movies WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    const normalized = rows.map((row) => ({
      id: row.movie_id ?? row.id,
      title: row.title,
      description: row.description,
      posterUri: row.poster_url,
      trailerUrl: row.trailer_url,
      genre: row.genre,
      year: row.year,
      actors: row.actors ? JSON.parse(row.actors) : [],
      createdAt: row.created_at,
    }));
    return res.json(normalized);
  } catch (error) {
    console.error("getUserMovies error", error);
    return res.status(500).json({ message: "Unable to load movies" });
  }
};
