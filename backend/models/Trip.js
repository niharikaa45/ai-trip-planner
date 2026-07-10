const mongoose = require('mongoose');
const tripSchema = new mongoose.Schema({
    userId: String,
    destination: String,
    startDate: Date,
    endDate: Date,
    budget: Number,
    tripType: String,
    interests: [String],
    aiPlan: Object,
    itineary: String,
}, { timestamps: true});

module.exports = mongoose.model('Trip', tripSchema);
