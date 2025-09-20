import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { 
  Card, 
  Title, 
  Switch, 
  Button, 
  Divider,
  List,
  RadioButton
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const SettingsScreen = () => {
  const { user, logout } = useAuth();
  const [voiceAlerts, setVoiceAlerts] = useState(user?.preferences?.voiceAlerts ?? true);
  const [routePreference, setRoutePreference] = useState(user?.preferences?.routePreference ?? 'balanced');

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const savePreferences = async () => {
    try {
      // In a real app, you'd update preferences on the server
      Alert.alert('Success', 'Preferences saved successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save preferences');
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Customize your SafeAir experience</Text>
      </View>

      {/* User Profile */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person-circle" size={60} color="#2196F3" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Navigation Preferences */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Navigation Preferences</Title>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Voice Alerts</Text>
              <Text style={styles.settingDescription}>
                Receive voice notifications for traffic signals and alerts
              </Text>
            </View>
            <Switch
              value={voiceAlerts}
              onValueChange={setVoiceAlerts}
              color="#2196F3"
            />
          </View>

          <Divider style={styles.divider} />

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Route Preference</Text>
            <Text style={styles.settingDescription}>
              Choose your default routing preference
            </Text>
            
            <RadioButton.Group 
              onValueChange={setRoutePreference} 
              value={routePreference}
            >
              <View style={styles.radioOption}>
                <RadioButton value="fastest" color="#2196F3" />
                <View style={styles.radioLabel}>
                  <Text style={styles.radioTitle}>Fastest Route</Text>
                  <Text style={styles.radioDescription}>Minimize travel time</Text>
                </View>
              </View>
              
              <View style={styles.radioOption}>
                <RadioButton value="cleanest" color="#2196F3" />
                <View style={styles.radioLabel}>
                  <Text style={styles.radioTitle}>Cleanest Route</Text>
                  <Text style={styles.radioDescription}>Minimize pollution exposure</Text>
                </View>
              </View>
              
              <View style={styles.radioOption}>
                <RadioButton value="balanced" color="#2196F3" />
                <View style={styles.radioLabel}>
                  <Text style={styles.radioTitle}>Balanced Route</Text>
                  <Text style={styles.radioDescription}>Optimize for both time and air quality</Text>
                </View>
              </View>
            </RadioButton.Group>
          </View>

          <Button
            mode="contained"
            onPress={savePreferences}
            style={styles.saveButton}
          >
            Save Preferences
          </Button>
        </Card.Content>
      </Card>

      {/* App Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>About</Title>
          
          <List.Item
            title="Version"
            description="1.0.0"
            left={props => <List.Icon {...props} icon="information" />}
          />
          
          <List.Item
            title="Privacy Policy"
            description="View our privacy policy"
            left={props => <List.Icon {...props} icon="shield-check" />}
            onPress={() => Alert.alert('Privacy Policy', 'Privacy policy content would be shown here')}
          />
          
          <List.Item
            title="Terms of Service"
            description="View terms and conditions"
            left={props => <List.Icon {...props} icon="file-document" />}
            onPress={() => Alert.alert('Terms of Service', 'Terms of service content would be shown here')}
          />
          
          <List.Item
            title="Help & Support"
            description="Get help with SafeAir Navigator"
            left={props => <List.Icon {...props} icon="help-circle" />}
            onPress={() => Alert.alert('Help & Support', 'Support contact information would be shown here')}
          />
          
          <List.Item
            title="Rate Us"
            description="Rate SafeAir Navigator on the app store"
            left={props => <List.Icon {...props} icon="star" />}
            onPress={() => Alert.alert('Rate Us', 'Would open app store rating page')}
          />
        </Card.Content>
      </Card>

      {/* Data Management */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Data Management</Title>
          
          <List.Item
            title="Clear Cache"
            description="Clear temporary app data"
            left={props => <List.Icon {...props} icon="delete-sweep" />}
            onPress={() => Alert.alert('Clear Cache', 'Cache cleared successfully')}
          />
          
          <List.Item
            title="Export Data"
            description="Export your travel statistics"
            left={props => <List.Icon {...props} icon="export" />}
            onPress={() => Alert.alert('Export Data', 'Data export feature would be implemented here')}
          />
          
          <List.Item
            title="Reset Statistics"
            description="Reset all personal statistics"
            left={props => <List.Icon {...props} icon="restart" />}
            onPress={() => {
              Alert.alert(
                'Reset Statistics',
                'Are you sure? This action cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Reset', style: 'destructive', onPress: () => {
                    Alert.alert('Success', 'Statistics have been reset');
                  }},
                ]
              );
            }}
          />
        </Card.Content>
      </Card>

      {/* Account Actions */}
      <Card style={[styles.card, styles.lastCard]}>
        <Card.Content>
          <Title style={styles.cardTitle}>Account</Title>
          
          <Button
            mode="outlined"
            icon="account-edit"
            onPress={() => Alert.alert('Edit Profile', 'Profile editing would be implemented here')}
            style={styles.accountButton}
          >
            Edit Profile
          </Button>
          
          <Button
            mode="outlined"
            icon="key"
            onPress={() => Alert.alert('Change Password', 'Password change would be implemented here')}
            style={styles.accountButton}
          >
            Change Password
          </Button>
          
          <Button
            mode="contained"
            icon="logout"
            onPress={handleLogout}
            style={[styles.accountButton, styles.logoutButton]}
            buttonColor="#F44336"
          >
            Logout
          </Button>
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
  lastCard: {
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: 18,
    marginBottom: 15,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 15,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  settingItem: {
    marginBottom: 20,
  },
  settingInfo: {
    marginBottom: 10,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  divider: {
    marginVertical: 15,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  radioLabel: {
    marginLeft: 10,
    flex: 1,
  },
  radioTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  radioDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  saveButton: {
    marginTop: 20,
  },
  accountButton: {
    marginBottom: 10,
  },
  logoutButton: {
    marginTop: 10,
  },
});

export default SettingsScreen;