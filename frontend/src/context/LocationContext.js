import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      setErrorMsg('Error getting location');
      console.error('Location error:', error);
    }
  };

  const startLocationTracking = async () => {
    try {
      setTracking(true);
      
      // Watch position changes
      await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (newLocation) => {
          setLocation(newLocation);
          console.log('Location updated:', newLocation.coords);
        }
      );
    } catch (error) {
      console.error('Error starting location tracking:', error);
      setTracking(false);
    }
  };

  const stopLocationTracking = () => {
    setTracking(false);
    // In a real implementation, you'd stop the location watcher here
  };

  const getCurrentLocation = async () => {
    try {
      let currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);
      return currentLocation;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c * 1000; // Convert to meters
    return distance;
  };

  const speakAlert = (message) => {
    Speech.speak(message, {
      language: 'en-US',
      pitch: 1.0,
      rate: 0.9,
    });
  };

  const checkTrafficLightProximity = (trafficLights) => {
    if (!location || !trafficLights) return [];

    const nearbyLights = trafficLights.filter(light => {
      const distance = calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        light.location.latitude,
        light.location.longitude
      );
      
      return distance <= 200; // Within 200 meters
    });

    // Generate voice alerts for nearby lights
    nearbyLights.forEach(light => {
      const distance = Math.round(calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        light.location.latitude,
        light.location.longitude
      ));

      if (distance <= 100) {
        const timeToNext = Math.ceil(light.timeToNextState);
        const message = `Signal ${distance} meters ahead, ${light.currentState} for ${timeToNext} seconds`;
        speakAlert(message);
      }
    });

    return nearbyLights;
  };

  const value = {
    location,
    errorMsg,
    tracking,
    startLocationTracking,
    stopLocationTracking,
    getCurrentLocation,
    calculateDistance,
    speakAlert,
    checkTrafficLightProximity,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};