import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { saveCompletedRound } from '../storage/scorecards';

export default function LiveScorecardScreen({ navigation, route }) {
  const { gameData } = route.params;
  const [currentHole, setCurrentHole] = useState(1);
  const [scores, setScores] = useState({});
  const [gameComplete, setGameComplete] = useState(false);

  // Initialize scores for all players
  useEffect(() => {
    const initialScores = {};
    gameData.players.forEach(player => {
      initialScores[player] = Array(gameData.numberOfHoles).fill(1); // Start with 1 instead of null
    });
    setScores(initialScores);
    console.log('Initialized scores for players:', gameData.players);
  }, []);

  const updateScore = (player, hole, newScore) => {
    setScores(prev => ({
      ...prev,
      [player]: prev[player].map((score, index) => 
        index === hole - 1 ? newScore : score
      )
    }));
  };

  const getPlayerTotal = (player) => {
    return scores[player]?.reduce((total, score) => total + (score || 0), 0) || 0;
  };

  const getCurrentHoleScores = () => {
    const holeScores = {};
    gameData.players.forEach(player => {
      holeScores[player] = scores[player]?.[currentHole - 1] || null;
    });
    return holeScores;
  };

  const nextHole = async () => {
    if (currentHole < gameData.numberOfHoles) {
      setCurrentHole(currentHole + 1);
    } else {
      // Game complete - save the round
      const totals = {};
      gameData.players.forEach(player => {
        totals[player] = getPlayerTotal(player);
      });

      const completedGameData = {
        ...gameData,
        scores: scores,
        totals: totals,
        completedAt: new Date().toISOString(),
      };

      try {
        console.log('Saving completed round with data:', completedGameData);
        const savedRound = await saveCompletedRound(completedGameData);
        console.log('Round saved successfully:', savedRound);
        setGameComplete(true);
        Alert.alert(
          'Game Complete!',
          'Congratulations! Your round has been saved to history.',
          [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
        );
      } catch (error) {
        console.error('Error saving round:', error);
        Alert.alert(
          'Game Complete!',
          'Congratulations! (Note: Round could not be saved)',
          [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
        );
      }
    }
  };

  const previousHole = () => {
    if (currentHole > 1) {
      setCurrentHole(currentHole - 1);
    }
  };

  const adjustScore = (player, adjustment) => {
    const currentScore = scores[player]?.[currentHole - 1] || 1;
    const newScore = Math.max(1, currentScore + adjustment);
    updateScore(player, currentHole, newScore);
  };

  const getScoreColor = (score) => {
    if (score <= 3) return '#2196F3'; // Eagle or better
    if (score === 4) return '#4CAF50'; // Birdie
    if (score === 5) return theme.colors.text; // Par
    if (score === 6) return '#FF9800'; // Bogey
    return '#F44336'; // Double bogey or worse
  };

  const getScoreSymbol = (score) => {
    if (score <= 3) return '🦅';
    if (score === 4) return '🐦';
    if (score === 5) return '⛳';
    if (score === 6) return '➕';
    return '➕➕';
  };

  if (gameComplete) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={theme.gradients.hero} style={styles.gradientContainer}>
          <View style={styles.completeContainer}>
            <Text style={styles.completeTitle}>Round Complete!</Text>
            <Text style={styles.completeSubtitle}>Great game everyone!</Text>
            
            <View style={styles.finalScores}>
              {gameData.players.map(player => (
                <View key={player} style={styles.finalScoreRow}>
                  <Text style={styles.finalPlayerName}>{player}</Text>
                  <Text style={styles.finalScore}>{getPlayerTotal(player)}</Text>
                </View>
              ))}
            </View>
            
            <TouchableOpacity style={styles.doneButton} onPress={() => navigation.navigate('MainTabs')}>
              <LinearGradient colors={theme.gradients.primary} style={styles.doneButtonGradient}>
                <Text style={styles.doneButtonText}>Done</Text>
              </LinearGradient>
            </TouchableOpacity>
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
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <View style={styles.headerInfo}>
              <Text style={styles.courseName}>{gameData.courseName}</Text>
              <Text style={styles.holeInfo}>Hole {currentHole} of {gameData.numberOfHoles}</Text>
            </View>
          </View>

          {/* Current Hole Scores */}
          <View style={styles.currentHoleSection}>
            <Text style={styles.sectionTitle}>Current Hole Scores</Text>
            <LinearGradient colors={theme.gradients.card} style={styles.card}>
              {gameData.players.map(player => {
                const currentScore = scores[player]?.[currentHole - 1] || null;
                return (
                  <View key={player} style={styles.playerScoreRow}>
                    <View style={styles.playerInfo}>
                      <Text style={styles.playerName}>{player}</Text>
                      {currentScore && (
                        <View style={styles.scoreBadge}>
                          <Text style={[styles.scoreBadgeText, { color: getScoreColor(currentScore) }]}>
                            {getScoreSymbol(currentScore)}
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.scoreControls}>
                      <TouchableOpacity 
                        style={styles.scoreButton}
                        onPress={() => adjustScore(player, -1)}
                      >
                        <MaterialCommunityIcons name="minus" size={20} color={theme.colors.text} />
                      </TouchableOpacity>
                      
                      <View style={styles.scoreDisplay}>
                        <Text style={styles.scoreText}>
                          {currentScore || '?'}
                        </Text>
                      </View>
                      
                      <TouchableOpacity 
                        style={styles.scoreButton}
                        onPress={() => adjustScore(player, 1)}
                      >
                        <MaterialCommunityIcons name="plus" size={20} color={theme.colors.text} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </LinearGradient>
          </View>

          {/* Scorecard Summary */}
          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>Scorecard Summary</Text>
            <LinearGradient colors={theme.gradients.card} style={styles.card}>
              <View style={styles.summaryHeader}>
                <Text style={styles.summaryHeaderText}>Player</Text>
                <Text style={styles.summaryHeaderText}>Total</Text>
                <Text style={styles.summaryHeaderText}>To Par</Text>
              </View>
              
              {gameData.players.map(player => {
                const total = getPlayerTotal(player);
                const toPar = total - (currentHole * 5); // Assuming par 5 average
                return (
                  <View key={player} style={styles.summaryRow}>
                    <Text style={styles.summaryPlayerName}>{player}</Text>
                    <Text style={styles.summaryTotal}>{total}</Text>
                    <Text style={[
                      styles.summaryToPar,
                      { color: toPar === 0 ? theme.colors.text : toPar < 0 ? '#4CAF50' : '#F44336' }
                    ]}>
                      {toPar === 0 ? 'E' : toPar > 0 ? `+${toPar}` : toPar}
                    </Text>
                  </View>
                );
              })}
            </LinearGradient>
          </View>

          {/* Navigation Controls */}
          <View style={styles.navigationSection}>
            <TouchableOpacity 
              style={[styles.navButton, currentHole === 1 && styles.navButtonDisabled]}
              onPress={previousHole}
              disabled={currentHole === 1}
            >
              <LinearGradient colors={currentHole === 1 ? ['#CCCCCC', '#AAAAAA'] : theme.gradients.card} style={styles.navButtonGradient}>
                <Text style={[styles.navButtonText, currentHole === 1 && styles.navButtonTextDisabled]}>
                  Previous Hole
                </Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.navButton} onPress={nextHole}>
              <LinearGradient colors={theme.gradients.primary} style={styles.navButtonGradient}>
                <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" style={styles.nextButtonIcon} />
                <Text style={styles.nextButtonText}>
                  {currentHole === gameData.numberOfHoles ? 'Finish Round' : 'Next Hole'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    marginRight: 16,
  },
  headerInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 4,
  },
  holeInfo: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.muted,
  },
  
  // Sections
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  
  // Current Hole
  currentHoleSection: {
    marginBottom: 24,
  },
  playerScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(45, 90, 39, 0.1)',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  playerName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  scoreBadge: {
    marginLeft: 12,
  },
  scoreBadgeText: {
    fontSize: 16,
  },
  scoreControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scoreButton: {
    backgroundColor: theme.colors.buttonBg,
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 39, 0.2)',
  },
  scoreDisplay: {
    backgroundColor: theme.colors.brand,
    borderRadius: 20,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  
  // Summary
  summarySection: {
    marginBottom: 24,
  },
  summaryHeader: {
    flexDirection: 'row',
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.brand,
    marginBottom: 12,
  },
  summaryHeaderText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(45, 90, 39, 0.1)',
  },
  summaryPlayerName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  summaryTotal: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.brand,
    textAlign: 'center',
  },
  summaryToPar: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  
  // Navigation
  navigationSection: {
    flexDirection: 'row',
    gap: 12,
  },
  navButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  navButtonTextDisabled: {
    color: '#666666',
  },
  nextButtonIcon: {
    marginRight: 8,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  
  // Complete Screen
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  completeTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  completeSubtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.muted,
    marginBottom: 40,
    textAlign: 'center',
  },
  finalScores: {
    width: '100%',
    backgroundColor: theme.colors.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 40,
  },
  finalScoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(45, 90, 39, 0.1)',
  },
  finalPlayerName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  finalScore: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.brand,
  },
  doneButton: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  doneButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
