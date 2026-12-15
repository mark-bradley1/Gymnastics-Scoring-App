import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { api, setCredentials } from './src/api';
import { AuthContext } from './src/AuthContext';
import { clearCredentials, loadCredentials, saveCredentials } from './src/session';
import { colors, headerOptions, styles } from './src/styles';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import MeetsScreen from './src/screens/MeetsScreen';
import MeetFormScreen from './src/screens/MeetFormScreen';
import MeetDetailScreen from './src/screens/MeetDetailScreen';
import GymnastsScreen from './src/screens/GymnastsScreen';
import GymnastFormScreen from './src/screens/GymnastFormScreen';
import GymnastDetailScreen from './src/screens/GymnastDetailScreen';
import GymsScreen from './src/screens/GymsScreen';
import GymFormScreen from './src/screens/GymFormScreen';
import GymDetailScreen from './src/screens/GymDetailScreen';
import EnterScoreScreen from './src/screens/EnterScoreScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import AccountsScreen from './src/screens/AccountsScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';

const Stack = createNativeStackNavigator();

// Button in the header of every signed-in screen that returns to the Home screen.
function HomeButton() {
  const navigation = useNavigation();
  return (
    <Pressable
      onPress={() => navigation.navigate('Home')}
      hitSlop={8}
      accessibilityLabel="Go to Home"
      style={{ paddingHorizontal: 8 }}
    >
      <Ionicons name="home-outline" size={22} color={colors.primary} />
    </Pressable>
  );
}

const signedInHeaderOptions = { ...headerOptions, headerRight: () => <HomeButton /> };

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Sign in automatically if the parent logged in before
  useEffect(() => {
    (async () => {
      try {
        const creds = await loadCredentials();
        if (creds) {
          setCredentials(creds);
          setUser(await api.me());
        }
      } catch (e) {
        setCredentials(null);
        await clearCredentials();
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  // Throws if the email or password is wrong, so the login screen can show the error
  const signIn = async (creds) => {
    setCredentials(creds);
    try {
      const me = await api.me();
      await saveCredentials(creds);
      setUser(me);
    } catch (e) {
      setCredentials(null);
      throw e;
    }
  };

  const signOut = async () => {
    setCredentials(null);
    await clearCredentials();
    setUser(null);
  };

  const auth = useMemo(() => ({ user, signOut }), [user]);

  if (checking) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={auth}>
      <NavigationContainer>
        <StatusBar style="dark" />
        {user ? (
          <Stack.Navigator initialRouteName="Home" screenOptions={signedInHeaderOptions}>
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home', headerRight: () => null }} />
            <Stack.Screen name="Meets" component={MeetsScreen} />
            <Stack.Screen name="MeetForm" component={MeetFormScreen} />
            <Stack.Screen name="MeetDetail" component={MeetDetailScreen} options={{ title: 'Meet' }} />
            <Stack.Screen name="Gymnasts" component={GymnastsScreen} />
            <Stack.Screen name="GymnastForm" component={GymnastFormScreen} />
            <Stack.Screen name="GymnastDetail" component={GymnastDetailScreen} options={{ title: 'Gymnast' }} />
            <Stack.Screen name="Gyms" component={GymsScreen} options={{ title: 'Gyms' }} />
            <Stack.Screen name="GymDetail" component={GymDetailScreen} options={{ title: 'Gym' }} />
            <Stack.Screen name="GymForm" component={GymFormScreen} />
            <Stack.Screen name="EnterScore" component={EnterScoreScreen} options={{ title: 'Enter Scores' }} />
            <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Results' }} />
            <Stack.Screen name="Accounts" component={AccountsScreen} options={{ title: 'Accounts' }} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Change password' }} />
          </Stack.Navigator>
        ) : (
          <Stack.Navigator screenOptions={headerOptions}>
            <Stack.Screen name="Login" options={{ headerShown: false }}>
              {() => <LoginScreen onSignIn={signIn} />}
            </Stack.Screen>
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
