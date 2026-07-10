const axios = require('axios');

(async () => {
  const base = 'http://localhost:5000';
  try {
    const email = 'test.user@example.com';
    const pass = 'TestPass123!';

    // Register (ignore if already exists)
    try {
      await axios.post(`${base}/api/auth/register`, { name: 'Test User', email, password: pass });
    } catch (e) {}

    const login = await axios.post(`${base}/api/auth/login`, { email, password: pass });
    const token = login.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    const payload = {
      destination: 'Paris',
      startDate: '2026-08-01',
      endDate: '2026-08-04',
      budget: 1500,
      travelers: 2,
      tripType: 'Friends',
      interests: ['Adventure'],
      accommodation: 'Hotel',
    };

    const gen = await axios.post(`${base}/api/trips/generate`, payload, { headers });
    console.log('Generated plan days:', gen.data.plan.days.length);

    const savePayload = { ...payload, aiPlan: gen.data.plan };
    const saved = await axios.post(`${base}/api/trips`, savePayload, { headers });
    console.log('Saved trip id:', saved.data.id || saved.data._id);

    const list = await axios.get(`${base}/api/trips`, { headers });
    console.log('Trips count for user:', list.data.length);
    console.log(JSON.stringify(list.data, null, 2));
  } catch (e) {
    console.error(e.response ? e.response.data : e.message);
    process.exit(1);
  }
})();
