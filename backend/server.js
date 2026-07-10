const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors({ origin: true, credentials: true }));

const User = require("./models/User");
const Trip = require("./models/Trip");
const { createTripPlan } = require("./services/travelService");

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "travel-planner-secret";
const mongoUri = process.env.MONGO_URI;

let users = [];
let trips = [];

function currentUserStore() {
  return mongoUri && mongoose.connection.readyState === 1 ? "mongo" : "memory";
}

async function findUserByEmail(email) {
  if (currentUserStore() === "mongo") {
    return User.findOne({ email });
  }
  return users.find((user) => user.email === email);
}

async function createUser(data) {
  if (currentUserStore() === "mongo") {
    const user = new User(data);
    await user.save();
    return user;
  }
  const newUser = { id: `${Date.now()}`, ...data };
  users.push(newUser);
  return newUser;
}

async function createTripRecord(data) {
  if (currentUserStore() === "mongo") {
    const trip = new Trip(data);
    await trip.save();
    return trip;
  }
  const newTrip = { id: `${Date.now()}`, ...data };
  trips.push(newTrip);
  return newTrip;
}

async function getTripsForUser(userId) {
  if (currentUserStore() === "mongo") {
    return Trip.find({ userId }).sort({ createdAt: -1 });
  }
  return trips.filter((trip) => trip.userId === userId);
}

async function updateTripRecord(tripId, update) {
  if (currentUserStore() === "mongo") {
    return Trip.findByIdAndUpdate(tripId, update, { new: true });
  }
  const index = trips.findIndex((trip) => trip.id === tripId);
  if (index === -1) return null;
  trips[index] = { ...trips[index], ...update };
  return trips[index];
}

async function deleteTripRecord(tripId) {
  if (currentUserStore() === "mongo") {
    return Trip.findByIdAndDelete(tripId);
  }
  const index = trips.findIndex((trip) => trip.id === tripId);
  if (index === -1) return null;
  trips.splice(index, 1);
  return true;
}

function createToken(user) {
  return jwt.sign({ id: user.id || user._id, email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "AI Travel Planner API is running.",
    endpoints: ["/health", "/api/auth/register", "/api/auth/login", "/api/trips/generate"],
  });
});

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please provide your name, email, and password" });
  }

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ message: "A user with this email already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, password: hashedPassword });

  res.status(201).json({
    token: createToken(user),
    user: { id: user.id || user._id, name: user.name, email: user.email },
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please provide your email and password" });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ message: "Incorrect password" });
  }

  res.json({
    token: createToken(user),
    user: { id: user.id || user._id, name: user.name, email: user.email },
  });
});

app.get("/api/auth/me", authenticate, async (req, res) => {
  const user = await findUserByEmail(req.user.email);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json({ user: { id: user.id || user._id, name: user.name, email: user.email } });
});

app.post("/api/trips/generate", authenticate, async (req, res) => {
  try {
    const result = await createTripPlan(req.body);
    res.json({ plan: result.plan, weather: result.weather });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/api/trips", authenticate, async (req, res) => {
  const tripPayload = {
    ...req.body,
    userId: req.user.id,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
  };

  const trip = await createTripRecord(tripPayload);
  res.status(201).json(trip);
});

app.get("/api/trips", authenticate, async (req, res) => {
  const tripsForUser = await getTripsForUser(req.user.id);
  res.json(tripsForUser);
});

app.put("/api/trips/:id", authenticate, async (req, res) => {
  const updated = await updateTripRecord(req.params.id, {
    ...req.body,
    userId: req.user.id,
  });
  if (!updated) {
    return res.status(404).json({ message: "Trip not found" });
  }
  res.json(updated);
});

app.delete("/api/trips/:id", authenticate, async (req, res) => {
  const deleted = await deleteTripRecord(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Trip not found" });
  }
  res.json({ message: "Trip deleted" });
});

if (mongoUri) {
  mongoose.connect(mongoUri)
    .then(() => console.log("MongoDB Connected"))
    .catch((error) => console.log("MongoDB connection failed, using memory storage:", error.message));
} else {
  console.log("MONGO_URI not set, using in-memory storage");
}

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));