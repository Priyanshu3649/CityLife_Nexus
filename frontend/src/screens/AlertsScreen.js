import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Card, Title, Chip, Button, FAB, Portal, Dialog, TextInput } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useLocation } from '../context/LocationContext';
import { API_BASE_URL } from '../config/api';

const AlertsScreen = () => {
  const { location } = useLocation();
  const [refreshing, setRefreshing] = useState(false);
  const [emergencies, setEmergencies] = useState([]);
  const [reportDialogVisible, setReportDialogVisible] = useState(false);
  const [reportType, setReportType] = useState('accident');
  const [reportDescription, setReportDescription] = useState('');

  useEffect(() => {
    loadAlerts();
  }, [location]);

  const loadAlerts = async () => {
    try {
      if (!location) return;

      const response = await fetch(
        `${API_BASE_URL}/emergency/nearby?lat=${location.coords.latitude}&lng=${location.coords.longitude}&radius=20000`
      );
      const alertsData = await response.json();
      setEmergencies(alertsData);
    } catch (error) {
      console.error('Error loading alerts:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const reportEmergency = async () => {
    if (!reportDescription.trim()) {
      Alert.alert('Error', 'Please provide a description');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/emergency/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: reportType,
          location: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          description: reportDescription,
          severity: 'medium',
          reportedBy: 'community_user',
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Emergency reported successfully');
        setReportDialogVisible(false);
        setReportDescription('');
        await loadAlerts();
      } else {
        Alert.alert('Error', 'Failed to report emergency');
      }
    } catch (error) {
      console.error('Error reporting emergency:', error);
      Alert.alert('Error', 'Failed to report emergency');
    }
  };

  const getEmergencyIcon = (type) => {
    switch (type) {
      case 'accident': return 'car-crash';
      case 'construction': return 'construct';
      case 'pollution_spike': return 'cloud';
      case 'emergency_vehicle': return 'medical';
      case 'roadblock': return 'ban';
      default: return 'warning';
    }
  };

  const getEmergencyColor = (severity) => {
    switch (severity) {
      case 'critical': return '#D32F2F';
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getSeverityText = (severity) => {
    return severity.charAt(0).toUpperCase() + severity.slice(1);
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - alertTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Safety Alerts</Text>
          <Text style={styles.subtitle}>Stay informed about incidents in your area</Text>
        </View>

        {/* Alert Statistics */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Alert Summary</Title>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{emergencies.length}</Text>
                <Text style={styles.statLabel}>Total Alerts</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#F44336' }]}>
                  {emergencies.filter(e => e.severity === 'high' || e.severity === 'critical').length}
                </Text>
                <Text style={styles.statLabel}>High Priority</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                  {emergencies.filter(e => e.status === 'active').length}
                </Text>
                <Text style={styles.statLabel}>Active</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Emergency Types Filter */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Filter by Type</Title>
            <View style={styles.filterContainer}>
              {['accident', 'construction', 'pollution_spike', 'roadblock', 'emergency_vehicle'].map((type) => (
                <Chip
                  key={type}
                  style={styles.filterChip}
                  onPress={() => {
                    // In a real app, implement filtering logic here
                  }}
                >
                  {type.replace('_', ' ').toUpperCase()}
                </Chip>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Emergency Alerts List */}
        {emergencies.length === 0 ? (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle" size={48} color="#4CAF50" />
                <Text style={styles.emptyStateTitle}>All Clear!</Text>
                <Text style={styles.emptyStateText}>No active alerts in your area</Text>
              </View>
            </Card.Content>
          </Card>
        ) : (
          emergencies.map((emergency) => (
            <Card key={emergency.id} style={styles.card}>
              <Card.Content>
                <View style={styles.alertHeader}>
                  <View style={styles.alertTitleContainer}>
                    <Ionicons 
                      name={getEmergencyIcon(emergency.type)} 
                      size={24} 
                      color={getEmergencyColor(emergency.severity)} 
                    />
                    <Text style={styles.alertTitle}>
                      {emergency.type.replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                  <Chip 
                    style={[
                      styles.severityChip,
                      { backgroundColor: getEmergencyColor(emergency.severity) }
                    ]}
                    textStyle={{ color: 'white' }}
                  >
                    {getSeverityText(emergency.severity)}
                  </Chip>
                </View>
                
                <Text style={styles.alertDescription}>{emergency.description}</Text>
                
                <View style={styles.alertFooter}>
                  <View style={styles.alertLocation}>
                    <Ionicons name="location" size={16} color="#666" />
                    <Text style={styles.locationText}>
                      {emergency.location.latitude.toFixed(4)}, {emergency.location.longitude.toFixed(4)}
                    </Text>
                  </View>
                  <Text style={styles.timeText}>{getTimeAgo(emergency.createdAt)}</Text>
                </View>
                
                <View style={styles.alertActions}>
                  <Button 
                    mode="outlined" 
                    compact
                    style={styles.actionButton}
                    onPress={() => {
                      // In a real app, navigate to map with this location
                      Alert.alert('Navigate', 'Would open map with alert location');
                    }}
                  >
                    View on Map
                  </Button>
                  <Button 
                    mode="text" 
                    compact
                    style={styles.actionButton}
                    onPress={() => {
                      // In a real app, implement avoid route logic
                      Alert.alert('Route', 'Route updated to avoid this area');
                    }}
                  >
                    Avoid Area
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Report Emergency FAB */}
      <Portal>
        <FAB
          style={styles.fab}
          icon="plus"
          label="Report"
          onPress={() => setReportDialogVisible(true)}
        />
      </Portal>

      {/* Report Emergency Dialog */}
      <Portal>
        <Dialog visible={reportDialogVisible} onDismiss={() => setReportDialogVisible(false)}>
          <Dialog.Title>Report Emergency</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLabel}>Emergency Type</Text>
            <View style={styles.typeSelector}>
              {['accident', 'construction', 'pollution_spike', 'roadblock'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeOption,
                    reportType === type && styles.selectedTypeOption
                  ]}
                  onPress={() => setReportType(type)}
                >
                  <Text style={[
                    styles.typeOptionText,
                    reportType === type && styles.selectedTypeOptionText
                  ]}>
                    {type.replace('_', ' ').toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <TextInput
              label="Description"
              value={reportDescription}
              onChangeText={setReportDescription}
              mode="outlined"
              multiline
              numberOfLines={3}
              placeholder="Describe the emergency situation..."
              style={styles.descriptionInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setReportDialogVisible(false)}>Cancel</Button>
            <Button onPress={reportEmergency}>Report</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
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
  cardTitle: {
    fontSize: 18,
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    marginBottom: 8,
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 10,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  alertTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  severityChip: {
    height: 24,
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  alertLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 5,
    fontFamily: 'monospace',
  },
  timeText: {
    fontSize: 12,
    color: '#999',
  },
  alertActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 100,
    backgroundColor: '#F44336',
  },
  dialogLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  typeOption: {
    padding: 10,
    margin: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f8f9fa',
  },
  selectedTypeOption: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  typeOptionText: {
    fontSize: 12,
    color: '#333',
  },
  selectedTypeOptionText: {
    color: 'white',
  },
  descriptionInput: {
    marginBottom: 10,
  },
});

export default AlertsScreen;