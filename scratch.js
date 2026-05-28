const axios = require('axios');
async function run() {
  try {
    const reg = await axios.post('http://localhost:5000/api/auth/register', { name: 'Test', email: 'test_node_' + Date.now() + '@test.com', password: 'password123' });
    const token = reg.data.token;
    console.log('Got token:', token);
    
    const res = await axios.post('http://localhost:5000/api/ai/generate-roadmap', { goal: 'Learn node' }, { headers: { Authorization: 'Bearer ' + token } });
    console.log('Success:', res.data);
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}
run();
