import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../utils/theme';

export default function CourseDivider({ course, count }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: COLORS.card,
          borderWidth: 1,
          borderColor: course.color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 16 }}>{course.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: 'Oswald-Bold',
            fontSize: 14,
            textTransform: 'uppercase',
            letterSpacing: 2,
            color: course.color,
          }}
        >
          {course.label}
        </Text>
        <Text
          style={{
            fontFamily: 'JetBrainsMono-Regular',
            fontSize: 10,
            color: COLORS.muted,
          }}
        >
          {count} Gerichte
        </Text>
      </View>
      <LinearGradient
        colors={[course.color, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ flex: 1, height: 1 }}
      />
    </View>
  );
}
