// API Configuration
export const API_BASE_URL = 'http://192.168.1.53:3001/api';

// For development on device, replace localhost with your computer's IP
// Current IP: 192.168.1.53 (automatically set)

export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
  },
  TRAFFIC: {
    LIGHTS: '/traffic/lights',
    GREEN_CORRIDOR: '/traffic/green-corridor',
  },
  POLLUTION: {
    AQI: '/pollution/aqi',
    ROUTE_OPTIMIZATION: '/pollution/route-optimization',
    LIVE_MONITORING: '/pollution/live-monitoring',
  },
  EMERGENCY: {
    ACTIVE: '/emergency/active',
    NEARBY: '/emergency/nearby',
    REPORT: '/emergency/report',
    REROUTE: '/emergency/reroute',
  },
  DASHBOARD: {
    METRICS: '/dashboard/metrics',
    UPDATE_STATS: '/dashboard/update-stats',
    CITY_ANALYTICS: '/dashboard/city-analytics',
  },
};

// Default request headers
export const getAuthHeaders = async () => {
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  const token = await AsyncStorage.getItem('authToken');
  
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};