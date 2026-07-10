const axios = require('axios');
(async () => {
  const base = 'http://localhost:5000';
  try {
    const email = 'test.user@example.com';
    const pass = 'TestPass123!';

    // Login
    const login = await axios.post(`${base}/api/auth/login`, { email, password: pass });
    const token = login.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // Fetch trips
    const list = await axios.get(`${base}/api/trips`, { headers });
    if (!list.data || !list.data.length) {
      console.error('No saved trips found for the user.');
      process.exit(1);
    }

    const trip = list.data[0];
    console.log('Found trip id:', trip.id || trip._id);

    // Use local createTripPlan to generate the plan (bypass server generate endpoint)
    const { createTripPlan } = require('c:/Users/thshi/ai-travel-planner/backend/services/travelService');
    const payload = {
      destination: trip.destination || 'Paris',
      startDate: trip.startDate || '2026-08-01',
      endDate: trip.endDate || '2026-08-04',
      budget: trip.budget || 1500,
      travelers: trip.travelers || 2,
      tripType: trip.tripType || 'Friends',
      interests: trip.interests || ['Adventure'],
      accommodation: trip.accommodation || 'Hotel',
    };

    const result = await createTripPlan(payload);
    const newPlan = result.plan;
    console.log('Generated locally, days:', newPlan.days.length);

    // Overwrite trip via API
    const updatePayload = { ...trip, ...payload, aiPlan: newPlan };
    const id = trip._id || trip.id;
    const updated = await axios.put(`${base}/api/trips/${id}`, updatePayload, { headers });
    console.log('Updated trip id:', updated.data._id || updated.data.id);

    const fresh = await axios.get(`${base}/api/trips`, { headers });
    console.log('Updated trips list:');
    console.log(JSON.stringify(fresh.data, null, 2));
  } catch (e) {
    console.error(e.response ? e.response.data : e.message);
    process.exit(1);
  }
})();
