const express = require('express');
const Emergency = require('../models/Emergency');

const router = express.Router();

// Get all active emergencies
router.get('/active', async (req, res) => {
  try {
    const emergencies = await Emergency.find({ status: 'active' }).sort({ createdAt: -1 });
    res.json(emergencies);
  } catch (error) {
    console.error('Error fetching emergencies:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Report new emergency
router.post('/report', async (req, res) => {
  try {
    const { type, location, description, severity, reportedBy } = req.body;
    
    const emergency = new Emergency({
      id: `emr_${Date.now()}`,
      type,
      location,
      description,
      severity,
      reportedBy: reportedBy || 'anonymous'
    });
    
    await emergency.save();
    
    // In a real app, trigger push notifications here
    console.log(`Emergency reported: ${type} at ${location.latitude}, ${location.longitude}`);
    
    res.status(201).json({
      message: 'Emergency reported successfully',
      emergency
    });
  } catch (error) {
    console.error('Error reporting emergency:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get emergencies near location
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;
    
    const emergencies = await Emergency.find({ status: 'active' });
    
    // Filter by distance
    const nearbyEmergencies = emergencies.filter(emergency => {
      const distance = Math.sqrt(
        Math.pow((emergency.location.latitude - parseFloat(lat)) * 111000, 2) +
        Math.pow((emergency.location.longitude - parseFloat(lng)) * 111000, 2)
      );
      return distance <= radius;
    });
    
    res.json(nearbyEmergencies);
  } catch (error) {
    console.error('Error fetching nearby emergencies:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Auto-rerouting suggestions
router.post('/reroute', async (req, res) => {
  try {
    const { currentRoute, emergencies } = req.body;
    
    // Calculate affected segments
    const affectedSegments = [];
    
    emergencies.forEach(emergency => {
      currentRoute.forEach((point, index) => {
        const distance = Math.sqrt(
          Math.pow((emergency.location.latitude - point.lat) * 111000, 2) +
          Math.pow((emergency.location.longitude - point.lng) * 111000, 2)
        );
        
        if (distance <= emergency.affectedRadius) {
          affectedSegments.push({
            segmentIndex: index,
            emergencyId: emergency.id,
            emergencyType: emergency.type,
            severity: emergency.severity,
            alternativeRequired: true
          });
        }
      });
    });
    
    // Generate rerouting suggestions
    const suggestions = {
      hasAffectedSegments: affectedSegments.length > 0,
      affectedSegments,
      recommendedAction: affectedSegments.length > 0 ? 'reroute' : 'continue',
      alternativeRoutes: affectedSegments.length > 0 ? [
        {
          id: 'alt_1',
          name: 'Emergency Bypass Route',
          addedTime: 300, // 5 minutes
          addedDistance: 2000, // 2km
          reason: 'Avoiding emergency zone'
        }
      ] : []
    };
    
    res.json(suggestions);
  } catch (error) {
    console.error('Error calculating reroute:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update emergency status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const emergency = await Emergency.findOneAndUpdate(
      { id: req.params.id },
      { status },
      { new: true }
    );
    
    if (!emergency) {
      return res.status(404).json({ message: 'Emergency not found' });
    }
    
    res.json({ message: 'Emergency status updated', emergency });
  } catch (error) {
    console.error('Error updating emergency status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;