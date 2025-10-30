import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'vynce_golf_scorecards_v1';

export async function loadScorecards() {
	try {
		console.log('Loading scorecards from storage...');
		const value = await AsyncStorage.getItem(STORAGE_KEY);
		console.log('Raw storage value:', value);
		const scorecards = value ? JSON.parse(value) : [];
		console.log('Parsed scorecards:', scorecards);
		return scorecards;
	} catch (e) {
		console.error('Error loading scorecards:', e);
		return [];
	}
}

export async function saveScorecards(scorecards) {
	try {
		await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(scorecards));
	} catch (e) {
		// noop
	}
}

export async function saveCompletedRound(gameData) {
	try {
		console.log('saveCompletedRound called with:', gameData);
		const existingScorecards = await loadScorecards();
		console.log('Existing scorecards:', existingScorecards);
		
		// Create scorecard data from game data
		const scorecard = {
			id: `round_${Date.now()}`,
			courseName: gameData.courseName,
			date: gameData.startTime,
			numberOfHoles: gameData.numberOfHoles,
			players: gameData.players,
			scores: gameData.scores,
			totals: gameData.totals,
			completedAt: new Date().toISOString(),
		};
		
		console.log('Created scorecard:', scorecard);
		
		// Add to beginning of array (most recent first)
		const updatedScorecards = [scorecard, ...existingScorecards];
		
		// Keep only last 50 rounds to prevent storage bloat
		const trimmedScorecards = updatedScorecards.slice(0, 50);
		
		console.log('Saving scorecards:', trimmedScorecards);
		await saveScorecards(trimmedScorecards);
		
		// Verify it was saved
		const verifyScorecards = await loadScorecards();
		console.log('Verified saved scorecards:', verifyScorecards);
		
		return scorecard;
	} catch (e) {
		console.error('Error saving completed round:', e);
		return null;
	}
}

export async function deleteScorecard(scorecardId) {
	try {
		const existingScorecards = await loadScorecards();
		const updatedScorecards = existingScorecards.filter(card => card.id !== scorecardId);
		await saveScorecards(updatedScorecards);
		return true;
	} catch (e) {
		console.error('Error deleting scorecard:', e);
		return false;
	}
}




