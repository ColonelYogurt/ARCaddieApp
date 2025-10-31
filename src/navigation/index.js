import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import HomeScreen from '../screens/HomeScreen';
import CommunityScreen from '../screens/CommunityScreen';
import HistoryScreen from '../screens/HistoryScreen';
import AccountScreen from '../screens/AccountScreen';
import TestScreen from '../screens/TestScreen';
import LibraryScreen from '../screens/LibraryScreen';
import ScorecardScreen from '../screens/ScorecardScreen';
import NewGameSetupScreen from '../screens/NewGameSetupScreen';
import LiveScorecardScreen from '../screens/LiveScorecardScreen';
import ImportFromDeviceScreen from '../screens/ImportFromDeviceScreen';
import VideoPlayerScreen from '../screens/VideoPlayerScreen';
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
                        <Ionicons name="home-outline" size={size} color={color} />
                    ),
                }}
			/>
			<Tab.Screen 
				name="Community" 
				component={CommunityScreen}
            options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="people-outline" size={size} color={color} />
                    ),
                }}
			/>
			<Tab.Screen 
				name="History" 
				component={HistoryScreen}
            options={{
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="stats-chart-outline" size={size} color={color} />
					),
                }}
			/>
			<Tab.Screen 
				name="Library" 
				component={LibraryScreen}
				options={{
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="albums-outline" size={size} color={color} />
					),
				}}
			/>
			<Tab.Screen 
				name="Account" 
				component={AccountScreen}
            options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="person-outline" size={size} color={color} />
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
				<Stack.Screen 
					name="ImportFromDevice" 
					component={ImportFromDeviceScreen}
					options={{
						headerShown: true,
						headerStyle: {
							backgroundColor: theme.colors.cardBg,
						},
						headerTintColor: theme.colors.text,
						headerTitleStyle: {
							fontWeight: '700',
						},
						title: 'Import from Device',
					}}
				/>
				<Stack.Screen 
					name="VideoPlayer" 
					component={VideoPlayerScreen}
					options={{
						headerShown: false,
					}}
				/>
			</Stack.Navigator>
			<StatusBar style="dark" />
		</NavigationContainer>
	);
}



