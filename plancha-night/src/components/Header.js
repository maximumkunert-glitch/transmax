import React from 'react';
import { View, Text } from 'react-native';
import { Flame } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, emberGlowShadow } from '../utils/theme';
import ResetButton from './ResetButton';

export default function Header({ showReset, onReset }) {
  const flick = useSharedValue(1);
  React.useEffect(() => {
    flick.value = withRepeat(
      withTiming(0.85, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [flick]);
  const flickerStyle = useAnimatedStyle(() => ({ opacity: flick.value }));

  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.card,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            {
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            },
            emberGlowShadow,
          ]}
        >
          <Animated.View style={flickerStyle}>
            <Flame size={20} color="#fff" />
          </Animated.View>
        </LinearGradient>
        <View>
          <Text
            style={{
              fontFamily: 'Oswald-Bold',
              fontSize: 24,
              color: COLORS.text,
              lineHeight: 26,
              letterSpacing: 0.5,
            }}
          >
            FRESSABEND
          </Text>
          <Text
            style={{
              fontSize: 10,
              textTransform: 'uppercase',
              letterSpacing: 2,
              color: COLORS.muted,
              marginTop: 2,
            }}
          >
            Beeketal BGP-a · 50-300°C
          </Text>
        </View>
      </View>
      {showReset ? <ResetButton onReset={onReset} /> : null}
    </View>
  );
}
