import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type ViewStyle,
} from 'react-native';

interface ChipProps {
  label: string;
  color?: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  color = '#3B82F6',
  selected = false,
  onPress,
  icon,
  style,
  accessibilityLabel,
}: ChipProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const bgColor = selected
    ? color + (isDark ? '40' : '20')
    : isDark
      ? '#2C2C2E'
      : '#F1F5F9';

  const textColor = selected
    ? color
    : isDark
      ? '#A1A1AA'
      : '#64748B';

  const borderColor = selected ? color : 'transparent';

  const content = (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: selected ? 1 : 0,
        },
        style,
      ]}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  iconContainer: {
    marginRight: 4,
  },
  label: {
    fontFamily: 'PlusJakartaSans-Regular',
    fontSize: 13,
  },
  pressed: {
    opacity: 0.8,
  },
});
