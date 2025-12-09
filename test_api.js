// Quick API test - Make sure the backend server is running first!

const BASE_URL = 'http://localhost:5000';

async function testAPI() {
  console.log('Testing API endpoints...\n');
  
  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    let response = await fetch(`${BASE_URL}/health`);
    if (response.ok) {
      console.log('✓ Health endpoint working\n');
    } else {
      console.log('✗ Health endpoint failed\n');
    }
    
    // Test 2: Register a test user
    console.log('2. Testing user registration...');
    const testEmail = `test_${Date.now()}@example.com`;
    response = await fetch(`${BASE_URL}/api/users/register`, {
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
      console.log(`✓ User registered successfully! User ID: ${data.userId}\n`);
      
      // Test 3: Add a movie for this user
      console.log('3. Testing movie creation...');
      response = await fetch(`${BASE_URL}/api/users/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: data.userId,
          title: 'Test Movie',
          description: 'This is a test movie',
          posterUri: 'https://example.com/poster.jpg',
          trailerUrl: 'https://youtube.com/watch?v=test',
          genre: 'Drama',
          year: 2024,
          actors: ['Actor 1', 'Actor 2']
        })
      });
      
      if (response.ok) {
        const movieData = await response.json();
        console.log(`✓ Movie added successfully! Movie ID: ${movieData.movieId}\n`);
        
        // Test 4: Get user's movies
        console.log('4. Testing get user movies...');
        response = await fetch(`${BASE_URL}/api/users/movies?userId=${data.userId}`);
        if (response.ok) {
          const movies = await response.json();
          console.log(`✓ Retrieved ${movies.length} movie(s) for user\n`);
          console.log('Movie details:', JSON.stringify(movies[0], null, 2));
        }
      } else {
        const error = await response.json();
        console.log('✗ Movie creation failed:', error.message, '\n');
      }
    } else {
      const error = await response.json();
      console.log('✗ User registration failed:', error.message, '\n');
    }
    
    console.log('\n✓ API tests completed!');
    console.log('\nNow test the admin panel:');
    console.log('1. Login to the admin panel');
    console.log('2. Check if you can see the test user and movie');
    console.log('3. Try adding a new movie from the admin panel');
    
  } catch (error) {
    console.error('\n✗ API test failed:', error.message);
    console.error('\nMake sure the backend server is running on', BASE_URL);
  }
}

testAPI();
