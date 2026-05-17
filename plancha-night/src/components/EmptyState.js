import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '../utils/theme';

export default function EmptyState({ icon, title, message }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: COLORS.card,
          borderWidth: 1,
          borderColor: COLORS.border,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          fontFamily: 'Oswald-Bold',
          fontSize: 18,
          color: COLORS.text,
          marginBottom: 4,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: COLORS.muted,
          textAlign: 'center',
          maxWidth: 280,
          lineHeight: 20,
        }}
      >
        {message}
      </Text>
    </View>
  );
}
