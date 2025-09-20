import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { API_BASE_URL } from '../config/api';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { location, getCurrentLocation } = useLocation();
  const [refreshing, setRefreshing] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(null);
  const [nearbyAlerts, setNearbyAlerts] = useState([]);
  const [aqiData, setAqiData] = useState(null);

  useEffect(() => {
    loadHomeData();
  }, [location]);

  const loadHomeData = async () => {
    if (!location) return;
    
    try {
      // Fetch nearby emergencies
      const emergencyResponse = await fetch(
        `${API_BASE_URL}/emergency/nearby?lat=${location.coords.latitude}&lng=${location.coords.longitude}`
      );
      const emergencies = await emergencyResponse.json();
      setNearbyAlerts(emergencies);

      // Fetch AQI data
      const aqiResponse = await fetch(
        `${API_BASE_URL}/pollution/aqi?lat=${location.coords.latitude}&lng=${location.coords.longitude}`
      );
      const aqi = await aqiResponse.json();
      setAqiData(aqi);

    } catch (error) {
      console.error('Error loading home data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getCurrentLocation();
    await loadHomeData();
    setRefreshing(false);
  };

  const getAQIColor = (aqi) => {
    if (aqi <= 50) return '#4CAF50'; // Good
    if (aqi <= 100) return '#FF9800'; // Moderate
    if (aqi <= 150) return '#F44336'; // Unhealthy for sensitive
    return '#9C27B0'; // Unhealthy
  };

  const getAQILabel = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    return 'Unhealthy';
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name}!</Text>
        <Text style={styles.subtitle}>Ready for a safer journey?</Text>
      </View>

      {/* Current Location Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={24} color="#2196F3" />
            <Title style={styles.cardTitle}>Current Location</Title>
          </View>
          {location ? (
            <View>
              <Text style={styles.locationText}>
                {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
              </Text>
              <Text style={styles.timestampText}>
                Updated: {new Date(location.timestamp).toLocaleTimeString()}
              </Text>
            </View>
          ) : (
            <Text style={styles.locationText}>Fetching location...</Text>
          )}
        </Card.Content>
      </Card>

      {/* Air Quality Card */}
      {aqiData && (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Ionicons name="leaf" size={24} color={getAQIColor(aqiData.averageAQI)} />
              <Title style={styles.cardTitle}>Air Quality</Title>
            </View>
            <View style={styles.aqiContainer}>
              <Text style={[styles.aqiValue, { color: getAQIColor(aqiData.averageAQI) }]}>
                {Math.round(aqiData.averageAQI)}
              </Text>
              <Chip 
                style={[styles.aqiChip, { backgroundColor: getAQIColor(aqiData.averageAQI) }]}
                textStyle={{ color: 'white' }}
              >
                {getAQILabel(aqiData.averageAQI)}
              </Chip>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Quick Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Quick Actions</Title>
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              icon="map"
              onPress={() => navigation.navigate('Map')}
              style={styles.actionButton}
            >
              Start Navigation
            </Button>
            <Button
              mode="outlined"
              icon="chart-line"
              onPress={() => navigation.navigate('Dashboard')}
              style={styles.actionButton}
            >
              View Stats
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Nearby Alerts */}
      {nearbyAlerts.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Ionicons name="warning" size={24} color="#FF9800" />
              <Title style={styles.cardTitle}>Nearby Alerts</Title>
            </View>
            {nearbyAlerts.slice(0, 3).map((alert, index) => (
              <View key={alert.id} style={styles.alertItem}>
                <View style={styles.alertHeader}>
                  <Text style={styles.alertType}>{alert.type.replace('_', ' ').toUpperCase()}</Text>
                  <Chip 
                    style={[styles.severityChip, { 
                      backgroundColor: alert.severity === 'high' ? '#F44336' : 
                                     alert.severity === 'medium' ? '#FF9800' : '#4CAF50' 
                    }]}
                    textStyle={{ color: 'white', fontSize: 12 }}
                  >
                    {alert.severity}
                  </Chip>
                </View>
                <Text style={styles.alertDescription}>{alert.description}</Text>
              </View>
            ))}
            <Button
              mode="text"
              onPress={() => navigation.navigate('Alerts')}
              style={styles.viewAllButton}
            >
              View All Alerts
            </Button>
          </Card.Content>
        </Card>
      )}

      {/* Personal Stats Summary */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Today's Impact</Title>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user?.stats?.timeSaved || 0} min</Text>
              <Text style={styles.statLabel}>Time Saved</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user?.stats?.fuelSaved || 0}L</Text>
              <Text style={styles.statLabel}>Fuel Saved</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user?.stats?.pollutionAvoided || 0}kg</Text>
              <Text style={styles.statLabel}>CO2 Avoided</Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  card: {
    margin: 15,
    marginTop: 10,
    elevation: 4,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    marginLeft: 10,
    fontSize: 18,
  },
  locationText: {
    fontSize: 16,
    fontFamily: 'monospace',
  },
  timestampText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  aqiContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aqiValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  aqiChip: {
    marginLeft: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  alertItem: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  alertType: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  severityChip: {
    height: 24,
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
  },
  viewAllButton: {
    marginTop: 10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
});

export default HomeScreen;