import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { RotateCcw, X } from 'lucide-react-native';
import { COLORS } from '../utils/theme';

export default function ResetButton({ onReset }) {
  const [confirm, setConfirm] = useState(false);

  if (confirm) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Pressable
          onPress={() => {
            onReset();
            setConfirm(false);
          }}
          style={({ pressed }) => ({
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: COLORS.primaryDark,
            borderRadius: 4,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text
            style={{
              color: '#fff',
              fontFamily: 'Oswald-Bold',
              fontSize: 11,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            Reset!
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setConfirm(false)}
          style={({ pressed }) => ({
            width: 28,
            height: 28,
            borderRadius: 4,
            backgroundColor: COLORS.border,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <X size={14} color={COLORS.text} />
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => setConfirm(true)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 4,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <RotateCcw size={12} color={COLORS.muted} />
      <Text
        style={{
          fontSize: 10,
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          fontFamily: 'Oswald-Medium',
          color: COLORS.muted,
        }}
      >
        Neuer Abend
      </Text>
    </Pressable>
  );
}
