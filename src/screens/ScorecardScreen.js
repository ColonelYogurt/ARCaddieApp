import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { loadScorecards } from '../storage/scorecards';

export default function ScorecardScreen({ route }) {
	const { id } = route.params || {};
	const [card, setCard] = useState(null);
	const [loading, setLoading] = useState(true);
	const [selectedPlayer, setSelectedPlayer] = useState(0);

	useEffect(() => {
		console.log('selectedPlayer changed to:', selectedPlayer);
		if (card && card.players) {
			console.log('Current player:', card.players[selectedPlayer]);
		}
	}, [selectedPlayer, card]);

	useEffect(() => {
		const loadScorecard = async () => {
			try {
				console.log('ScorecardScreen: Loading scorecard with ID:', id);
				const scorecards = await loadScorecards();
				console.log('ScorecardScreen: All scorecards:', scorecards);
				const foundCard = scorecards.find(c => c.id === id);
				console.log('ScorecardScreen: Found card:', foundCard);
				
				if (foundCard) {
					console.log('ScorecardScreen: Found card:', foundCard);
					console.log('ScorecardScreen: Card players:', foundCard.players);
					console.log('ScorecardScreen: Card scores structure:', foundCard.scores);
					console.log('ScorecardScreen: Card totals:', foundCard.totals);
					setCard(foundCard);
					// Set first player as default if multi-player
					if (foundCard.players && foundCard.players.length > 0) {
						setSelectedPlayer(0);
					}
				} else {
					// Fallback to sample data if not found
					setCard({
						id: 'sample-scorecard',
						courseName: 'Pebble Beach Golf Links',
						date: 'October 21, 2024',
						par: [4, 3, 4, 4, 5, 3, 4, 4, 4, 4, 3, 4, 4, 5, 3, 4, 4, 5],
						scores: [4, 3, 5, 4, 6, 3, 4, 4, 5, 4, 3, 4, 4, 5, 3, 4, 4, 5],
						total: 72,
						parTotal: 72,
						handicap: [1, 15, 7, 3, 11, 17, 5, 9, 13, 2, 16, 8, 4, 12, 18, 6, 10, 14],
					});
				}
			} catch (error) {
				console.error('ScorecardScreen: Error loading scorecard:', error);
			} finally {
				setLoading(false);
			}
		};

		loadScorecard();
	}, [id]);

	if (loading) {
		return (
			<SafeAreaView style={styles.container}>
				<LinearGradient colors={theme.gradients.hero} style={styles.gradientContainer}>
					<View style={styles.loadingContainer}>
						<Text style={styles.loadingText}>Loading scorecard...</Text>
					</View>
				</LinearGradient>
			</SafeAreaView>
		);
	}

	if (!card) {
		return (
			<SafeAreaView style={styles.container}>
				<LinearGradient colors={theme.gradients.hero} style={styles.gradientContainer}>
					<View style={styles.errorContainer}>
						<Text style={styles.errorText}>Scorecard not found</Text>
					</View>
				</LinearGradient>
			</SafeAreaView>
		);
	}

	const isMultiPlayer = card.players && card.players.length > 1;
	const currentPlayer = isMultiPlayer ? card.players[selectedPlayer] : null;
	
	// Get scores for current player or single player
	const getPlayerScores = () => {
		console.log('getPlayerScores - isMultiPlayer:', isMultiPlayer);
		console.log('getPlayerScores - currentPlayer:', currentPlayer);
		console.log('getPlayerScores - card.scores:', card.scores);
		
		if (isMultiPlayer && currentPlayer) {
			const playerScores = card.scores[currentPlayer] || [];
			console.log('getPlayerScores - playerScores for', currentPlayer, ':', playerScores);
			return playerScores;
		} else if (card.scores && Array.isArray(card.scores)) {
			console.log('getPlayerScores - single player scores:', card.scores);
			return card.scores; // Single player format
		}
		console.log('getPlayerScores - returning empty array');
		return [];
	};

	const playerScores = getPlayerScores();
	
	// Get par values
	const getParValues = () => {
		if (card.par && Array.isArray(card.par)) {
			return card.par;
		}
		// Default par values if not specified
		return Array(playerScores.length).fill(5);
	};

	const parValues = getParValues();

	const getScoreColor = (score, par) => {
		if (score === par) return theme.colors.text; // Par
		if (score === par - 1) return '#4CAF50'; // Birdie
		if (score === par - 2) return '#2196F3'; // Eagle
		if (score === par + 1) return '#FF9800'; // Bogey
		if (score === par + 2) return '#F44336'; // Double bogey
		return theme.colors.text;
	};

	const getScoreSymbol = (score, par) => {
    if (score === par - 2) return <MaterialCommunityIcons name="golf" size={16} color="#2196F3" />; // Eagle
    if (score === par - 1) return <MaterialCommunityIcons name="bird" size={16} color="#4CAF50" />; // Birdie
    if (score === par) return <MaterialCommunityIcons name="flag" size={16} color={theme.colors.text} />; // Par
    if (score === par + 1) return <MaterialCommunityIcons name="plus" size={16} color="#FF9800" />; // Bogey
    if (score === par + 2) return <MaterialCommunityIcons name="plus" size={16} color="#F44336" />; // Double bogey
		return null;
	};

	const calculateStats = () => {
		const birdies = playerScores.filter((score, index) => score === parValues[index] - 1).length;
		const pars = playerScores.filter((score, index) => score === parValues[index]).length;
		const bogeys = playerScores.filter((score, index) => score === parValues[index] + 1).length;
		const eagles = playerScores.filter((score, index) => score === parValues[index] - 2).length;
		
		return { birdies, pars, bogeys, eagles };
	};

	const getPlayerTotal = () => {
		console.log('getPlayerTotal - isMultiPlayer:', isMultiPlayer);
		console.log('getPlayerTotal - currentPlayer:', currentPlayer);
		console.log('getPlayerTotal - card.totals:', card.totals);
		
		if (isMultiPlayer && currentPlayer && card.totals) {
			const total = card.totals[currentPlayer] || 0;
			console.log('getPlayerTotal - total for', currentPlayer, ':', total);
			return total;
		} else if (card.total) {
			console.log('getPlayerTotal - single player total:', card.total);
			return card.total;
		}
		const calculatedTotal = playerScores.reduce((sum, score) => sum + (score || 0), 0);
		console.log('getPlayerTotal - calculated total:', calculatedTotal);
		return calculatedTotal;
	};

	const getParTotal = () => {
		return parValues.reduce((sum, par) => sum + par, 0);
	};

	const stats = calculateStats();
	const playerTotal = getPlayerTotal();
	const parTotal = getParTotal();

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
						<Text style={styles.courseName}>{card.courseName}</Text>
						<Text style={styles.date}>{card.date}</Text>
						{isMultiPlayer && (
                            <Text style={styles.playerCount}>
                                <MaterialCommunityIcons name="account-group" size={16} color={theme.colors.muted} style={styles.playerCountIcon} />
								{card.players.length} Players
							</Text>
						)}
					</View>

					{/* Player Selection (Multi-player only) */}
					{isMultiPlayer && (
						<View style={styles.playerSelection}>
							<Text style={styles.playerSelectionTitle}>Select Player:</Text>
							<ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.playerScroll}>
								{card.players.map((player, index) => (
									<TouchableOpacity
										key={player}
										style={[
											styles.playerButton,
											selectedPlayer === index && styles.playerButtonActive
										]}
										onPress={() => {
											console.log('Player selected:', player, 'index:', index);
											setSelectedPlayer(index);
										}}
									>
										<Text style={[
											styles.playerButtonText,
											selectedPlayer === index && styles.playerButtonTextActive
										]}>
											{player}
										</Text>
									</TouchableOpacity>
								))}
							</ScrollView>
						</View>
					)}

					{/* Current Player Info */}
					{isMultiPlayer && (
						<View style={styles.currentPlayerInfo}>
							<Text style={styles.currentPlayerName}>{currentPlayer}</Text>
							<Text style={styles.currentPlayerTotal}>Total: {playerTotal}</Text>
						</View>
					)}

					{/* Stats Summary */}
					<View style={styles.statsContainer}>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>{stats.eagles}</Text>
							<Text style={styles.statLabel}>Eagles</Text>
						</View>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>{stats.birdies}</Text>
							<Text style={styles.statLabel}>Birdies</Text>
						</View>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>{stats.pars}</Text>
							<Text style={styles.statLabel}>Pars</Text>
						</View>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>{stats.bogeys}</Text>
							<Text style={styles.statLabel}>Bogeys</Text>
						</View>
					</View>

					{/* Scorecard Grid */}
					<View style={styles.scorecardContainer}>
						<LinearGradient colors={theme.gradients.card} style={styles.scorecard}>
							{/* Header Row */}
							<View style={styles.headerRow}>
								<Text style={styles.headerCell}>Hole</Text>
								<Text style={styles.headerCell}>Par</Text>
								<Text style={styles.headerCell}>Score</Text>
								<Text style={styles.headerCell}>Result</Text>
							</View>

							{/* Score Rows */}
							{playerScores.map((score, index) => (
								<View key={index} style={styles.scoreRow}>
									<Text style={styles.holeNumber}>{index + 1}</Text>
									<Text style={styles.parValue}>{parValues[index]}</Text>
									<Text style={[styles.scoreValue, { color: getScoreColor(score, parValues[index]) }]}>
										{score}
									</Text>
									<View style={styles.resultSymbol}>
										{getScoreSymbol(score, parValues[index])}
									</View>
								</View>
							))}

							{/* Total Row */}
							<View style={styles.totalRow}>
								<Text style={styles.totalLabel}>Total</Text>
								<Text style={styles.totalPar}>{parTotal}</Text>
								<Text style={[styles.totalScore, { 
									color: playerTotal === parTotal ? theme.colors.text : 
										   playerTotal < parTotal ? '#4CAF50' : '#F44336'
								}]}>
									{playerTotal}
								</Text>
								<Text style={styles.totalDiff}>
									{playerTotal === parTotal ? 'E' :
									 playerTotal < parTotal ? `-${parTotal - playerTotal}` :
									 `+${playerTotal - parTotal}`}
								</Text>
							</View>
						</LinearGradient>
					</View>

					{/* Multi-player Summary */}
					{isMultiPlayer && (
						<View style={styles.multiPlayerSummary}>
							<Text style={styles.summaryTitle}>All Players Summary</Text>
							<LinearGradient colors={theme.gradients.card} style={styles.summaryCard}>
								{card.players.map((player, index) => {
									const total = card.totals ? card.totals[player] : 0;
									const isCurrentPlayer = index === selectedPlayer;
									return (
										<View key={player} style={[
											styles.playerSummaryRow,
											isCurrentPlayer && styles.playerSummaryRowActive
										]}>
											<Text style={[
												styles.playerSummaryName,
												isCurrentPlayer && styles.playerSummaryNameActive
											]}>
												{player}
											</Text>
											<Text style={[
												styles.playerSummaryTotal,
												isCurrentPlayer && styles.playerSummaryTotalActive
											]}>
												{total}
											</Text>
										</View>
									);
								})}
							</LinearGradient>
						</View>
					)}

					{/* Performance Summary */}
					<View style={styles.summaryContainer}>
						<Text style={styles.summaryTitle}>Round Summary</Text>
						<View style={styles.summaryStats}>
							<View style={styles.summaryItem}>
								<Text style={styles.summaryLabel}>Score to Par</Text>
								<Text style={[styles.summaryValue, {
									color: playerTotal === parTotal ? theme.colors.text :
										   playerTotal < parTotal ? '#4CAF50' : '#F44336'
								}]}>
									{playerTotal === parTotal ? 'Even' :
									 playerTotal < parTotal ? `${parTotal - playerTotal} under` :
									 `${playerTotal - parTotal} over`}
								</Text>
							</View>
							<View style={styles.summaryItem}>
								<Text style={styles.summaryLabel}>Holes Played</Text>
								<Text style={styles.summaryValue}>{playerScores.length}</Text>
							</View>
							<View style={styles.summaryItem}>
								<Text style={styles.summaryLabel}>Average Score</Text>
								<Text style={styles.summaryValue}>
									{playerScores.length > 0 ? (playerTotal / playerScores.length).toFixed(1) : '0'}
								</Text>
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
		alignItems: 'center',
		marginBottom: 24,
	},
	courseName: {
		fontSize: 24,
		fontWeight: '800',
		color: theme.colors.text,
		marginBottom: 8,
		textAlign: 'center',
	},
	date: {
		fontSize: 16,
		fontWeight: '500',
		color: theme.colors.muted,
		marginBottom: 4,
	},
	playerCount: {
		fontSize: 14,
		fontWeight: '500',
		color: theme.colors.muted,
		flexDirection: 'row',
		alignItems: 'center',
	},
	playerCountIcon: {
		marginRight: 4,
	},
	
	// Player Selection
	playerSelection: {
		marginBottom: 20,
	},
	playerSelectionTitle: {
		fontSize: 16,
		fontWeight: '600',
		color: theme.colors.text,
		marginBottom: 12,
	},
	playerScroll: {
		flexDirection: 'row',
	},
	playerButton: {
		backgroundColor: theme.colors.buttonBg,
		borderRadius: 20,
		paddingHorizontal: 16,
		paddingVertical: 8,
		marginRight: 8,
		borderWidth: 1,
		borderColor: 'rgba(45, 90, 39, 0.2)',
	},
	playerButtonActive: {
		backgroundColor: theme.colors.primary,
	},
	playerButtonText: {
		fontSize: 14,
		fontWeight: '600',
		color: theme.colors.text,
	},
	playerButtonTextActive: {
		color: '#FFFFFF',
	},
	
	// Current Player Info
	currentPlayerInfo: {
		backgroundColor: theme.colors.cardBg,
		borderRadius: 12,
		padding: 16,
		marginBottom: 20,
		alignItems: 'center',
		elevation: 2,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.1,
		shadowRadius: 3,
	},
	currentPlayerName: {
		fontSize: 20,
		fontWeight: '700',
		color: theme.colors.text,
		marginBottom: 4,
	},
	currentPlayerTotal: {
		fontSize: 18,
		fontWeight: '600',
		color: theme.colors.brand,
	},
	
	// Stats
	statsContainer: {
		flexDirection: 'row',
		justifyContent: 'space-around',
		marginBottom: 24,
		backgroundColor: theme.colors.cardBg,
		borderRadius: 16,
		paddingVertical: 20,
		elevation: 4,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 6,
	},
	statItem: {
		alignItems: 'center',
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
	},
	
	// Scorecard
	scorecardContainer: {
		marginBottom: 24,
	},
	scorecard: {
		borderRadius: 16,
		padding: 20,
		elevation: 4,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 6,
	},
	headerRow: {
		flexDirection: 'row',
		marginBottom: 16,
		paddingBottom: 12,
		borderBottomWidth: 2,
		borderBottomColor: theme.colors.brand,
	},
	headerCell: {
		flex: 1,
		fontSize: 16,
		fontWeight: '700',
		color: theme.colors.text,
		textAlign: 'center',
	},
	scoreRow: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 8,
		borderBottomWidth: 1,
		borderBottomColor: 'rgba(45, 90, 39, 0.1)',
	},
	holeNumber: {
		flex: 1,
		fontSize: 16,
		fontWeight: '600',
		color: theme.colors.text,
		textAlign: 'center',
	},
	parValue: {
		flex: 1,
		fontSize: 16,
		fontWeight: '500',
		color: theme.colors.muted,
		textAlign: 'center',
	},
	scoreValue: {
		flex: 1,
		fontSize: 18,
		fontWeight: '700',
		textAlign: 'center',
	},
	resultSymbol: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
	},
	totalRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginTop: 16,
		paddingTop: 16,
		borderTopWidth: 2,
		borderTopColor: theme.colors.brand,
	},
	totalLabel: {
		flex: 1,
		fontSize: 18,
		fontWeight: '800',
		color: theme.colors.text,
		textAlign: 'center',
	},
	totalPar: {
		flex: 1,
		fontSize: 18,
		fontWeight: '700',
		color: theme.colors.muted,
		textAlign: 'center',
	},
	totalScore: {
		flex: 1,
		fontSize: 20,
		fontWeight: '800',
		textAlign: 'center',
	},
	totalDiff: {
		flex: 1,
		fontSize: 16,
		fontWeight: '600',
		color: theme.colors.text,
		textAlign: 'center',
	},
	
	// Multi-player Summary
	multiPlayerSummary: {
		marginBottom: 24,
	},
	summaryTitle: {
		fontSize: 20,
		fontWeight: '700',
		color: theme.colors.text,
		marginBottom: 16,
		textAlign: 'center',
	},
	summaryCard: {
		borderRadius: 16,
		padding: 20,
		elevation: 4,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 6,
	},
	playerSummaryRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingVertical: 12,
		borderBottomWidth: 1,
		borderBottomColor: 'rgba(45, 90, 39, 0.1)',
	},
	playerSummaryRowActive: {
		backgroundColor: theme.colors.buttonBg,
		borderRadius: 8,
		marginHorizontal: -8,
		paddingHorizontal: 8,
	},
	playerSummaryName: {
		fontSize: 16,
		fontWeight: '600',
		color: theme.colors.text,
	},
	playerSummaryNameActive: {
		fontWeight: '700',
		color: theme.colors.brand,
	},
	playerSummaryTotal: {
		fontSize: 18,
		fontWeight: '700',
		color: theme.colors.text,
	},
	playerSummaryTotalActive: {
		color: theme.colors.brand,
	},
	
	// Performance Summary
	summaryContainer: {
		backgroundColor: theme.colors.cardBg,
		borderRadius: 16,
		padding: 20,
		elevation: 4,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 6,
	},
	summaryStats: {
		gap: 16,
	},
	summaryItem: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingVertical: 8,
	},
	summaryLabel: {
		fontSize: 16,
		fontWeight: '500',
		color: theme.colors.muted,
	},
	summaryValue: {
		fontSize: 16,
		fontWeight: '700',
		color: theme.colors.text,
	},
	
	// Loading and Error States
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
	errorContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	errorText: {
		fontSize: 18,
		fontWeight: '500',
		color: theme.colors.muted,
	},
});