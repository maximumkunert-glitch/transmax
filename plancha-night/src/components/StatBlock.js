import React from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { COLORS } from '../utils/theme';

export default function StatBlock({ label, count, color, pulse }) {
  const glow = useSharedValue(0.5);
  React.useEffect(() => {
    if (!pulse) return;
    glow.value = withRepeat(
      withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
  }, [pulse, glow]);
  const pulseStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
    shadowRadius: 12 * (1 - glow.value + 0.5),
  }));

  return (
    <Animated.View
      style={[
        {
          flex: 1,
          backgroundColor: COLORS.card,
          borderWidth: 1,
          borderColor: pulse ? color : COLORS.border,
          borderRadius: 8,
          padding: 12,
          alignItems: 'center',
          shadowColor: color,
          shadowOffset: { width: 0, height: 0 },
          elevation: pulse ? 6 : 0,
        },
        pulse ? pulseStyle : null,
      ]}
    >
      <Text
        style={{
          fontFamily: 'Oswald-Bold',
          fontSize: 28,
          lineHeight: 30,
          color,
        }}
      >
        {count}
      </Text>
      <Text
        style={{
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 1.8,
          fontFamily: 'Oswald-Medium',
          color: COLORS.muted,
          marginTop: 6,
        }}
      >
        {label}
      </Text>
    </Animated.View>
  );
}
