import React from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/theme';
import { loadScorecards, saveScorecards } from '../storage/scorecards';

export default function NewRoundScreen({ navigation }) {
	const [courseName, setCourseName] = React.useState('');
	const [holes, setHoles] = React.useState(Array.from({ length: 18 }, () => ''));

	const save = async () => {
		const scores = holes.map((v) => Number.parseInt(v || '0', 10) || 0);
		const total = scores.reduce((a, b) => a + b, 0);
		const newCard = {
			id: String(Date.now()),
			courseName,
			date: new Date().toLocaleDateString(),
			scores,
			total,
		};
		const list = await loadScorecards();
		const updated = [newCard, ...list];
		await saveScorecards(updated);
		navigation.navigate('Scorecard', { id: newCard.id });
	};

	return (
		<LinearGradient colors={theme.gradients.hero} style={[styles.container, { paddingHorizontal: 16 }]}> 
			<Text style={styles.title}>New Round</Text>
			<TextInput
				placeholder="Course name"
				placeholderTextColor={theme.colors.muted}
				value={courseName}
				onChangeText={setCourseName}
				style={styles.input}
			/>
			<FlatList
				data={holes}
				keyExtractor={(_, idx) => String(idx)}
				renderItem={({ item, index }) => (
					<View style={styles.row}>
						<Text style={styles.holeLabel}>Hole {index + 1}</Text>
						<TextInput
							keyboardType="numeric"
							value={String(item)}
							onChangeText={(t) => {
								const next = [...holes];
								next[index] = t.replace(/[^0-9]/g, '');
								setHoles(next);
							}}
							style={[styles.input, { flex: 0, width: 80, textAlign: 'center' }]}
						/>
					</View>
				)}
			/>
			<TouchableOpacity style={styles.primaryButton} onPress={save}>
				<Text style={styles.primaryButtonText}>Save Round</Text>
			</TouchableOpacity>
		</LinearGradient>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: 'stretch',
		justifyContent: 'flex-start',
	},
	title: {
		color: theme.colors.text,
		fontSize: 28,
		fontWeight: '800',
		padding: 16,
	},
	input: {
		backgroundColor: theme.colors.accent,
		color: theme.colors.text,
		paddingHorizontal: 12,
		paddingVertical: 10,
		borderRadius: 10,
		marginBottom: 12,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingVertical: 8,
	},
	holeLabel: {
		color: theme.colors.text,
		fontSize: 16,
	},
	primaryButton: {
		backgroundColor: theme.colors.brand,
		marginHorizontal: 16,
		paddingVertical: 14,
		borderRadius: 10,
		alignItems: 'center',
		marginBottom: 16,
	},
	primaryButtonText: {
		color: '#001018',
		fontWeight: '800',
		fontSize: 16,
	},
});


