import React from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { Card } from '../ui/Card';

type Provider = 'strava' | 'garmin' | 'polar' | 'wahoo';

const PROVIDER_DISPLAY: Record<Provider, { name: string; color: string }> = {
  strava: { name: 'Strava', color: '#FC4C02' },
  garmin: { name: 'Garmin Connect', color: '#007CC3' },
  polar: { name: 'Polar Flow', color: '#D32F2F' },
  wahoo: { name: 'Wahoo', color: '#1A73E8' },
};

interface ConnectionCardProps {
  provider: Provider;
  isConnected: boolean;
  onToggle: (value: boolean) => void;
  lastSyncedAt?: string | null;
}

function formatLastSync(dateString: string | null | undefined): string {
  if (!dateString) return 'Never synced';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function ConnectionCard({
  provider,
  isConnected,
  onToggle,
  lastSyncedAt,
}: ConnectionCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const providerInfo = PROVIDER_DISPLAY[provider];

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.logoPlaceholder}>
          <View
            style={[
              styles.logoCircle,
              { backgroundColor: providerInfo.color + '1A' },
            ]}
          >
            <Text
              style={[styles.logoInitial, { color: providerInfo.color }]}
            >
              {providerInfo.name.charAt(0)}
            </Text>
          </View>
        </View>
        <View style={styles.info}>
          <Text
            style={[
              styles.providerName,
              { color: isDark ? '#FFFFFF' : '#1C1C1E' },
            ]}
          >
            {providerInfo.name}
          </Text>
          <Text
            style={[
              styles.syncInfo,
              { color: isDark ? '#8E8E93' : '#94A3B8' },
            ]}
          >
            {isConnected
              ? `Last sync: ${formatLastSync(lastSyncedAt)}`
              : 'Not connected'}
          </Text>
        </View>
        <Switch
          value={isConnected}
          onValueChange={onToggle}
          trackColor={{
            false: isDark ? '#48484A' : '#E2E8F0',
            true: providerInfo.color + '80',
          }}
          thumbColor={isConnected ? providerInfo.color : '#FFFFFF'}
          accessibilityLabel={`Toggle ${providerInfo.name} connection`}
          accessibilityRole="switch"
          accessibilityState={{ checked: isConnected }}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoPlaceholder: {
    marginRight: 12,
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInitial: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 18,
  },
  info: {
    flex: 1,
  },
  providerName: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 15,
  },
  syncInfo: {
    fontFamily: 'PlusJakartaSans-Regular',
    fontSize: 13,
    marginTop: 2,
  },
});
