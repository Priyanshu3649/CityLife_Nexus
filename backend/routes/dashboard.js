const express = require('express');
const User = require('../models/User');
const TrafficLight = require('../models/TrafficLight');
const Emergency = require('../models/Emergency');

const router = express.Router();

// Get user dashboard metrics
router.get('/metrics/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Generate some additional metrics
    const totalUsers = await User.countDocuments();
    const activeEmergencies = await Emergency.countDocuments({ status: 'active' });
    const totalTrafficLights = await TrafficLight.countDocuments();
    
    // Mock real-time data
    const realTimeMetrics = {
      activeUsers: Math.floor(totalUsers * 0.3), // 30% are active
      trafficFlowOptimization: 85.6, // percentage
      pollutionReduction: 23.4, // percentage
      avgTravelTimeSaved: 12.8 // minutes per trip
    };
    
    res.json({
      personalMetrics: {
        timeSaved: user.stats.timeSaved,
        fuelSaved: user.stats.fuelSaved,
        pollutionAvoided: user.stats.pollutionAvoided,
        tripsOptimized: Math.floor(user.stats.timeSaved / 10), // Estimate trips
        co2Reduced: user.stats.pollutionAvoided * 2.3 // kg CO2
      },
      cityMetrics: {
        totalUsers,
        activeUsers: realTimeMetrics.activeUsers,
        activeEmergencies,
        totalTrafficLights,
        trafficFlowOptimization: realTimeMetrics.trafficFlowOptimization,
        citywidePollutionReduction: realTimeMetrics.pollutionReduction,
        avgTravelTimeSaved: realTimeMetrics.avgTravelTimeSaved
      },
      achievements: [
        {
          id: 'eco_warrior',
          title: 'Eco Warrior',
          description: 'Saved 50kg CO2 emissions',
          unlocked: user.stats.pollutionAvoided * 2.3 >= 50,
          progress: Math.min(100, (user.stats.pollutionAvoided * 2.3 / 50) * 100)
        },
        {
          id: 'time_saver',
          title: 'Time Saver',
          description: 'Saved 5 hours of travel time',
          unlocked: user.stats.timeSaved >= 300,
          progress: Math.min(100, (user.stats.timeSaved / 300) * 100)
        },
        {
          id: 'green_commuter',
          title: 'Green Commuter',
          description: 'Chose clean routes 20 times',
          unlocked: user.stats.pollutionAvoided >= 20,
          progress: Math.min(100, (user.stats.pollutionAvoided / 20) * 100)
        }
      ]
    });
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user stats
router.post('/update-stats/:userId', async (req, res) => {
  try {
    const { timeSaved, fuelSaved, pollutionAvoided } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        $inc: {
          'stats.timeSaved': timeSaved || 0,
          'stats.fuelSaved': fuelSaved || 0,
          'stats.pollutionAvoided': pollutionAvoided || 0
        }
      },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'Stats updated successfully', stats: user.stats });
  } catch (error) {
    console.error('Error updating user stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get city-wide analytics
router.get('/city-analytics', async (req, res) => {
  try {
    // Mock city-wide data
    const analytics = {
      overview: {
        totalTrips: 15420,
        totalTimeSaved: 8340, // minutes
        totalFuelSaved: 2150, // liters
        totalCO2Reduced: 5200, // kg
        averageAQIImprovement: 18.5
      },
      traffic: {
        greenCorridorEfficiency: 78.3,
        signalOptimization: 85.7,
        congestionReduction: 23.4,
        avgWaitTimeReduction: 35.2
      },
      pollution: {
        airQualityImprovement: 15.8,
        cleanRouteAdoption: 67.4,
        pollutionHotspotAvoidance: 82.1
      },
      emergency: {
        responseTimeImprovement: 28.5,
        emergencyDetectionAccuracy: 94.2,
        communityReporting: 156
      },
      trends: {
        last7Days: [
          { day: 'Mon', trips: 2200, timeSaved: 1180, pollution: 420 },
          { day: 'Tue', trips: 2350, timeSaved: 1250, pollution: 380 },
          { day: 'Wed', trips: 2180, timeSaved: 1100, pollution: 440 },
          { day: 'Thu', trips: 2420, timeSaved: 1320, pollution: 360 },
          { day: 'Fri', trips: 2580, timeSaved: 1420, pollution: 320 },
          { day: 'Sat', trips: 1890, timeSaved: 980, pollution: 290 },
          { day: 'Sun', trips: 1800, timeSaved: 890, pollution: 310 }
        ]
      }
    };
    
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching city analytics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;