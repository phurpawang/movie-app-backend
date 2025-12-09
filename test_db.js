const pool = require('./models/db');

async function testDatabase() {
  console.log('Testing database connection and schema...\n');
  
  try {
    // Test connection
    await pool.query('SELECT 1');
    console.log('✓ Database connection successful\n');
    
    // Check tables
    const [tables] = await pool.query('SHOW TABLES');
    console.log('Available tables:');
    tables.forEach(t => console.log('  -', Object.values(t)[0]));
    console.log();
    
    // Check movies table structure
    const [moviesCols] = await pool.query('DESCRIBE movies');
    console.log('Movies table columns:');
    moviesCols.forEach(col => {
      const required = col.Null === 'NO' ? 'REQUIRED' : 'optional';
      const extra = col.Extra ? ` [${col.Extra}]` : '';
      console.log(`  - ${col.Field} (${col.Type}) ${required}${extra}`);
    });
    console.log();
    
    // Check users table
    const [usersCols] = await pool.query('DESCRIBE users');
    console.log('Users table columns:');
    usersCols.forEach(col => {
      const required = col.Null === 'NO' ? 'REQUIRED' : 'optional';
      const extra = col.Extra ? ` [${col.Extra}]` : '';
      console.log(`  - ${col.Field} (${col.Type}) ${required}${extra}`);
    });
    console.log();
    
    // Count records
    const [movieCount] = await pool.query('SELECT COUNT(*) as count FROM movies');
    const [userCount] = await pool.query('SELECT COUNT(*) as count FROM users');
    console.log('Current records:');
    console.log(`  - Movies: ${movieCount[0].count}`);
    console.log(`  - Users: ${userCount[0].count}`);
    console.log();
    
    console.log('✓ All database checks passed!');
    
  } catch (error) {
    console.error('✗ Database test failed:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

testDatabase().catch(() => process.exit(1));
