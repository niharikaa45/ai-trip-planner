const axios = require("axios");

function buildFallbackPlan(payload) {
  const travelers = Number(payload.travelers || 1);
  const destination = payload.destination || "your dream destination";
  const interests = payload.interests?.length ? payload.interests : ["culture"];
  const dayCount = Math.max(3, Math.ceil((new Date(payload.endDate) - new Date(payload.startDate)) / 86400000) + 1);
  const budget = Number(payload.budget || 1500);

  const destinationDetails = {
    paris: {
      attractions: ["Eiffel Tower", "Louvre Museum", "Montmartre", "Seine River cruise", "Champs-Élysées"],
      restaurants: ["Le Comptoir du Relais", "Le Jules Verne", "Le Grand Vefour"],
      transport: ["Metro day pass", "River cruise", "Taxi for late evenings"],
      stays: ["Hotel Plaza Athénée", "Hôtel Le Walt", "Novotel Paris Centre"],
      attractionAddresses: [
        "Champ de Mars, 5 Avenue Anatole France, 75007 Paris",
        "Rue de Rivoli, 75001 Paris",
        "Montmartre, 75018 Paris",
        "Port de la Bourdonnais, 75007 Paris",
        "Champs-Élysées, 75008 Paris",
      ],
      restaurantAddresses: [
        "9 Carrefour de l'Odéon, 75006 Paris",
        "2 Avenue Gustave Eiffel, 75007 Paris",
        "17 Rue de Beaujolais, 75001 Paris",
      ],
      transportDetails: [
        "Metro day passes cover the entire Paris metro and RER network.",
        "Seine River cruises depart from Port de la Bourdonnais.",
        "Taxis can be booked with local apps or hailed on the street.",
      ],
      stayAddresses: [
        "25 Avenue Montaigne, 75008 Paris",
        "2 Rue de la Grande Truanderie, 75001 Paris",
        "8 Place du Colonel Fabien, 75010 Paris",
      ],
    },
    tokyo: {
      attractions: ["Shibuya Crossing", "Senso-ji", "Meiji Shrine", "teamLab Planets", "Tokyo Skytree"],
      restaurants: ["Sushi no Midori", "Nabezo", "Kagari"],
      transport: ["Suica transit card", "JR rail pass", "Night bus"],
      stays: ["Hotel Gracery Shinjuku", "The Royal Park Hotel", "Mimaru Tokyo"],
      attractionAddresses: [
        "Shibuya, Tokyo 150-0002",
        "2 Chome-3-1 Asakusa, Taito City, Tokyo 111-0032",
        "1 Chome-1-1 Otemachi, Chiyoda City, Tokyo 100-0004",
        "6 Chome-1-16 Toyosu, Koto City, Tokyo 135-0061",
        "1 Chome-1-2 Oshiage, Sumida City, Tokyo 131-8634",
      ],
      restaurantAddresses: [
        "3 Chome-13-11 Shibuya, Shibuya City, Tokyo 150-0002",
        "1 Chome-7-7 Ginza, Chuo City, Tokyo 104-0061",
        "1 Chome-12-2 Kabukicho, Shinjuku City, Tokyo 160-0021",
      ],
      transportDetails: [
        "Suica cards work across trains, buses and stations throughout Tokyo.",
        "JR passes are best for long-distance travel across Japan.",
        "Night buses are convenient for late evening transfers between districts.",
      ],
      stayAddresses: [
        "2 Chome-4-1 Yoyogi, Shibuya City, Tokyo 151-0053",
        "2 Chome-10-2 Otemachi, Chiyoda City, Tokyo 100-0004",
        "1 Chome-26 Uehara, Shibuya City, Tokyo 151-0053",
      ],
    },
    bali: {
      attractions: ["Uluwatu Temple", "Tegallalang Rice Terrace", "Ubud Monkey Forest", "Nusa Penida", "Seminyak beach"],
      restaurants: ["Sundara Beach House", "Moksa", "La Lucciola"],
      transport: ["Private driver", "Scooter rental", "Grab app"],
      stays: ["The Kayon Valley", "Alila Uluwatu", "M Boutique Hostel"],
      attractionAddresses: [
        "Pura Luhur Uluwatu, Pecatu, South Kuta, Badung Regency",
        "Tegallalang, Gianyar, Bali",
        "Monkey Forest Rd, Ubud, Gianyar, Bali",
        "Nusa Penida, Klungkung Regency, Bali",
        "Seminyak Beach, Kuta, Badung Regency, Bali",
      ],
      restaurantAddresses: [
        "Jalan Raya Uluwatu, Banjar Tambiyak, Bali",
        "Jalan Sri Wedari No. 48, Ubud, Bali",
        "Jalan Kayu Aya, Seminyak, Bali",
      ],
      transportDetails: [
        "Private drivers are the easiest way to explore Bali safely.",
        "Scooters are a flexible option for short trips around the island.",
        "Grab app makes local ride-hailing simple and affordable.",
      ],
      stayAddresses: [
        "Banjar Taman Griya, Ubud, Bali",
        "Jalan Pemutih, Pecatu, Bali",
        "Jalan Pantai Batu Bolong, Canggu, Bali",
      ],
    },
    dubai: {
      attractions: ["Burj Khalifa", "Dubai Mall", "Desert safari", "Old Dubai", "Palm Jumeirah"],
      restaurants: ["Pierchic", "Nusr-Et Steakhouse", "Rasoi by Vineet"],
      transport: ["Metro day pass", "Uber", "Desert safari transfer"],
      stays: ["Atlantis The Royal", "Address Downtown", "Rove Downtown"],
      attractionAddresses: [
        "1 Sheikh Mohammed bin Rashid Blvd, Downtown Dubai",
        "Financial Center Rd, Downtown Dubai",
        "Al Awir Rd, Dubai Desert Conservation Reserve",
        "Al Fahidi Historical Neighbourhood, Bur Dubai",
        "Palm Jumeirah, Dubai",
      ],
      restaurantAddresses: [
        "Al Qasr at Madinat Jumeirah, Dubai",
        "Park Hyatt Dubai, Dubai Creek",
        "Fairmont The Palm, Palm Jumeirah, Dubai",
      ],
      transportDetails: [
        "Dubai Metro connects major tourist districts efficiently.",
        "Uber is widely available and often cheaper than taxis.",
        "Desert safari transfers are usually included by tour operators.",
      ],
      stayAddresses: [
        "Atlantis The Palm, Crescent Rd, Palm Jumeirah",
        "Downtown Dubai, Sheikh Mohammed bin Rashid Blvd",
        "1 Saeed Al Maktoum Rd, Dubai",
      ],
    },
    default: {
      attractions: ["City landmark tour", "Local market visit", "Scenic viewpoint", "Cultural center"],
      restaurants: ["Local bistro", "Hidden cafe", "Popular street food spot"],
      transport: ["Transit day pass", "Ride-share", "Airport transfer"],
      stays: ["Central boutique hotel", "City-center apartment", "Comfort stay near the station"],
      attractionAddresses: [
        "Main city center landmark street",
        "Popular market district",
        "City viewpoint area",
        "Historic cultural plaza",
      ],
      restaurantAddresses: [
        "City center dining street",
        "Hidden café lane",
        "Popular food market road",
      ],
      transportDetails: [
        "Transit passes cover local buses and trains.",
        "Ride-share apps work well in the city.",
        "Airport transfer services are easy to book.",
      ],
      stayAddresses: [
        "Central boutique hotel address",
        "City-center apartment address",
        "Comfort stay near the station address",
      ],
    },
  };

  const normalizedDestination = (destination || "default").toLowerCase();
  const details = destinationDetails[normalizedDestination] || destinationDetails.default;

  const activitiesByInterest = {
    adventure: [
      { title: "Mountain trail walk", plan: ["Start with a guided hike", "Pause for a scenic lunch", "End with a sunset viewpoint"] },
      { title: "Zipline session", plan: ["Book an early adventure slot", "Enjoy a local cafe break", "Finish with a relaxed dinner"] },
      { title: "Cave exploration", plan: ["Visit a cave complex in the morning", "Have a hearty lunch", "Enjoy a night walk"] },
    ],
    nature: [
      { title: "Botanical garden visit", plan: ["Discover gardens and local flora", "Take photos at the lake", "Enjoy a calm evening stroll"] },
      { title: "Scenic viewpoint trip", plan: ["Ride to the overlook", "Have lunch with a view", "Watch the sunset from the top"] },
      { title: "Boat ride", plan: ["Take a morning boat tour", "Stop for snacks by the harbor", "Enjoy dinner near the waterfront"] },
    ],
    food: [
      { title: "Street food crawl", plan: ["Sample local favorites in the morning", "Visit a market for snacks", "Book a dinner tasting experience"] },
      { title: "Local market tasting", plan: ["Try fresh local dishes", "Browse artisan stalls", "Enjoy a relaxed evening meal"] },
      { title: "Chef-led dinner", plan: ["Reserve a chef-led tasting menu", "Visit a small cafe after lunch", "Take a short evening walk"] },
    ],
    shopping: [
      { title: "Boutique district tour", plan: ["Browse local boutiques", "Stop for coffee and pastries", "Enjoy a light dinner after shopping"] },
      { title: "Artisan market visit", plan: ["Explore handmade products", "Try local snacks", "Finish with a rooftop drink"] },
      { title: "Souvenir hunt", plan: ["Visit the main market strip", "Take a lunch break", "Pick up keepsakes before dinner"] },
    ],
    historical: [
      { title: "Heritage walk", plan: ["Start at the old quarter", "Visit a local museum", "Enjoy a heritage dinner"] },
      { title: "Museum visit", plan: ["Spend the morning at the museum", "Lunch near the square", "Visit a landmark at sunset"] },
      { title: "Castle tour", plan: ["Tour the castle early", "Have lunch nearby", "End the day with a scenic evening stroll"] },
    ],
    culture: [
      { title: "City walking tour", plan: ["See the main landmarks", "Pause for coffee", "Enjoy an evening performance"] },
      { title: "Craft workshop", plan: ["Join a local craft session", "Visit a neighborhood cafe", "Enjoy a cultural dinner"] },
      { title: "Live performance night", plan: ["Watch a performance", "Have dinner before the show", "Take a short night walk"] },
    ],
  };

  const dayProfiles = [
    {
      title: "Arrival and iconic highlights",
      morning: "Settle in and start with a relaxed check-in",
      afternoon: "Visit the city’s signature landmark",
      evening: "Enjoy a classic local dinner and a scenic evening walk",
    },
    {
      title: "Culture and local flavors",
      morning: "Begin with a museum, gallery, or heritage stop",
      afternoon: "Explore a lively neighborhood and try signature street food",
      evening: "Reserve a table for a memorable dinner experience",
    },
    {
      title: "Adventure and relaxation",
      morning: "Take on an outdoor or adventure experience",
      afternoon: "Slow down with coffee, shopping, or a calm break",
      evening: "Finish with a sunset view or live performance",
    },
    {
      title: "Leisure and departure",
      morning: "Enjoy a final brunch or market stop",
      afternoon: "Pick up souvenirs and visit one last scenic spot",
      evening: "Wrap up with an easy transfer to the airport or station",
    },
  ];

  const phrasing = {
    morning: [
      "Start with",
      "Begin the day at",
      "Kick off the morning with",
    ],
    afternoon: [
      "In the afternoon, enjoy",
      "Spend the afternoon at",
      "Head over for",
    ],
    evening: [
      "Finish the day with",
      "Wrap up with",
      "End the evening at",
    ],
  };

  const dayPlan = Array.from({ length: dayCount }, (_, index) => {
    const focus = interests[index % interests.length];
    const activity = activitiesByInterest[focus] || activitiesByInterest.culture;
    const activityPlan = activity[index % activity.length];
    const profile = dayProfiles[index % dayProfiles.length];
    // choose indices with varied stepping to avoid short repetition cycles
    const attractionA = details.attractions[(index * 2) % details.attractions.length];
    const attractionB = details.attractions[(index * 3 + 1) % details.attractions.length];
    const restaurant = details.restaurants[(index * 2 + 1) % details.restaurants.length];
    const attractionAAddress = details.attractionAddresses?.[(index * 2) % (details.attractionAddresses?.length || 1)] || '';
    const attractionBAddress = details.attractionAddresses?.[(index * 3 + 1) % (details.attractionAddresses?.length || 1)] || '';
    const restaurantAddress = details.restaurantAddresses?.[(index * 2 + 1) % (details.restaurantAddresses?.length || 1)] || '';
    const transport = details.transport[(index * 5) % details.transport.length];
    const transportDetail = details.transportDetails?.[(index * 5) % (details.transportDetails?.length || 1)] || '';
    const stay = details.stays[(index * 7) % details.stays.length];
    const stayAddress = details.stayAddresses?.[(index * 7) % (details.stayAddresses?.length || 1)] || '';
    const costBase = 120 + index * 35 + ((index + 1) % 4) * 15;

    const morningPhrase = phrasing.morning[index % phrasing.morning.length];
    const afternoonPhrase = phrasing.afternoon[index % phrasing.afternoon.length];
    const eveningPhrase = phrasing.evening[index % phrasing.evening.length];

    // Build more specific plan lines using the activity's own micro-plan steps when available
    const morningStep = activityPlan.plan?.[0] ? `${activityPlan.plan[0]}` : profile.morning;
    const afternoonStep = activityPlan.plan?.[1] ? `${activityPlan.plan[1]}` : profile.afternoon;
    const eveningStep = activityPlan.plan?.[2] ? `${activityPlan.plan[2]}` : profile.evening;

    const planLines = [
      `${morningPhrase} ${attractionA}. ${morningStep}.`,
      `${afternoonPhrase} ${attractionB}. ${afternoonStep}.`,
      `${eveningPhrase} ${restaurant}. ${eveningStep}.`,
    ];

    // add a small unique tip for the day to avoid identical blocks
    const uniqueTip = index % 2 === 0
      ? `Consider a short ${transport} to save time.`
      : `If staying at ${stay}, ask about local breakfast options to start early.`;

    return {
      day: index + 1,
      title: `${destination} • ${activityPlan.title}`,
      plan: planLines,
      // human-friendly single-string description combining key details
      description: `${activityPlan.title} — Highlights: ${attractionA}, ${attractionB}. Dine at ${restaurant}. Transport option: ${transport}. Recommended stay: ${stay}. ${uniqueTip}`,
      highlights: [activityPlan.title, attractionA, restaurant],
      estimatedCost: costBase,
      dailyBudget: `${costBase} for tickets, meals, and local transport`,
      localTips: [
        `Use ${transport} for easy city travel.`,
        uniqueTip,
      ],
      dailyAddresses: {
        morning: attractionAAddress,
        afternoon: attractionBAddress,
        evening: restaurantAddress,
        stay: stayAddress,
        transport: transportDetail,
      },
    };
  });

  const totalEstimate = 250 + budget * 0.8 + travelers * 120;

  return {
    title: `${destination} tailor-made itinerary`,
    summary: `A balanced ${payload.tripType?.toLowerCase() || "travel"} plan for ${travelers} traveler(s) with a ${payload.accommodation || "comfortable"} stay in mind.`,
    days: dayPlan,
    recommendations: {
      attractions: details.attractions.slice(0, 3),
      attractionAddresses: details.attractionAddresses.slice(0, 3),
      restaurants: details.restaurants.slice(0, 3),
      restaurantAddresses: details.restaurantAddresses.slice(0, 3),
      transport: details.transport.slice(0, 3),
      transportDetails: details.transportDetails.slice(0, 3),
      stay: details.stays.slice(0, 3),
      stayAddresses: details.stayAddresses.slice(0, 3),
    },
    budgetBreakdown: {
      lodging: Math.round(totalEstimate * 0.4),
      food: Math.round(totalEstimate * 0.2),
      activities: Math.round(totalEstimate * 0.25),
      transport: Math.round(totalEstimate * 0.15),
      total: Math.round(totalEstimate),
    },
    packingList: ["Comfortable walking shoes", "Portable charger", "Travel documents", "Weather-ready layers"],
    travelTips: ["Book major attractions early", "Carry cash for local vendors", "Check local weather the night before"],
  };
}

function parseAiResponse(bodyText) {
  const cleaned = (bodyText || "").replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const candidate = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;

  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  } catch (error) {
    // fall through to simple extraction
  }

  const titleMatch = cleaned.match(/title\s*[:=]\s*"?([^"\n]+)"?/i);
  const summaryMatch = cleaned.match(/summary\s*[:=]\s*"?([^"\n]+)"?/i);
  if (titleMatch || summaryMatch) {
    return {
      title: titleMatch ? titleMatch[1].trim() : "Generated itinerary",
      summary: summaryMatch ? summaryMatch[1].trim() : "Generated travel plan",
      days: [],
      recommendations: { restaurants: [], transport: [], stay: [] },
      budgetBreakdown: { lodging: 0, food: 0, activities: 0, transport: 0, total: 0 },
      packingList: [],
      travelTips: [],
    };
  }

  return null;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
    },
    { timeout: 30000 }
  );

  return response.data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama-3.1-8b-instant",
      messages: [{ role: "system", content: "You are a helpful travel assistant." }, { role: "user", content: prompt }],
      temperature: 0.7,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    }
  );

  return response.data?.choices?.[0]?.message?.content || null;
}

async function generateAiPlan(payload) {
  const provider = process.env.AI_PROVIDER?.toLowerCase() || (process.env.GROQ_API_KEY ? "groq" : "gemini");
  const destination = payload.destination || "a destination";
  const startDate = payload.startDate || "soon";
  const endDate = payload.endDate || "soon";
  const prompt = `You are an expert travel planner. Create a travel itinerary JSON object for ${destination} from ${startDate} to ${endDate}. Use travel type ${payload.tripType || "Friends"}, budget ${payload.budget || 1500}, travelers ${payload.travelers || 1}, interests ${payload.interests?.join(",") || "culture"}, accommodation ${payload.accommodation || "Hotel"}. Return only valid JSON with this structure: {"title":"...","summary":"...","days":[{"day":1,"title":"...","plan":["...","...","..."],"highlights":["..."],"estimatedCost":120}],"recommendations":{"attractions":["..."],"attractionAddresses":["..."],"restaurants":["..."],"restaurantAddresses":["..."],"transport":["..."],"transportDetails":["..."],"stay":["..."],"stayAddresses":["..."]},"budgetBreakdown":{"lodging":0,"food":0,"activities":0,"transport":0,"total":0},"packingList":["..."],"travelTips":["..."]}. Do not include markdown, explanation, or extra text.`;

  try {
    const rawText = provider === "groq" ? await callGroq(prompt) : await callGemini(prompt);
    if (!rawText) return buildFallbackPlan(payload);

    const parsed = parseAiResponse(rawText);
    if (parsed && parsed.title && parsed.days) {
      // Enrich parsed days with a human-friendly `description` if provider didn't include one
      const recs = parsed.recommendations || { restaurants: [], transport: [], stay: [] };
      const rLen = Math.max(1, (recs.restaurants || []).length);
      const tLen = Math.max(1, (recs.transport || []).length);
      const sLen = Math.max(1, (recs.stay || []).length);
      parsed.days = parsed.days.map((d, i) => {
        const restaurant = recs.restaurants?.[(i * 2) % rLen] || recs.restaurants?.[i % rLen] || '';
        const transport = recs.transport?.[(i * 3) % tLen] || recs.transport?.[i % tLen] || '';
        const stay = recs.stay?.[(i * 5) % sLen] || recs.stay?.[i % sLen] || '';
        if (!d.description) {
          const highlights = (d.highlights || []).slice(0, 2).join(', ');
          const tip = d.localTips?.[0] || '';
          d.description = `${d.title || 'Day'} — Highlights: ${highlights || 'local attractions'}. Dine at ${restaurant || 'local restaurants'}. Transport option: ${transport || 'public transit'}. Recommended stay: ${stay || 'near the center'}. ${tip}`;
        }
        return d;
      });
      // Ensure recommendations exist (fallback to generated details)
      const fallbackRecs = buildFallbackPlan(payload).recommendations;
      parsed.recommendations = parsed.recommendations || {};
      parsed.recommendations.attractions = parsed.recommendations.attractions && parsed.recommendations.attractions.length ? parsed.recommendations.attractions : (fallbackRecs.attractions || []);
      parsed.recommendations.attractionAddresses = parsed.recommendations.attractionAddresses && parsed.recommendations.attractionAddresses.length ? parsed.recommendations.attractionAddresses : (fallbackRecs.attractionAddresses || []);
      parsed.recommendations.restaurants = parsed.recommendations.restaurants && parsed.recommendations.restaurants.length ? parsed.recommendations.restaurants : (fallbackRecs.restaurants || []);
      parsed.recommendations.restaurantAddresses = parsed.recommendations.restaurantAddresses && parsed.recommendations.restaurantAddresses.length ? parsed.recommendations.restaurantAddresses : (fallbackRecs.restaurantAddresses || []);
      parsed.recommendations.transport = parsed.recommendations.transport && parsed.recommendations.transport.length ? parsed.recommendations.transport : (fallbackRecs.transport || []);
      parsed.recommendations.transportDetails = parsed.recommendations.transportDetails && parsed.recommendations.transportDetails.length ? parsed.recommendations.transportDetails : (fallbackRecs.transportDetails || []);
      parsed.recommendations.stay = parsed.recommendations.stay && parsed.recommendations.stay.length ? parsed.recommendations.stay : (fallbackRecs.stay || []);
      parsed.recommendations.stayAddresses = parsed.recommendations.stayAddresses && parsed.recommendations.stayAddresses.length ? parsed.recommendations.stayAddresses : (fallbackRecs.stayAddresses || []);

      const aAddrLen = Math.max(1, (parsed.recommendations.attractionAddresses || []).length);
      const rAddrLen = Math.max(1, (parsed.recommendations.restaurantAddresses || []).length);
      const tDetailLen = Math.max(1, (parsed.recommendations.transportDetails || []).length);
      const sAddrLen = Math.max(1, (parsed.recommendations.stayAddresses || []).length);
      parsed.days = parsed.days.map((d, i) => {
        d.dailyAddresses = d.dailyAddresses || {
          morning: parsed.recommendations.attractionAddresses?.[(i * 2) % aAddrLen] || '',
          afternoon: parsed.recommendations.attractionAddresses?.[(i * 3 + 1) % aAddrLen] || '',
          evening: parsed.recommendations.restaurantAddresses?.[(i * 2 + 1) % rAddrLen] || '',
          transport: parsed.recommendations.transportDetails?.[(i * 5) % tDetailLen] || '',
          stay: parsed.recommendations.stayAddresses?.[(i * 7) % sAddrLen] || '',
        };
        return d;
      });

      return parsed;
    }
  } catch (error) {
    console.warn("AI provider failed, falling back:", error.message);
  }

  return buildFallbackPlan(payload);
}

async function getWeatherForecast(city) {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || !city) return null;

  try {
    const response = await axios.get("https://api.openweathermap.org/data/2.5/forecast", {
      params: {
        q: city,
        appid: apiKey,
        units: "metric",
      },
      timeout: 30000,
    });

    const forecast = response.data.list.slice(0, 5).map((item) => ({
      time: item.dt_txt,
      temp: Math.round(item.main.temp),
      description: item.weather?.[0]?.description || "Forecast available",
    }));

    return {
      city: response.data.city?.name || city,
      forecast,
    };
  } catch (error) {
    console.warn("Weather lookup failed:", error.message);
    return null;
  }
}

async function createTripPlan(payload) {
  const [plan, weather] = await Promise.all([generateAiPlan(payload), getWeatherForecast(payload.destination)]);
  return { plan, weather };
}

module.exports = {
  createTripPlan,
  buildFallbackPlan,
  getWeatherForecast,
};
