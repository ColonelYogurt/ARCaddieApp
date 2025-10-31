import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { loadScorecards, deleteScorecard } from '../storage/scorecards';

export default function HistoryScreen({ navigation }) {
  const [scorecards, setScorecards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      console.log('HistoryScreen: Loading scorecards...');
      const data = await loadScorecards();
      console.log('HistoryScreen: Loaded scorecards:', data);
      setScorecards(data);
    } catch (error) {
      console.error('HistoryScreen: Error loading scorecards:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleDeleteScorecard = async (scorecardId, courseName) => {
    Alert.alert(
      'Delete Round',
      `Are you sure you want to delete the round at ${courseName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteScorecard(scorecardId);
              await loadData(); // Reload the list
            } catch (error) {
              Alert.alert('Error', 'Failed to delete round');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={theme.gradients.hero} style={styles.gradientContainer}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading your rounds...</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={theme.gradients.hero} style={styles.gradientContainer}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Round History</Text>
            <Text style={styles.subtitle}>
              {scorecards.length} {scorecards.length === 1 ? 'round' : 'rounds'} played
            </Text>
          </View>

          {scorecards.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="golf" size={64} color={theme.colors.muted} style={styles.emptyIcon} />
              <Text style={styles.emptyTitle}>No Rounds Yet</Text>
              <Text style={styles.emptySubtitle}>
                Start your first round to see your history here
              </Text>
              <TouchableOpacity 
                style={styles.startRoundButton}
                onPress={() => navigation.navigate('NewGameSetup')}
              >
                <LinearGradient colors={theme.gradients.primary} style={styles.startRoundGradient}>
                  <MaterialCommunityIcons name="golf" size={20} color="#FFFFFF" style={styles.startRoundIcon} />
                  <Text style={styles.startRoundText}>Start New Round</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.scorecardsList}>
              {scorecards.map((scorecard) => (
                <View key={scorecard.id} style={styles.scorecardItem}>
                  <LinearGradient colors={theme.gradients.card} style={styles.scorecardCard}>
                    {/* Header */}
                    <View style={styles.scorecardHeader}>
                      <View style={styles.scorecardInfo}>
                        <Text style={styles.courseName}>{scorecard.courseName}</Text>
                        <View style={styles.dateTimeRow}>
                          <MaterialCommunityIcons name="calendar" size={14} color={theme.colors.muted} style={styles.dateIcon} />
                          <Text style={styles.dateText}>
                            {formatDate(scorecard.date)} at {formatTime(scorecard.date)}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.scorecardActions}>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => navigation.navigate('Scorecard', { id: scorecard.id })}
                        >
                          <MaterialCommunityIcons name="eye" size={20} color={theme.colors.brand} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => handleDeleteScorecard(scorecard.id, scorecard.courseName)}
                        >
                          <MaterialCommunityIcons name="trash-can" size={20} color="#F44336" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Stats */}
                    <View style={styles.scorecardStats}>
                      <View style={styles.statItem}>
                        <MaterialCommunityIcons name="golf" size={16} color={theme.colors.brand} style={styles.statIcon} />
                        <Text style={styles.statLabel}>Holes</Text>
                        <Text style={styles.statValue}>{scorecard.numberOfHoles}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <MaterialCommunityIcons name="account-group" size={16} color={theme.colors.brand} style={styles.statIcon} />
                        <Text style={styles.statLabel}>Players</Text>
                        <Text style={styles.statValue}>{scorecard.players?.length || 0}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Best Score</Text>
                        <Text style={styles.statValue}>{getBestScore(scorecard)}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Winner</Text>
                        <Text style={styles.statValue}>{getWinningPlayer(scorecard)}</Text>
                      </View>
                    </View>

                    {/* Player Scores Preview */}
                    {scorecard.totals && (
                      <View style={styles.scoresPreview}>
                        {Object.entries(scorecard.totals).slice(0, 3).map(([player, total]) => (
                          <View key={player} style={styles.playerScorePreview}>
                            <Text style={styles.playerNamePreview}>{player}</Text>
                            <Text style={styles.playerTotalPreview}>{total}</Text>
                          </View>
                        ))}
                        {Object.keys(scorecard.totals).length > 3 && (
                          <Text style={styles.morePlayersText}>
                            +{Object.keys(scorecard.totals).length - 3} more
                          </Text>
                        )}
                      </View>
                    )}
                  </LinearGradient>
                </View>
              ))}
            </View>
          )}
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
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.muted,
  },
  
  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.muted,
  },
  
  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.muted,
    textAlign: 'center',
    marginBottom: 32,
  },
  startRoundButton: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startRoundGradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    flexDirection: 'row',
  },
  startRoundIcon: {
    marginRight: 12,
  },
  startRoundText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  
  // Scorecards List
  scorecardsList: {
    gap: 16,
  },
  scorecardItem: {
    marginBottom: 16,
  },
  scorecardCard: {
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  
  // Scorecard Header
  scorecardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  scorecardInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateIcon: {
    marginRight: 6,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.muted,
  },
  scorecardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    backgroundColor: theme.colors.buttonBg,
    borderRadius: 8,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 39, 0.2)',
  },
  
  // Stats
  scorecardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(45, 90, 39, 0.1)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.muted,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  
  // Scores Preview
  scoresPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(45, 90, 39, 0.1)',
  },
  playerScorePreview: {
    flex: 1,
    alignItems: 'center',
  },
  playerNamePreview: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.muted,
    marginBottom: 2,
  },
  playerTotalPreview: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.brand,
  },
  morePlayersText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.muted,
    marginLeft: 8,
  },
});