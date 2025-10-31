import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { loadScorecards } from '../storage/scorecards';

export default function HomeScreen({ navigation }) {
  const [recentGame, setRecentGame] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRecentGame = async () => {
      try {
        const scorecards = await loadScorecards();
        console.log('Loaded scorecards:', scorecards);
        if (scorecards.length > 0) {
          setRecentGame(scorecards[0]); // Most recent game
        }
      } catch (error) {
        console.error('Error loading recent game:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRecentGame();
  }, []);

  // Refresh recent game when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      const loadRecentGame = async () => {
        try {
          const scorecards = await loadScorecards();
          if (scorecards.length > 0) {
            setRecentGame(scorecards[0]);
          }
        } catch (error) {
          console.error('Error loading recent game:', error);
        }
      };
      loadRecentGame();
    });

    return unsubscribe;
  }, [navigation]);

  const getBestScore = (scorecard) => {
    if (!scorecard.totals) return 'N/A';
    const scores = Object.values(scorecard.totals);
    return Math.min(...scores);
  };

  const getWinningPlayer = (scorecard) => {
    if (!scorecard.totals) return 'N/A';
    const entries = Object.entries(scorecard.totals);
    const winner = entries.reduce((min, current) => 
      current[1] < min[1] ? current : min
    );
    return winner[0];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={theme.gradients.hero} style={styles.gradientContainer}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.subtitleText}>Ready for your next round?</Text>
          </View>

          {/* Start New Game Button */}
          <TouchableOpacity 
            style={styles.startGameButton} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('NewGameSetup')}
          >
            <LinearGradient colors={theme.gradients.primary} style={styles.startGameGradient}>
              <MaterialCommunityIcons name="golf" size={24} color="#FFFFFF" style={styles.startGameIcon} />
              <Text style={styles.startGameText}>Start New Game</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Recent Game Data Section */}
          <View style={styles.recentGameSection}>
            <Text style={styles.sectionTitle}>Recent Game</Text>
            <LinearGradient colors={theme.gradients.card} style={styles.recentGameCard}>
              {recentGame ? (
                <>
                  <View style={styles.scoreContainer}>
                    <Text style={styles.scoreLabel}>Best Score</Text>
                    <Text style={styles.scoreText}>{getBestScore(recentGame)}</Text>
                    <Text style={styles.gameInfo}>
                      {recentGame.courseName} • {formatDate(recentGame.date)}
                    </Text>
                  </View>
                  
                  <View style={styles.gameDataButtons}>
                    <TouchableOpacity 
                      style={styles.dataButton} 
                      activeOpacity={0.7}
                      onPress={() => navigation.navigate('Scorecard', { id: recentGame.id })}
                    >
                      <MaterialCommunityIcons name="chart-bar" size={20} color={theme.colors.brand} style={styles.dataButtonIcon} />
                      <Text style={styles.dataButtonText}>View Scorecard</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.dataButton} 
                      activeOpacity={0.7}
                      onPress={() => navigation.navigate('History')}
                    >
                      <MaterialCommunityIcons name="map-marker" size={20} color={theme.colors.brand} style={styles.dataButtonIcon} />
                      <Text style={styles.dataButtonText}>View History</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.noRecentGame}>
                  <Text style={styles.noRecentGameText}>No recent games</Text>
                  <Text style={styles.noRecentGameSubtext}>Start your first round!</Text>
                </View>
              )}
            </LinearGradient>
          </View>

          {/* Tournament Actions */}
          <View style={styles.tournamentSection}>
            <Text style={styles.sectionTitle}>Tournaments</Text>
            <View style={styles.tournamentButtons}>
              <TouchableOpacity style={styles.tournamentButton} activeOpacity={0.8}>
                <LinearGradient colors={theme.gradients.card} style={styles.tournamentGradient}>
                  <MaterialCommunityIcons name="trophy" size={20} color={theme.colors.brand} style={styles.tournamentIcon} />
                  <Text style={styles.tournamentText}>Host Tournament</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.tournamentButton} activeOpacity={0.8}>
                <LinearGradient colors={theme.gradients.card} style={styles.tournamentGradient}>
                  <MaterialCommunityIcons name="target" size={20} color={theme.colors.brand} style={styles.tournamentIcon} />
                  <Text style={styles.tournamentText}>Join Tournament</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Quick Stats</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>24</Text>
                <Text style={styles.statLabel}>Games Played</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>15.2</Text>
                <Text style={styles.statLabel}>Avg Score</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>3</Text>
                <Text style={styles.statLabel}>Tournaments</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  gradientContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  
  // Header
  header: {
    marginBottom: 30,
    paddingTop: 10,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 4,
  },
  subtitleText: {
    fontSize: 16,
    fontWeight: '400',
    color: theme.colors.muted,
  },
  
  // Section Titles
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 16,
    marginTop: 8,
  },
  
  // Start New Game Button
  startGameButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 32,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startGameGradient: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  startGameIcon: {
    marginRight: 12,
  },
  startGameText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  
  // Recent Game Data Section
  recentGameSection: {
    marginBottom: 32,
  },
  recentGameCard: {
    borderRadius: 16,
    padding: 24,
    backgroundColor: theme.colors.cardBg,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.muted,
    marginBottom: 8,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: '900',
    color: theme.colors.brand,
  },
  gameInfo: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.muted,
    marginTop: 8,
    textAlign: 'center',
  },
  noRecentGame: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noRecentGameText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  noRecentGameSubtext: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.muted,
  },
  gameDataButtons: {
    gap: 12,
  },
  dataButton: {
    backgroundColor: theme.colors.buttonBg,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 39, 0.2)',
  },
  dataButtonIcon: {
    marginRight: 12,
  },
  dataButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  
  // Tournament Section
  tournamentSection: {
    marginBottom: 32,
  },
  tournamentButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  tournamentButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  tournamentGradient: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: theme.colors.cardBg,
  },
  tournamentIcon: {
    marginBottom: 8,
  },
  tournamentText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
  },
  
  // Stats Section
  statsSection: {
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.cardBg,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 39, 0.2)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.brand,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.muted,
    textAlign: 'center',
  },
});