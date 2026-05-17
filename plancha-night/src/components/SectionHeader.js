import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '../utils/theme';

export default function SectionHeader({ kicker, title, subtitle }) {
  return (
    <View>
      <Text
        style={{
          fontSize: 10,
          letterSpacing: 2.5,
          fontFamily: 'Oswald-Medium',
          color: COLORS.primary,
          marginBottom: 6,
          textTransform: 'uppercase',
        }}
      >
        {kicker}
      </Text>
      <Text
        style={{
          fontFamily: 'Oswald-Bold',
          fontSize: 30,
          color: COLORS.text,
          lineHeight: 34,
        }}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={{
            fontSize: 13,
            color: COLORS.muted,
            marginTop: 8,
            lineHeight: 18,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
