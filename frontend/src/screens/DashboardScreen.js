import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Card, Title, Chip, ProgressBar } from 'react-native-paper';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/api';

const { width } = Dimensions.get('window');

const DashboardScreen = () => {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [cityAnalytics, setCityAnalytics] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      if (!user?.id) return;

      const [metricsResponse, analyticsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/metrics/${user.id}`),
        fetch(`${API_BASE_URL}/dashboard/city-analytics`)
      ]);

      const metricsData = await metricsResponse.json();
      const analyticsData = await analyticsResponse.json();

      setMetrics(metricsData);
      setCityAnalytics(analyticsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#2196F3'
    }
  };

  if (!metrics || !cityAnalytics) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Impact Dashboard</Text>
        <Text style={styles.subtitle}>Your contribution to a cleaner city</Text>
      </View>

      {/* Personal Metrics */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Personal Impact</Title>
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Ionicons name="time" size={24} color="#4CAF50" />
              <Text style={styles.metricValue}>{metrics.personalMetrics.timeSaved}</Text>
              <Text style={styles.metricLabel}>Minutes Saved</Text>
            </View>
            <View style={styles.metricItem}>
              <Ionicons name="car" size={24} color="#2196F3" />
              <Text style={styles.metricValue}>{metrics.personalMetrics.fuelSaved}L</Text>
              <Text style={styles.metricLabel}>Fuel Saved</Text>
            </View>
            <View style={styles.metricItem}>
              <Ionicons name="leaf" size={24} color="#8BC34A" />
              <Text style={styles.metricValue}>{metrics.personalMetrics.co2Reduced}kg</Text>
              <Text style={styles.metricLabel}>CO2 Reduced</Text>
            </View>
            <View style={styles.metricItem}>
              <Ionicons name="map" size={24} color="#FF9800" />
              <Text style={styles.metricValue}>{metrics.personalMetrics.tripsOptimized}</Text>
              <Text style={styles.metricLabel}>Trips Optimized</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Achievements */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Achievements</Title>
          {metrics.achievements.map((achievement) => (
            <View key={achievement.id} style={styles.achievementItem}>
              <View style={styles.achievementHeader}>
                <Text style={styles.achievementTitle}>{achievement.title}</Text>
                <Chip 
                  style={[
                    styles.achievementChip,
                    { backgroundColor: achievement.unlocked ? '#4CAF50' : '#E0E0E0' }
                  ]}
                  textStyle={{ color: achievement.unlocked ? 'white' : '#666' }}
                >
                  {achievement.unlocked ? 'Unlocked' : 'Locked'}
                </Chip>
              </View>
              <Text style={styles.achievementDescription}>{achievement.description}</Text>
              <ProgressBar 
                progress={achievement.progress / 100} 
                color="#2196F3"
                style={styles.progressBar}
              />
              <Text style={styles.progressText}>{Math.round(achievement.progress)}%</Text>
            </View>
          ))}
        </Card.Content>
      </Card>

      {/* City Metrics */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>City Impact</Title>
          <View style={styles.cityMetricsGrid}>
            <View style={styles.cityMetricItem}>
              <Text style={styles.cityMetricValue}>{metrics.cityMetrics.activeUsers}</Text>
              <Text style={styles.cityMetricLabel}>Active Users</Text>
            </View>
            <View style={styles.cityMetricItem}>
              <Text style={styles.cityMetricValue}>{metrics.cityMetrics.trafficFlowOptimization}%</Text>
              <Text style={styles.cityMetricLabel}>Traffic Optimization</Text>
            </View>
            <View style={styles.cityMetricItem}>
              <Text style={styles.cityMetricValue}>{metrics.cityMetrics.citywidePollutionReduction}%</Text>
              <Text style={styles.cityMetricLabel}>Pollution Reduction</Text>
            </View>
            <View style={styles.cityMetricItem}>
              <Text style={styles.cityMetricValue}>{metrics.cityMetrics.avgTravelTimeSaved}min</Text>
              <Text style={styles.cityMetricLabel}>Avg Time Saved</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Weekly Trends Chart */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Weekly Trends</Title>
          <LineChart
            data={{
              labels: cityAnalytics.trends.last7Days.map(d => d.day),
              datasets: [
                {
                  data: cityAnalytics.trends.last7Days.map(d => d.trips / 100),
                  color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
                  strokeWidth: 2
                },
                {
                  data: cityAnalytics.trends.last7Days.map(d => d.timeSaved / 100),
                  color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
                  strokeWidth: 2
                }
              ],
              legend: ['Trips (x100)', 'Time Saved (x100 min)']
            }}
            width={width - 60}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* Pollution Impact Chart */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Environmental Impact</Title>
          <PieChart
            data={[
              {
                name: 'CO2 Reduced',
                population: cityAnalytics.overview.totalCO2Reduced,
                color: '#4CAF50',
                legendFontColor: '#7F7F7F',
                legendFontSize: 15,
              },
              {
                name: 'Fuel Saved',
                population: cityAnalytics.overview.totalFuelSaved * 2, // Scale for visualization
                color: '#2196F3',
                legendFontColor: '#7F7F7F',
                legendFontSize: 15,
              },
              {
                name: 'AQI Improvement',
                population: cityAnalytics.overview.averageAQIImprovement * 100, // Scale for visualization
                color: '#FF9800',
                legendFontColor: '#7F7F7F',
                legendFontSize: 15,
              },
            ]}
            width={width - 60}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* Traffic Efficiency */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Traffic Efficiency Metrics</Title>
          <View style={styles.efficiencyMetrics}>
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyLabel}>Green Corridor Efficiency</Text>
              <ProgressBar 
                progress={cityAnalytics.traffic.greenCorridorEfficiency / 100} 
                color="#4CAF50"
                style={styles.efficiencyBar}
              />
              <Text style={styles.efficiencyValue}>{cityAnalytics.traffic.greenCorridorEfficiency}%</Text>
            </View>
            
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyLabel}>Signal Optimization</Text>
              <ProgressBar 
                progress={cityAnalytics.traffic.signalOptimization / 100} 
                color="#2196F3"
                style={styles.efficiencyBar}
              />
              <Text style={styles.efficiencyValue}>{cityAnalytics.traffic.signalOptimization}%</Text>
            </View>
            
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyLabel}>Congestion Reduction</Text>
              <ProgressBar 
                progress={cityAnalytics.traffic.congestionReduction / 100} 
                color="#FF9800"
                style={styles.efficiencyBar}
              />
              <Text style={styles.efficiencyValue}>{cityAnalytics.traffic.congestionReduction}%</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 10,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  achievementItem: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  achievementChip: {
    height: 24,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 5,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  cityMetricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cityMetricItem: {
    width: '48%',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    marginBottom: 10,
  },
  cityMetricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  cityMetricLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  efficiencyMetrics: {
    marginTop: 10,
  },
  efficiencyItem: {
    marginBottom: 20,
  },
  efficiencyLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  efficiencyBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 5,
  },
  efficiencyValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196F3',
    textAlign: 'right',
  },
});

export default DashboardScreen;