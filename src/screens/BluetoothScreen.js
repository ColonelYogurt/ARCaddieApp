import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/theme';

export default function BluetoothScreen() {
	return (
		<LinearGradient colors={theme.gradients.section} style={[styles.container, { paddingHorizontal: 16 }]}> 
			<Text style={styles.title}>Vynce Device</Text>
			<Text style={styles.subtitle}>Bluetooth placeholder</Text>
			<Text style={styles.body}>This screen will scan and connect to a Vynce device via Bluetooth and stream shot data. For now, this is a placeholder.</Text>
			<TouchableOpacity style={styles.secondaryButton}>
				<Text style={styles.secondaryButtonText}>Scan for devices</Text>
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
	subtitle: {
		color: theme.colors.muted,
		fontSize: 14,
		paddingHorizontal: 16,
		marginBottom: 8,
	},
	body: {
		color: theme.colors.text,
		fontSize: 14,
		paddingHorizontal: 16,
	},
	secondaryButton: {
		borderColor: theme.colors.brand,
		borderWidth: 1,
		marginHorizontal: 16,
		paddingVertical: 12,
		borderRadius: 10,
		alignItems: 'center',
		marginTop: 16,
	},
	secondaryButtonText: {
		color: theme.colors.brand,
		fontWeight: '700',
		fontSize: 16,
	},
});


