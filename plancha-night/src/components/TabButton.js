import React from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { COLORS } from '../utils/theme';

export default function TabButton({ active, onPress, icon, label, badge, badgePulse }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
      }}
    >
      {active ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            marginLeft: -24,
            width: 48,
            height: 2,
            backgroundColor: COLORS.primary,
          }}
        />
      ) : null}
      <View style={{ position: 'relative' }}>
        {React.cloneElement(icon, { color: active ? COLORS.primary : COLORS.muted })}
        {badge != null ? <Badge value={badge} pulse={!!badgePulse} /> : null}
      </View>
      <Text
        style={{
          fontSize: 10,
          letterSpacing: 1.4,
          fontFamily: 'Oswald-Medium',
          color: active ? COLORS.primary : COLORS.muted,
          marginTop: 4,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function Badge({ value, pulse }) {
  const scale = useSharedValue(1);
  React.useEffect(() => {
    if (!pulse) return;
    scale.value = withRepeat(
      withTiming(1.15, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [pulse, scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: -8,
          right: -12,
          minWidth: 18,
          height: 18,
          paddingHorizontal: 4,
          backgroundColor: COLORS.primaryDark,
          borderRadius: 9,
          alignItems: 'center',
          justifyContent: 'center',
        },
        pulse ? animatedStyle : null,
      ]}
    >
      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{value}</Text>
    </Animated.View>
  );
}
