const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  preferences: {
    voiceAlerts: {
      type: Boolean,
      default: true
    },
    routePreference: {
      type: String,
      enum: ['fastest', 'cleanest', 'balanced'],
      default: 'balanced'
    }
  },
  stats: {
    timeSaved: {
      type: Number,
      default: 0
    },
    fuelSaved: {
      type: Number,
      default: 0
    },
    pollutionAvoided: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);