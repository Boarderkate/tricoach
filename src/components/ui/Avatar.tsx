import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type ViewStyle,
} from 'react-native';

type AvatarSize = 'sm' | 'md' | 'lg';

const SIZE_MAP: Record<AvatarSize, number> = {
  sm: 32,
  md: 48,
  lg: 64,
};

const FONT_SIZE_MAP: Record<AvatarSize, number> = {
  sm: 12,
  md: 18,
  lg: 24,
};

interface AvatarProps {
  imageUrl?: string | null;
  firstName: string;
  lastName: string;
  size?: AvatarSize;
  showBorder?: boolean;
  style?: ViewStyle;
}

export function Avatar({
  imageUrl,
  firstName,
  lastName,
  size = 'md',
  showBorder = false,
  style,
}: AvatarProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [imageError, setImageError] = useState(false);
  const dimension = SIZE_MAP[size];
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const containerStyle: ViewStyle[] = [
    {
      width: dimension,
      height: dimension,
      borderRadius: dimension / 2,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? '#2C2C2E' : '#E2E8F0',
    },
    showBorder && {
      borderWidth: 2,
      borderColor: isDark ? '#3A3A3C' : '#FFFFFF',
    },
    style ?? {},
  ];

  const showImage = imageUrl && !imageError;

  return (
    <View
      style={containerStyle}
      accessibilityLabel={`Avatar for ${firstName} ${lastName}`}
    >
      {showImage ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: dimension, height: dimension }}
          onError={() => setImageError(true)}
        />
      ) : (
        <Text
          style={[
            styles.initials,
            {
              fontSize: FONT_SIZE_MAP[size],
              color: isDark ? '#A1A1AA' : '#64748B',
            },
          ]}
        >
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  initials: {
    fontFamily: 'PlusJakartaSans-Bold',
  },
});
