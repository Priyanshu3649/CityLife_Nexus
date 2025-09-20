const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['accident', 'roadblock', 'construction', 'pollution_spike', 'emergency_vehicle'],
    required: true
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  description: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  affectedRadius: {
    type: Number,
    default: 500 // meters
  },
  status: {
    type: String,
    enum: ['active', 'resolved', 'verified'],
    default: 'active'
  },
  reportedBy: {
    type: String,
    default: 'system'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Emergency', emergencySchema);