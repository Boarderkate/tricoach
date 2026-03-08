import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  type ViewStyle,
  type TextStyle,
} from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const SIZE_CONFIG: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 36, paddingHorizontal: 12, fontSize: 13 },
  md: { height: 44, paddingHorizontal: 20, fontSize: 15 },
  lg: { height: 52, paddingHorizontal: 28, fontSize: 17 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const sizeConfig = SIZE_CONFIG[size];

  const getContainerStyle = (pressed: boolean): ViewStyle[] => {
    const base: ViewStyle = {
      height: sizeConfig.height,
      paddingHorizontal: sizeConfig.paddingHorizontal,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
    };

    switch (variant) {
      case 'primary':
        return [base, { backgroundColor: isDark ? '#FFFFFF' : '#1C1C1E' }];
      case 'secondary':
        return [
          base,
          {
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderColor: isDark ? '#FFFFFF' : '#1C1C1E',
          },
        ];
      case 'ghost':
        return [base, { backgroundColor: 'transparent' }];
    }
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontFamily: 'PlusJakartaSans-Bold',
      fontSize: sizeConfig.fontSize,
    };

    switch (variant) {
      case 'primary':
        return { ...base, color: isDark ? '#1C1C1E' : '#FFFFFF' };
      case 'secondary':
        return { ...base, color: isDark ? '#FFFFFF' : '#1C1C1E' };
      case 'ghost':
        return { ...base, color: isDark ? '#FFFFFF' : '#1C1C1E' };
    }
  };

  const indicatorColor = variant === 'primary'
    ? (isDark ? '#1C1C1E' : '#FFFFFF')
    : (isDark ? '#FFFFFF' : '#1C1C1E');

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      style={({ pressed }) => getContainerStyle(pressed)}
    >
      {loading ? (
        <ActivityIndicator size="small" color={indicatorColor} />
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </Pressable>
  );
}
