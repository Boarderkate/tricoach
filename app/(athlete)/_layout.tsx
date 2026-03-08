import { Tabs } from 'expo-router';
import { useColorScheme, StyleSheet } from 'react-native';
import { Calendar, BarChart3, Activity, User } from 'lucide-react-native';

const LABELS = {
  calendar: 'Calendrier',
  week: 'Ma Semaine',
  activity: 'Activité',
  profile: 'Profil',
} as const;

const ACTIVE_TINT = '#0EA5E9';
const INACTIVE_TINT = '#9CA3AF';

export default function AthleteLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE_TINT,
        tabBarInactiveTintColor: INACTIVE_TINT,
        tabBarStyle: {
          backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
          borderTopColor: isDark ? '#2C2C2E' : '#E5E7EB',
        },
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tabs.Screen
        name="calendar"
        options={{
          title: LABELS.calendar,
          tabBarIcon: ({ color, size }) => (
            <Calendar color={color} size={size} accessibilityLabel={LABELS.calendar} />
          ),
          tabBarAccessibilityLabel: LABELS.calendar,
        }}
      />
      <Tabs.Screen
        name="week"
        options={{
          title: LABELS.week,
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={size} accessibilityLabel={LABELS.week} />
          ),
          tabBarAccessibilityLabel: LABELS.week,
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: LABELS.activity,
          tabBarIcon: ({ color, size }) => (
            <Activity color={color} size={size} accessibilityLabel={LABELS.activity} />
          ),
          tabBarAccessibilityLabel: LABELS.activity,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: LABELS.profile,
          tabBarIcon: ({ color, size }) => (
            <User color={color} size={size} accessibilityLabel={LABELS.profile} />
          ),
          tabBarAccessibilityLabel: LABELS.profile,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
