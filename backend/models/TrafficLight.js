const mongoose = require('mongoose');

const trafficLightSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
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
  intersectionName: {
    type: String,
    required: true
  },
  currentState: {
    type: String,
    enum: ['red', 'yellow', 'green'],
    default: 'red'
  },
  timing: {
    redDuration: {
      type: Number,
      default: 30
    },
    yellowDuration: {
      type: Number,
      default: 5
    },
    greenDuration: {
      type: Number,
      default: 25
    }
  },
  cycle: {
    startTime: {
      type: Date,
      default: Date.now
    },
    totalCycleTime: {
      type: Number,
      default: 60
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TrafficLight', trafficLightSchema);