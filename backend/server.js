const express = require('express');
const cors = require('cors');
// const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock database - In-memory storage for demo
const mockDB = {
  users: [],
  trafficLights: [],
  emergencies: []
};

// For demo, skip MongoDB connection
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/safeair', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// });

// mongoose.connection.on('connected', () => {
//   console.log('Connected to MongoDB');
// });

// mongoose.connection.on('error', (err) => {
//   console.error('MongoDB connection error:', err);
// });

console.log('Using in-memory database for demo purposes');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/traffic', require('./routes/traffic'));
app.use('/api/pollution', require('./routes/pollution'));
app.use('/api/emergency', require('./routes/emergency'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'SafeAir Navigator Backend is running!', 
    status: 'active',
    database: 'in-memory (demo mode)',
    port: PORT
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log('Demo mode: Using in-memory database');
});

module.exports = app;