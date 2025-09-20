const express = require('express');
// const TrafficLight = require('../models/TrafficLight');

const router = express.Router();

// Mock traffic lights data
const mockTrafficLights = [
  {
    id: 'tl_001',
    location: { latitude: 40.7128, longitude: -74.0060 },
    intersectionName: 'Broadway & 42nd St',
    timing: { redDuration: 45, yellowDuration: 5, greenDuration: 35 },
    cycle: { startTime: new Date(), totalCycleTime: 85 }
  },
  {
    id: 'tl_002',
    location: { latitude: 40.7589, longitude: -73.9851 },
    intersectionName: 'Times Square',
    timing: { redDuration: 50, yellowDuration: 5, greenDuration: 40 },
    cycle: { startTime: new Date(), totalCycleTime: 95 }
  },
  {
    id: 'tl_003',
    location: { latitude: 40.7505, longitude: -73.9934 },
    intersectionName: 'Herald Square',
    timing: { redDuration: 35, yellowDuration: 5, greenDuration: 30 },
    cycle: { startTime: new Date(), totalCycleTime: 70 }
  },
  {
    id: 'tl_004',
    location: { latitude: 40.7614, longitude: -73.9776 },
    intersectionName: 'Central Park South',
    timing: { redDuration: 40, yellowDuration: 5, greenDuration: 35 },
    cycle: { startTime: new Date(), totalCycleTime: 80 }
  },
  {
    id: 'tl_005',
    location: { latitude: 40.7282, longitude: -73.9942 },
    intersectionName: 'Union Square',
    timing: { redDuration: 30, yellowDuration: 5, greenDuration: 25 },
    cycle: { startTime: new Date(), totalCycleTime: 60 }
  }
];

// Get all traffic lights
router.get('/lights', async (req, res) => {
  try {
    const lights = mockTrafficLights;
    
    // Calculate current state based on timing
    const updatedLights = lights.map(light => {
      const now = new Date();
      const timeSinceStart = (now - light.cycle.startTime) / 1000; // seconds
      const cyclePosition = timeSinceStart % light.cycle.totalCycleTime;
      
      let currentState = 'red';
      if (cyclePosition < light.timing.greenDuration) {
        currentState = 'green';
      } else if (cyclePosition < light.timing.greenDuration + light.timing.yellowDuration) {
        currentState = 'yellow';
      }
      
      return {
        ...light,
        currentState,
        timeToNextState: light.cycle.totalCycleTime - cyclePosition
      };
    });
    
    res.json(updatedLights);
  } catch (error) {
    console.error('Error fetching traffic lights:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get traffic light by ID
router.get('/lights/:id', async (req, res) => {
  try {
    const light = mockTrafficLights.find(l => l.id === req.params.id);
    if (!light) {
      return res.status(404).json({ message: 'Traffic light not found' });
    }
    
    // Calculate current state
    const now = new Date();
    const timeSinceStart = (now - light.cycle.startTime) / 1000;
    const cyclePosition = timeSinceStart % light.cycle.totalCycleTime;
    
    let currentState = 'red';
    let timeToNextState = 0;
    
    if (cyclePosition < light.timing.greenDuration) {
      currentState = 'green';
      timeToNextState = light.timing.greenDuration - cyclePosition;
    } else if (cyclePosition < light.timing.greenDuration + light.timing.yellowDuration) {
      currentState = 'yellow';
      timeToNextState = (light.timing.greenDuration + light.timing.yellowDuration) - cyclePosition;
    } else {
      currentState = 'red';
      timeToNextState = light.cycle.totalCycleTime - cyclePosition;
    }
    
    res.json({
      ...light,
      currentState,
      timeToNextState: Math.ceil(timeToNextState)
    });
  } catch (error) {
    console.error('Error fetching traffic light:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Green corridor calculation
router.post('/green-corridor', async (req, res) => {
  try {
    const { route, averageSpeed } = req.body; // route is array of {lat, lng, distance}
    
    const corridor = [];
    let currentTime = 0;
    
    for (let i = 0; i < route.length; i++) {
      const point = route[i];
      const travelTime = point.distance / (averageSpeed / 3.6); // Convert km/h to m/s
      currentTime += travelTime;
      
      // Find nearest traffic light
      const lights = mockTrafficLights;
      const nearestLight = lights.reduce((nearest, light) => {
        const distance = Math.sqrt(
          Math.pow(light.location.latitude - point.lat, 2) +
          Math.pow(light.location.longitude - point.lng, 2)
        );
        return distance < nearest.distance ? { light, distance } : nearest;
      }, { light: null, distance: Infinity });
      
      if (nearestLight.light && nearestLight.distance < 0.001) { // ~100m threshold
        const light = nearestLight.light;
        const cyclePosition = currentTime % light.cycle.totalCycleTime;
        
        let state = 'red';
        if (cyclePosition < light.timing.greenDuration) {
          state = 'green';
        } else if (cyclePosition < light.timing.greenDuration + light.timing.yellowDuration) {
          state = 'yellow';
        }
        
        corridor.push({
          lightId: light.id,
          location: light.location,
          estimatedArrivalTime: currentTime,
          predictedState: state,
          suggestion: state === 'green' ? 'maintain_speed' : 'adjust_speed'
        });
      }
    }
    
    res.json({ corridor, totalTime: currentTime });
  } catch (error) {
    console.error('Error calculating green corridor:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;