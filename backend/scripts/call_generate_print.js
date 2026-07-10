const axios = require('axios');
(async()=>{
  const base = 'http://localhost:5000';
  try{
    const payload={destination:'Paris', startDate:'2026-08-01', endDate:'2026-08-08', budget:1500, travelers:2, tripType:'Friends', interests:['Adventure'], accommodation:'Hotel'};
    // login test user
    const email = 'test.user@example.com';
    const pass = 'TestPass123!';
    try { await axios.post(base + '/api/auth/register', { name: 'Test User', email, password: pass }); } catch (e) {}
    const login = await axios.post(base + '/api/auth/login', { email, password: pass });
    const token = login.data.token;
    const res = await axios.post(base + '/api/trips/generate', payload, { headers: { Authorization: `Bearer ${token}` } });
    console.log(JSON.stringify(res.data.plan, null, 2));
  }catch(e){
    console.error(e.response?e.response.data:e.message);
  }
})();
