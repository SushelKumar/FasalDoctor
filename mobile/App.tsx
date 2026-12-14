import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingBox } from './src/components/CommonUI';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LanguageProvider, useLanguage } from './src/context/LanguageContext';
import { AssistantScreen } from './src/screens/AssistantScreen';
import { ConsultationDetailsScreen } from './src/screens/ConsultationDetailsScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { DiseaseDetectionScreen } from './src/screens/DiseaseDetectionScreen';
import { ExpertsScreen } from './src/screens/ExpertsScreen';
import { KnowledgeArticleScreen } from './src/screens/KnowledgeArticleScreen';
import { KnowledgeCenterScreen } from './src/screens/KnowledgeCenterScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { NewConsultationScreen } from './src/screens/NewConsultationScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { ScanHistoryScreen } from './src/screens/ScanHistoryScreen';
import { ScanResultsScreen } from './src/screens/ScanResultsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SupportRequestsScreen } from './src/screens/SupportRequestsScreen';
import { WeatherAdvisoryScreen } from './src/screens/WeatherAdvisoryScreen';
import { COLORS } from './src/theme/colors';

const AuthStack = createNativeStackNavigator();
const HomeStack = createNativeStackNavigator();
const ScanStack = createNativeStackNavigator();
const ExpertsStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const headerStyle = {
  headerStyle: { backgroundColor: COLORS.surface },
  headerTintColor: COLORS.textMain,
  headerTitleStyle: { fontWeight: '800' as const },
};

function HomeNavigator() {
  return (
    <HomeStack.Navigator screenOptions={headerStyle}>
      <HomeStack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
      <HomeStack.Screen name="ScanHistory" component={ScanHistoryScreen} options={{ title: 'Scan History' }} />
      <HomeStack.Screen name="ScanResults" component={ScanResultsScreen} options={{ title: 'Scan Results' }} />
      <HomeStack.Screen name="KnowledgeCenter" component={KnowledgeCenterScreen} options={{ title: 'Knowledge Center' }} />
      <HomeStack.Screen name="KnowledgeArticle" component={KnowledgeArticleScreen} options={{ title: 'Article' }} />
      <HomeStack.Screen name="SupportRequests" component={SupportRequestsScreen} options={{ title: 'My Requests' }} />
      <HomeStack.Screen name="ConsultationDetails" component={ConsultationDetailsScreen} options={{ title: 'Consultation' }} />
      <HomeStack.Screen name="NewConsultation" component={NewConsultationScreen} options={{ title: 'Request Expert' }} />
      <HomeStack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <HomeStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Farmer Profile' }} />
      <HomeStack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </HomeStack.Navigator>
  );
}

function ScanNavigator() {
  return (
    <ScanStack.Navigator screenOptions={headerStyle}>
      <ScanStack.Screen name="DiseaseDetection" component={DiseaseDetectionScreen} options={{ title: 'Disease Detection' }} />
      <ScanStack.Screen name="ScanResults" component={ScanResultsScreen} options={{ title: 'Detection Results' }} />
      <ScanStack.Screen name="ScanHistory" component={ScanHistoryScreen} options={{ title: 'Scan History' }} />
    </ScanStack.Navigator>
  );
}

function ExpertsNavigator() {
  return (
    <ExpertsStack.Navigator screenOptions={headerStyle}>
      <ExpertsStack.Screen name="ExpertsList" component={ExpertsScreen} options={{ title: 'Agricultural Experts' }} />
      <ExpertsStack.Screen name="NewConsultation" component={NewConsultationScreen} options={{ title: 'New Consultation' }} />
      <ExpertsStack.Screen name="SupportRequests" component={SupportRequestsScreen} options={{ title: 'My Support Requests' }} />
      <ExpertsStack.Screen name="ConsultationDetails" component={ConsultationDetailsScreen} options={{ title: 'Consultation Details' }} />
    </ExpertsStack.Navigator>
  );
}

function MainTabs() {
  const { t } = useLanguage();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
            HomeTab: 'home-outline',
            ScanTab: 'scan-outline',
            WeatherTab: 'partly-sunny-outline',
            AssistantTab: 'chatbubble-ellipses-outline',
            ExpertsTab: 'medkit-outline',
          };
          return <Ionicons name={iconMap[route.name] || 'leaf-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeNavigator} options={{ title: t('tabHome') }} />
      <Tab.Screen name="ScanTab" component={ScanNavigator} options={{ title: t('tabScan') }} />
      <Tab.Screen
        name="WeatherTab"
        component={WeatherAdvisoryScreen}
        options={{ title: t('tabWeather'), headerShown: true, ...headerStyle }}
      />
      <Tab.Screen
        name="AssistantTab"
        component={AssistantScreen}
        options={{ title: t('tabAssistant') }}
      />
      <Tab.Screen name="ExpertsTab" component={ExpertsNavigator} options={{ title: t('tabExperts') }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, bootstrapping } = useAuth();
  if (bootstrapping) {
    return <LoadingBox label="Starting FasalDoctor..." />;
  }

  return (
    <NavigationContainer>
      {user ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
