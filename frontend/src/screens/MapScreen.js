import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Dimensions,
  Text,
} from 'react-native';
import MapView, { Marker, Polyline, Circle } from 'react-native-maps';
import { FAB, Portal, Dialog, Button, TextInput, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useLocation } from '../context/LocationContext';
import { API_BASE_URL } from '../config/api';

const { width, height } = Dimensions.get('window');

const MapScreen = () => {
  const { location, startLocationTracking, checkTrafficLightProximity } = useLocation();
  const [trafficLights, setTrafficLights] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [routeDialogVisible, setRouteDialogVisible] = useState(false);
  const [destination, setDestination] = useState('');
  const [greenCorridor, setGreenCorridor] = useState([]);
  const mapRef = useRef(null);

  useEffect(() => {
    loadMapData();
    startLocationTracking();
    
    // Update traffic lights every 10 seconds
    const interval = setInterval(loadTrafficLights, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location && trafficLights.length > 0) {
      checkTrafficLightProximity(trafficLights);
    }
  }, [location, trafficLights]);

  const loadMapData = async () => {
    await Promise.all([
      loadTrafficLights(),
      loadEmergencies(),
    ]);
  };

  const loadTrafficLights = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/traffic/lights`);
      const lights = await response.json();
      setTrafficLights(lights);
    } catch (error) {
      console.error('Error loading traffic lights:', error);
    }
  };

  const loadEmergencies = async () => {
    try {
      if (!location) return;
      
      const response = await fetch(
        `${API_BASE_URL}/emergency/nearby?lat=${location.coords.latitude}&lng=${location.coords.longitude}&radius=10000`
      );
      const emergencyData = await emergencies.json();
      setEmergencies(emergencyData);
    } catch (error) {
      console.error('Error loading emergencies:', error);
    }
  };

  const calculateRoute = async () => {
    if (!destination.trim()) {
      Alert.alert('Error', 'Please enter a destination');
      return;
    }

    try {
      // Mock destination coordinates (in real app, use geocoding)
      const mockDestination = {
        latitude: location.coords.latitude + 0.01,
        longitude: location.coords.longitude + 0.01,
      };

      const response = await fetch(`${API_BASE_URL}/pollution/route-optimization`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start: {
            lat: location.coords.latitude,
            lng: location.coords.longitude,
          },
          end: {
            lat: mockDestination.latitude,
            lng: mockDestination.longitude,
          },
        }),
      });

      const routeData = await response.json();
      setRoutes(routeData.routes);
      setRouteDialogVisible(false);

      // Calculate green corridor for the recommended route
      await calculateGreenCorridor(routeData.recommendation);
    } catch (error) {
      console.error('Error calculating route:', error);
      Alert.alert('Error', 'Failed to calculate route');
    }
  };

  const calculateGreenCorridor = async (route) => {
    try {
      const response = await fetch(`${API_BASE_URL}/traffic/green-corridor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          route: route.coordinates.map(([lng, lat], index) => ({
            lat,
            lng,
            distance: index * 100, // Mock distance
          })),
          averageSpeed: 50, // km/h
        }),
      });

      const corridorData = await response.json();
      setGreenCorridor(corridorData.corridor);
    } catch (error) {
      console.error('Error calculating green corridor:', error);
    }
  };

  const selectRoute = (route) => {
    setSelectedRoute(route);
    calculateGreenCorridor(route);
  };

  const getTrafficLightColor = (state) => {
    switch (state) {
      case 'green': return '#4CAF50';
      case 'yellow': return '#FF9800';
      case 'red': return '#F44336';
      default: return '#757575';
    }
  };

  const getEmergencyColor = (type) => {
    switch (type) {
      case 'accident': return '#F44336';
      case 'construction': return '#FF9800';
      case 'pollution_spike': return '#9C27B0';
      case 'emergency_vehicle': return '#2196F3';
      default: return '#757575';
    }
  };

  if (!location) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        {/* Traffic Lights */}
        {trafficLights.map((light) => (
          <Marker
            key={light.id}
            coordinate={{
              latitude: light.location.latitude,
              longitude: light.location.longitude,
            }}
            title={light.intersectionName}
            description={`${light.currentState} - ${Math.ceil(light.timeToNextState)}s`}
          >
            <View style={[
              styles.trafficLightMarker,
              { backgroundColor: getTrafficLightColor(light.currentState) }
            ]}>
              <Ionicons name="radio-button-on" size={20} color="white" />
            </View>
          </Marker>
        ))}

        {/* Emergency Markers */}
        {emergencies.map((emergency) => (
          <View key={emergency.id}>
            <Marker
              coordinate={{
                latitude: emergency.location.latitude,
                longitude: emergency.location.longitude,
              }}
              title={emergency.type.replace('_', ' ').toUpperCase()}
              description={emergency.description}
            >
              <View style={[
                styles.emergencyMarker,
                { backgroundColor: getEmergencyColor(emergency.type) }
              ]}>
                <Ionicons name="warning" size={20} color="white" />
              </View>
            </Marker>
            
            {/* Emergency Radius */}
            <Circle
              center={{
                latitude: emergency.location.latitude,
                longitude: emergency.location.longitude,
              }}
              radius={emergency.affectedRadius}
              fillColor={`${getEmergencyColor(emergency.type)}20`}
              strokeColor={getEmergencyColor(emergency.type)}
              strokeWidth={2}
            />
          </View>
        ))}

        {/* Route Polylines */}
        {routes.map((route, index) => (
          <Polyline
            key={route.id}
            coordinates={route.coordinates.map(([lng, lat]) => ({ latitude: lat, longitude: lng }))}
            strokeColor={selectedRoute?.id === route.id ? '#2196F3' : '#66BB6A'}
            strokeWidth={selectedRoute?.id === route.id ? 5 : 3}
            strokeOpacity={selectedRoute?.id === route.id ? 1 : 0.7}
          />
        ))}

        {/* Green Corridor Visualization */}
        {greenCorridor.map((point, index) => (
          <Marker
            key={`corridor-${index}`}
            coordinate={{
              latitude: point.location.latitude,
              longitude: point.location.longitude,
            }}
            title={`Light ${index + 1}`}
            description={`Predicted: ${point.predictedState}`}
          >
            <View style={[
              styles.corridorMarker,
              { backgroundColor: getTrafficLightColor(point.predictedState) }
            ]}>
              <Text style={styles.corridorText}>{index + 1}</Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Route Information */}
      {routes.length > 0 && (
        <View style={styles.routeInfo}>
          <Text style={styles.routeTitle}>Available Routes</Text>
          {routes.slice(0, 2).map((route) => (
            <Chip
              key={route.id}
              style={[
                styles.routeChip,
                selectedRoute?.id === route.id && styles.selectedRouteChip
              ]}
              textStyle={[
                styles.routeChipText,
                selectedRoute?.id === route.id && styles.selectedRouteChipText
              ]}
              onPress={() => selectRoute(route)}
            >
              {route.name} - AQI: {route.averageAQI}
            </Chip>
          ))}
        </View>
      )}

      {/* Floating Action Button */}
      <Portal>
        <FAB
          style={styles.fab}
          icon="directions"
          onPress={() => setRouteDialogVisible(true)}
        />
      </Portal>

      {/* Route Dialog */}
      <Portal>
        <Dialog visible={routeDialogVisible} onDismiss={() => setRouteDialogVisible(false)}>
          <Dialog.Title>Plan Route</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Destination"
              value={destination}
              onChangeText={setDestination}
              mode="outlined"
              placeholder="Enter destination address"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setRouteDialogVisible(false)}>Cancel</Button>
            <Button onPress={calculateRoute}>Calculate Route</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    width,
    height,
  },
  trafficLightMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  emergencyMarker: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  corridorMarker: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'white',
  },
  corridorText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  routeInfo: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    elevation: 4,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  routeChip: {
    marginBottom: 8,
    backgroundColor: '#f5f5f5',
  },
  selectedRouteChip: {
    backgroundColor: '#2196F3',
  },
  routeChipText: {
    color: '#333',
  },
  selectedRouteChipText: {
    color: 'white',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 100,
    backgroundColor: '#2196F3',
  },
});

export default MapScreen;