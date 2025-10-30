import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PiHouse, PiUsers, PiChartLine, PiUser } from 'react-icons/pi';
import HomeScreen from '../screens/HomeScreen';
import CommunityScreen from '../screens/CommunityScreen';
import HistoryScreen from '../screens/HistoryScreen';
import AccountScreen from '../screens/AccountScreen';
import TestScreen from '../screens/TestScreen';
import ScorecardScreen from '../screens/ScorecardScreen';
import NewGameSetupScreen from '../screens/NewGameSetupScreen';
import LiveScorecardScreen from '../screens/LiveScorecardScreen';
import { theme } from '../theme/theme';
import { StatusBar } from 'expo-status-bar';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
	return (
		<Tab.Navigator
			screenOptions={{
				tabBarStyle: { 
					backgroundColor: theme.colors.cardBg,
					borderTopWidth: 1,
					borderTopColor: 'rgba(45, 90, 39, 0.2)',
					height: 60,
					paddingBottom: 8,
					paddingTop: 8,
				},
				tabBarActiveTintColor: theme.colors.brand,
				tabBarInactiveTintColor: theme.colors.muted,
				tabBarLabelStyle: {
					fontSize: 12,
					fontWeight: '600',
				},
				headerShown: false,
			}}
		>
			<Tab.Screen 
				name="Home" 
				component={HomeScreen}
				options={{
					tabBarIcon: ({ color, size }) => (
						<PiHouse size={size} color={color} />
					),
				}}
			/>
			<Tab.Screen 
				name="Community" 
				component={CommunityScreen}
				options={{
					tabBarIcon: ({ color, size }) => (
						<PiUsers size={size} color={color} />
					),
				}}
			/>
			<Tab.Screen 
				name="History" 
				component={HistoryScreen}
				options={{
					tabBarIcon: ({ color, size }) => (
						<PiChartLine size={size} color={color} />
					),
				}}
			/>
			<Tab.Screen 
				name="Account" 
				component={AccountScreen}
				options={{
					tabBarIcon: ({ color, size }) => (
						<PiUser size={size} color={color} />
					),
				}}
			/>
		</Tab.Navigator>
	);
}

export default function RootNavigation() {
	return (
		<NavigationContainer>
			<Stack.Navigator screenOptions={{ headerShown: false }}>
				<Stack.Screen name="MainTabs" component={MainTabs} />
				<Stack.Screen 
					name="Scorecard" 
					component={ScorecardScreen}
					options={{
						headerShown: true,
						headerStyle: {
							backgroundColor: theme.colors.cardBg,
						},
						headerTintColor: theme.colors.text,
						headerTitleStyle: {
							fontWeight: '700',
						},
					}}
				/>
				<Stack.Screen 
					name="NewGameSetup" 
					component={NewGameSetupScreen}
					options={{
						headerShown: true,
						headerStyle: {
							backgroundColor: theme.colors.cardBg,
						},
						headerTintColor: theme.colors.text,
						headerTitleStyle: {
							fontWeight: '700',
						},
						title: 'New Game Setup',
					}}
				/>
				<Stack.Screen 
					name="LiveScorecard" 
					component={LiveScorecardScreen}
					options={{
						headerShown: false,
					}}
				/>
			</Stack.Navigator>
			<StatusBar style="dark" />
		</NavigationContainer>
	);
}



