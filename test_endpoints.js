// Test if backend endpoints are working
const BASE_URL = 'http://localhost:5001';

async function testEndpoints() {
  console.log('Testing backend endpoints...\n');
  
  try {
    // Test 1: Register user
    console.log('1. Testing user registration...');
    const testEmail = `test_${Date.now()}@test.com`;
    let response = await fetch(`${BASE_URL}/api/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        name: 'Test User',
        password: 'test123'
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log(`✓ User registered! User ID: ${data.userId}\n`);
      
      // Test 2: Add movie
      console.log('2. Testing add movie...');
      response = await fetch(`${BASE_URL}/api/users/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: data.userId,
          title: 'Test Movie',
          description: 'Test Description',
          posterUri: 'https://example.com/poster.jpg',
          trailerUrl: 'https://youtube.com/watch?v=test',
          genre: 'Action',
          year: 2024,
          actors: ['Actor 1', 'Actor 2']
        })
      });
      
      if (response.ok) {
        const movieData = await response.json();
        console.log(`✓ Movie added! Movie ID: ${movieData.movieId}\n`);
        
        // Test 3: Verify in database
        console.log('3. Checking database...');
        const pool = require('./models/db');
        const [users] = await pool.query('SELECT COUNT(*) as count FROM users');
        const [movies] = await pool.query('SELECT COUNT(*) as count FROM movies');
        console.log(`✓ Total users in DB: ${users[0].count}`);
        console.log(`✓ Total movies in DB: ${movies[0].count}\n`);
        
        // Test 4: Get user movies
        console.log('4. Getting user movies...');
        response = await fetch(`${BASE_URL}/api/users/movies?userId=${data.userId}`);
        if (response.ok) {
          const userMovies = await response.json();
          console.log(`✓ User has ${userMovies.length} movie(s)`);
          console.log('Movie:', JSON.stringify(userMovies[0], null, 2));
        }
        
        await pool.end();
        console.log('\n✅ All tests passed! Backend is working correctly.');
      } else {
        const error = await response.json();
        console.log('✗ Failed to add movie:', error.message);
      }
    } else {
      const error = await response.json();
      console.log('✗ Failed to register user:', error.message);
    }
    
  } catch (error) {
    console.error('\n✗ Test failed:', error.message);
  }
}

testEndpoints();
