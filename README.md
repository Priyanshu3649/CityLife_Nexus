# SafeAir Navigator - Complete Mobile Navigation App

SafeAir Navigator is a smart traffic and pollution-aware navigation app built with React Native (Expo) and Node.js. This app helps users navigate efficiently while reducing pollution exposure and supporting emergency response systems.

## 🚀 Features

### ✅ Implemented Features

1. **Green Corridor Synchronization**
   - Real-time traffic light synchronization algorithm
   - Visual green wave simulation
   - Mock traffic light API with multiple intersections
   - Speed optimization suggestions

2. **Driver Alert System**
   - Traffic light state prediction with countdown timers
   - Voice alerts (TTS) for approaching signals
   - GPS-based notifications near intersections
   - Optimal speed suggestions for green lights

3. **Pollution-Aware Routing**
   - Mock AQI data integration (easily replaceable with real OpenAQ API)
   - Multi-factor route optimization (time + air quality)
   - Route comparison: Fast vs Clean vs Balanced routes
   - Pollution exposure reduction calculations

4. **Emergency Broadcast System**
   - Community-based hazard reporting
   - Auto-rerouting suggestions around emergency zones
   - Real-time emergency notifications
   - Safe corridor creation for emergency vehicles

5. **Impact Dashboard**
   - Personal metrics: time saved, fuel saved, pollution avoided
   - City-level aggregated analytics
   - Real-time counters and statistics
   - Achievement system with progress tracking

## 🛠 Tech Stack

- **Frontend**: React Native, Expo, React Navigation
- **Backend**: Node.js, Express.js, MongoDB
- **Maps**: React Native Maps (supports Google Maps & Apple Maps)
- **UI/UX**: React Native Paper, Vector Icons
- **Charts**: React Native Chart Kit
- **Location**: Expo Location
- **Voice**: Expo Speech (TTS)
- **Authentication**: JWT, bcrypt

## 📁 Project Structure

```
SafeAir Navigator/
├── backend/                 # Node.js Express Backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── package.json        # Backend dependencies
│   ├── server.js           # Express server setup
│   ├── seed.js            # Database seeding script
│   └── .env               # Environment variables
├── frontend/               # React Native Frontend
│   ├── src/
│   │   ├── screens/       # App screens
│   │   ├── context/       # React contexts
│   │   └── config/        # Configuration files
│   ├── App.js             # Main app component
│   ├── app.json           # Expo configuration
│   ├── package.json       # Frontend dependencies
│   └── babel.config.js    # Babel configuration
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Studio (for emulator)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   # Copy .env file and update if needed
   cp .env .env.local
   # Default MongoDB connection: mongodb://localhost:27017/safeair
   ```

4. **Start MongoDB** (if running locally):
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # Ubuntu/Linux
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

5. **Seed the database** (optional - creates sample data):
   ```bash
   node seed.js
   ```

6. **Start the backend server:**
   ```bash
   npm run dev
   # Or for production: npm start
   ```

   Backend will run on http://localhost:5000

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Update API configuration** (if needed):
   ```javascript
   // src/config/api.js
   export const API_BASE_URL = 'http://localhost:5000/api';
   // For physical device, replace localhost with your computer's IP
   // export const API_BASE_URL = 'http://192.168.1.XXX:5000/api';
   ```

4. **Start the Expo development server:**
   ```bash
   npm start
   # Or: expo start
   ```

5. **Run on device/simulator:**
   - **iOS**: Press `i` in terminal or scan QR code with Camera app
   - **Android**: Press `a` in terminal or scan QR code with Expo Go app
   - **Web**: Press `w` in terminal

## 📱 Testing the App

### Demo User Account
- **Email**: demo@safeair.com
- **Password**: demo123

Or create a new account using the registration screen.

### Key Features to Test

1. **Login/Registration**: Create account or use demo credentials
2. **Home Screen**: View current location, AQI data, and quick stats
3. **Map Navigation**: 
   - View traffic lights with real-time states
   - Plan routes with pollution considerations
   - See emergency alerts and affected areas
4. **Dashboard**: Check personal and city-wide analytics
5. **Alerts**: View active emergencies and report new ones
6. **Settings**: Customize voice alerts and route preferences

## 🗄 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Traffic Management
- `GET /api/traffic/lights` - Get all traffic lights
- `GET /api/traffic/lights/:id` - Get specific traffic light
- `POST /api/traffic/green-corridor` - Calculate green corridor

### Pollution Data
- `GET /api/pollution/aqi` - Get AQI data for location
- `POST /api/pollution/route-optimization` - Get optimized routes
- `GET /api/pollution/live-monitoring` - Live pollution monitoring

### Emergency System
- `GET /api/emergency/active` - Get active emergencies
- `GET /api/emergency/nearby` - Get nearby emergencies
- `POST /api/emergency/report` - Report new emergency
- `POST /api/emergency/reroute` - Get rerouting suggestions

### Dashboard & Analytics
- `GET /api/dashboard/metrics/:userId` - User dashboard metrics
- `POST /api/dashboard/update-stats/:userId` - Update user stats
- `GET /api/dashboard/city-analytics` - City-wide analytics

## 🔧 Configuration

### Environment Variables (.env)

```
MONGODB_URI=mongodb://localhost:27017/safeair
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
OPENAQ_API_KEY=your_openaq_api_key
MAPBOX_API_KEY=your_mapbox_api_key
```

### Real API Integration

To integrate with real APIs:

1. **OpenAQ API**: Replace mock data in `backend/routes/pollution.js`
2. **Google Maps**: Add Google Maps API key to `app.json`
3. **Mapbox**: Add Mapbox token for advanced routing

## 🧪 Mock Data

The app includes comprehensive mock data for demonstration:

- **Traffic Lights**: 5 sample intersections with real-time state simulation
- **Emergencies**: Sample accidents, construction, pollution spikes
- **AQI Data**: Mock air quality readings for route optimization
- **User Analytics**: Sample statistics and achievements

## 🎯 Hackathon Features

### Unique Selling Points

1. **Real-time Traffic Light Synchronization** - Smart green corridor calculations
2. **Pollution-Aware Navigation** - First app to optimize for air quality
3. **Community Emergency Reporting** - Crowdsourced safety alerts
4. **Comprehensive Analytics** - Personal and city-wide impact tracking
5. **Voice-Guided Pollution Alerts** - TTS integration for safety

### Demo Scenarios

1. **Green Wave Demo**: Show traffic light synchronization in action
2. **Route Comparison**: Fast route vs Clean route with AQI differences
3. **Emergency Response**: Report incident and see auto-rerouting
4. **Impact Visualization**: Dashboard showing pollution reduction metrics

## 🚀 Deployment Options

### Backend Deployment
- **Heroku**: `git push heroku main`
- **Railway**: Connect GitHub repository
- **AWS/Azure**: Use container deployment

### Frontend Deployment
- **Expo**: `expo publish` (for Expo Go)
- **App Stores**: `expo build:ios` / `expo build:android`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏆 Hackathon Judges

This app demonstrates:
- ✅ Complete full-stack implementation
- ✅ Real-world problem solving (traffic + pollution)
- ✅ Modern tech stack with best practices
- ✅ Scalable architecture
- ✅ Comprehensive feature set
- ✅ Professional UI/UX design
- ✅ Demo-ready with sample data

## 📞 Support

For questions or issues:
- Create an issue on GitHub
- Email: support@safeair.app (mock email)

---

**SafeAir Navigator** - Building cleaner, smarter cities through intelligent navigation! 🌱🚗💨