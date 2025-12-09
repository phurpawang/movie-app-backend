const pool = require('./models/db');

(async () => {
  try {
    console.log('Updating movies table schema...');
    
    // Add genre column
    try {
      await pool.query('ALTER TABLE movies ADD COLUMN genre VARCHAR(100) AFTER year');
      console.log('✓ Added genre column');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ Genre column already exists');
      } else {
        console.log('✗ Genre column error:', e.message);
      }
    }
    
    // Add actors column
    try {
      await pool.query('ALTER TABLE movies ADD COLUMN actors JSON AFTER trailer_url');
      console.log('✓ Added actors column');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ Actors column already exists');
      } else {
        console.log('✗ Actors column error:', e.message);
      }
    }
    
    // Add user_id column
    try {
      await pool.query('ALTER TABLE movies ADD COLUMN user_id VARCHAR(255) AFTER actors');
      console.log('✓ Added user_id column');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ user_id column already exists');
      } else {
        console.log('✗ user_id column error:', e.message);
      }
    }
    
    // Add status column
    try {
      await pool.query("ALTER TABLE movies ADD COLUMN status VARCHAR(50) DEFAULT 'pending' AFTER user_id");
      console.log('✓ Added status column');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ Status column already exists');
      } else {
        console.log('✗ Status column error:', e.message);
      }
    }
    
    // Add updated_at column
    try {
      await pool.query('ALTER TABLE movies ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at');
      console.log('✓ Added updated_at column');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ updated_at column already exists');
      } else {
        console.log('✗ updated_at column error:', e.message);
      }
    }
    
    console.log('\nSchema update complete!');
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    await pool.end();
    process.exit(1);
  }
})();
