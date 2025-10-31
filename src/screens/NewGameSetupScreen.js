import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme/theme';

export default function NewGameSetupScreen({ navigation }) {
  const [courseName, setCourseName] = useState('');
  const [numberOfHoles, setNumberOfHoles] = useState('18');
  const [players, setPlayers] = useState(['Player 1', 'Player 2']);
  const [newPlayerName, setNewPlayerName] = useState('');

  const addPlayer = () => {
    if (newPlayerName.trim() && players.length < 8) {
      setPlayers([...players, newPlayerName.trim()]);
      setNewPlayerName('');
    }
  };

  const removePlayer = (index) => {
    if (players.length > 2) {
      setPlayers(players.filter((_, i) => i !== index));
    }
  };

  const startGame = () => {
    if (!courseName.trim()) {
      Alert.alert('Error', 'Please enter a course name');
      return;
    }

    const gameData = {
      courseName: courseName.trim(),
      numberOfHoles: parseInt(numberOfHoles),
      players: players,
      startTime: new Date().toISOString(),
    };

    navigation.navigate('LiveScorecard', { gameData });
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
            <Text style={styles.title}>New Game Setup</Text>
            <Text style={styles.subtitle}>Configure your golf round</Text>
          </View>

          {/* Course Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Course Information</Text>
            <LinearGradient colors={theme.gradients.card} style={styles.card}>
              <View style={styles.inputGroup}>
                <View style={styles.inputLabel}>
                  <MaterialCommunityIcons name="map-marker" size={20} color={theme.colors.brand} style={styles.inputIcon} />
                  <Text style={styles.labelText}>Course Name</Text>
                </View>
                <TextInput
                  style={styles.textInput}
                  value={courseName}
                  onChangeText={setCourseName}
                  placeholder="Enter course name"
                  placeholderTextColor={theme.colors.muted}
                />
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.inputLabel}>
                  <MaterialCommunityIcons name="golf" size={20} color={theme.colors.brand} style={styles.inputIcon} />
                  <Text style={styles.labelText}>Number of Holes</Text>
                </View>
                <View style={styles.holeOptions}>
                  {['9', '18'].map((holes) => (
                    <TouchableOpacity
                      key={holes}
                      style={[
                        styles.holeOption,
                        numberOfHoles === holes && styles.holeOptionSelected
                      ]}
                      onPress={() => setNumberOfHoles(holes)}
                    >
                      <Text style={[
                        styles.holeOptionText,
                        numberOfHoles === holes && styles.holeOptionTextSelected
                      ]}>
                        {holes}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Players Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Players ({players.length})</Text>
            <LinearGradient colors={theme.gradients.card} style={styles.card}>
              {players.map((player, index) => (
                <View key={index} style={styles.playerRow}>
                  <View style={styles.playerInfo}>
                    <MaterialCommunityIcons name="account" size={16} color={theme.colors.brand} style={styles.playerIcon} />
                    <TextInput
                      style={styles.playerInput}
                      value={player}
                      onChangeText={(text) => {
                        const newPlayers = [...players];
                        newPlayers[index] = text;
                        setPlayers(newPlayers);
                      }}
                      placeholder={`Player ${index + 1}`}
                      placeholderTextColor={theme.colors.muted}
                    />
                  </View>
                  {players.length > 2 && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removePlayer(index)}
                    >
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {players.length < 8 && (
                <View style={styles.addPlayerRow}>
                  <TextInput
                    style={styles.addPlayerInput}
                    value={newPlayerName}
                    onChangeText={setNewPlayerName}
                    placeholder="Add player name"
                    placeholderTextColor={theme.colors.muted}
                    onSubmitEditing={addPlayer}
                  />
                  <TouchableOpacity style={styles.addButton} onPress={addPlayer}>
                    <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              )}
            </LinearGradient>
          </View>

          {/* Start Game Button */}
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <LinearGradient colors={theme.gradients.primary} style={styles.startButtonGradient}>
              <MaterialCommunityIcons name="golf" size={24} color="#FFFFFF" style={styles.startButtonIcon} />
              <Text style={styles.startButtonText}>Start Game</Text>
            </LinearGradient>
          </TouchableOpacity>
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
  
  // Sections
  section: {
    marginBottom: 24,
  },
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
  
  // Input Groups
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  labelText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  textInput: {
    backgroundColor: theme.colors.buttonBg,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 39, 0.2)',
  },
  
  // Hole Options
  holeOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  holeOption: {
    flex: 1,
    backgroundColor: theme.colors.buttonBg,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  holeOptionSelected: {
    backgroundColor: theme.colors.brand,
    borderColor: theme.colors.brand,
  },
  holeOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  holeOptionTextSelected: {
    color: '#FFFFFF',
  },
  
  // Players
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(45, 90, 39, 0.1)',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  playerIcon: {
    marginRight: 12,
  },
  playerInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  removeButton: {
    backgroundColor: '#F44336',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  
  // Add Player
  addPlayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  addPlayerInput: {
    flex: 1,
    backgroundColor: theme.colors.buttonBg,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 39, 0.2)',
  },
  addButton: {
    backgroundColor: theme.colors.brand,
    borderRadius: 12,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Start Button
  startButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startButtonGradient: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  startButtonIcon: {
    marginRight: 12,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});


