const mongoose = require('mongoose');
const TrafficLight = require('./models/TrafficLight');
const Emergency = require('./models/Emergency');
require('dotenv').config();

// Sample traffic lights around New York City area
const trafficLights = [
  {
    id: 'tl_001',
    location: { latitude: 40.7128, longitude: -74.0060 },
    intersectionName: 'Broadway & 42nd St',
    timing: { redDuration: 45, yellowDuration: 5, greenDuration: 35 },
    cycle: { totalCycleTime: 85 }
  },
  {
    id: 'tl_002',
    location: { latitude: 40.7589, longitude: -73.9851 },
    intersectionName: 'Times Square',
    timing: { redDuration: 50, yellowDuration: 5, greenDuration: 40 },
    cycle: { totalCycleTime: 95 }
  },
  {
    id: 'tl_003',
    location: { latitude: 40.7505, longitude: -73.9934 },
    intersectionName: 'Herald Square',
    timing: { redDuration: 35, yellowDuration: 5, greenDuration: 30 },
    cycle: { totalCycleTime: 70 }
  },
  {
    id: 'tl_004',
    location: { latitude: 40.7614, longitude: -73.9776 },
    intersectionName: 'Central Park South',
    timing: { redDuration: 40, yellowDuration: 5, greenDuration: 35 },
    cycle: { totalCycleTime: 80 }
  },
  {
    id: 'tl_005',
    location: { latitude: 40.7282, longitude: -73.9942 },
    intersectionName: 'Union Square',
    timing: { redDuration: 30, yellowDuration: 5, greenDuration: 25 },
    cycle: { totalCycleTime: 60 }
  }
];

// Sample emergencies
const emergencies = [
  {
    id: 'emr_001',
    type: 'accident',
    location: { latitude: 40.7400, longitude: -73.9900 },
    description: 'Minor fender bender, one lane blocked',
    severity: 'medium',
    affectedRadius: 300
  },
  {
    id: 'emr_002',
    type: 'construction',
    location: { latitude: 40.7350, longitude: -74.0020 },
    description: 'Road construction, detour recommended',
    severity: 'low',
    affectedRadius: 500
  },
  {
    id: 'emr_003',
    type: 'pollution_spike',
    location: { latitude: 40.7200, longitude: -73.9800 },
    description: 'High PM2.5 levels detected in area',
    severity: 'high',
    affectedRadius: 1000
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/safeair');
    console.log('Connected to MongoDB');

    // Clear existing data
    await TrafficLight.deleteMany({});
    await Emergency.deleteMany({});
    console.log('Cleared existing data');

    // Insert traffic lights
    await TrafficLight.insertMany(trafficLights);
    console.log('Inserted traffic lights');

    // Insert emergencies
    await Emergency.insertMany(emergencies);
    console.log('Inserted emergencies');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;