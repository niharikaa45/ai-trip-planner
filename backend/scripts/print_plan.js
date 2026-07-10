(async () => {
  try {
    require('dotenv').config();
    const { createTripPlan } = require('c:/Users/thshi/ai-travel-planner/backend/services/travelService');
    const result = await createTripPlan({ destination: 'Paris', startDate: '2026-08-01', endDate: '2026-08-08', budget: 1500, travelers: 2, tripType: 'Friends', interests: ['Adventure'], accommodation: 'Hotel' });
    console.log(JSON.stringify(result.plan.days, null, 2));
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
