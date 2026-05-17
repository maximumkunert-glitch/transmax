import React from 'react';
import { View, Text } from 'react-native';
import { Thermometer } from 'lucide-react-native';
import { getTempLevel } from '../data/tempLevels';

export default function TempBadge({ temp, tempLevel, size = 'sm' }) {
  const level = getTempLevel(tempLevel);
  const isMd = size === 'md';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: isMd ? 8 : 6,
        paddingVertical: isMd ? 4 : 2,
        borderRadius: 4,
        backgroundColor: `${level.color}20`,
        borderWidth: 1,
        borderColor: `${level.color}50`,
        alignSelf: 'flex-start',
      }}
    >
      <Thermometer size={isMd ? 13 : 12} color={level.color} />
      <Text
        style={{
          color: level.color,
          fontFamily: 'JetBrainsMono-Medium',
          fontSize: isMd ? 11 : 10,
          fontWeight: '700',
        }}
      >
        {temp}°C
      </Text>
    </View>
  );
}
