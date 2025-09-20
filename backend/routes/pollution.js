const express = require('express');
const axios = require('axios');

const router = express.Router();

// Mock AQI data for demonstration
const mockAQIData = [
  { lat: 40.7128, lng: -74.0060, aqi: 65, pollutant: 'PM2.5' },
  { lat: 40.7589, lng: -73.9851, aqi: 85, pollutant: 'NO2' },
  { lat: 40.7505, lng: -73.9934, aqi: 45, pollutant: 'O3' },
  { lat: 40.7614, lng: -73.9776, aqi: 120, pollutant: 'PM10' },
];

// Get AQI data for a specific area
router.get('/aqi', async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;
    
    // In a real app, you'd call OpenAQ API here
    // For demo, return mock data filtered by location
    const filteredData = mockAQIData.filter(point => {
      const distance = Math.sqrt(
        Math.pow((point.lat - parseFloat(lat)) * 111000, 2) +
        Math.pow((point.lng - parseFloat(lng)) * 111000, 2)
      );
      return distance <= radius;
    });
    
    res.json({
      data: filteredData,
      averageAQI: filteredData.reduce((sum, point) => sum + point.aqi, 0) / filteredData.length || 0
    });
  } catch (error) {
    console.error('Error fetching AQI data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Route optimization considering pollution
router.post('/route-optimization', async (req, res) => {
  try {
    const { start, end, routeOptions } = req.body;
    
    // Mock route data with pollution considerations
    const routes = [
      {
        id: 'fast_route',
        name: 'Fastest Route',
        duration: 1200, // seconds
        distance: 15000, // meters
        averageAQI: 85,
        pollutionExposure: 'high',
        coordinates: [
          [start.lng, start.lat],
          [-73.9851, 40.7589],
          [-73.9776, 40.7614],
          [end.lng, end.lat]
        ]
      },
      {
        id: 'clean_route',
        name: 'Clean Air Route',
        duration: 1500, // seconds
        distance: 18000, // meters
        averageAQI: 45,
        pollutionExposure: 'low',
        coordinates: [
          [start.lng, start.lat],
          [-73.9934, 40.7505],
          [-74.0060, 40.7128],
          [end.lng, end.lat]
        ]
      },
      {
        id: 'balanced_route',
        name: 'Balanced Route',
        duration: 1350, // seconds
        distance: 16500, // meters
        averageAQI: 65,
        pollutionExposure: 'medium',
        coordinates: [
          [start.lng, start.lat],
          [-73.9900, 40.7500],
          [-73.9800, 40.7600],
          [end.lng, end.lat]
        ]
      }
    ];
    
    // Calculate pollution reduction
    const baselinePollution = routes[0].averageAQI;
    const enhancedRoutes = routes.map(route => ({
      ...route,
      pollutionReduction: Math.max(0, baselinePollution - route.averageAQI),
      healthScore: Math.max(0, 100 - route.averageAQI),
      recommendation: route.averageAQI < 50 ? 'recommended' : route.averageAQI < 100 ? 'acceptable' : 'avoid'
    }));
    
    res.json({
      routes: enhancedRoutes,
      recommendation: enhancedRoutes.find(r => r.recommendation === 'recommended') || enhancedRoutes[2]
    });
  } catch (error) {
    console.error('Error optimizing routes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Live AQI monitoring
router.get('/live-monitoring', async (req, res) => {
  try {
    const { bounds } = req.query; // Should contain north, south, east, west
    
    // Generate live mock data
    const liveData = mockAQIData.map(point => ({
      ...point,
      aqi: point.aqi + Math.floor(Math.random() * 20) - 10, // Add some variation
      timestamp: new Date().toISOString(),
      trend: Math.random() > 0.5 ? 'improving' : 'worsening'
    }));
    
    res.json({
      data: liveData,
      lastUpdated: new Date().toISOString(),
      alertLevel: liveData.some(p => p.aqi > 100) ? 'high' : liveData.some(p => p.aqi > 50) ? 'medium' : 'low'
    });
  } catch (error) {
    console.error('Error fetching live AQI data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;