import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { COURSES } from '../data/courses';
import { COLORS } from '../utils/theme';

export default function CourseFilter({ filter, setFilter, counts }) {
  const filters = [
    { id: 'alle', label: 'Alle', icon: '🍽️', count: counts.alle },
    ...Object.values(COURSES).map((c) => ({
      id: c.id,
      label: c.label,
      icon: c.icon,
      color: c.color,
      count: counts[c.id],
    })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 4, gap: 8 }}
      style={{ marginHorizontal: -16 }}
    >
      {filters.map((f) => {
        const active = filter === f.id;
        const bg = active ? f.color || COLORS.primary : COLORS.card;
        const border = active ? f.color || COLORS.primary : COLORS.border;
        return (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 999,
              borderWidth: 1,
              backgroundColor: bg,
              borderColor: border,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ fontSize: 14 }}>{f.icon}</Text>
            <Text
              style={{
                fontFamily: 'Oswald-Bold',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: 1.2,
                color: active ? COLORS.bg : COLORS.text,
              }}
            >
              {f.label}
            </Text>
            {f.count > 0 ? (
              <Text
                style={{
                  fontFamily: 'JetBrainsMono-Regular',
                  fontSize: 10,
                  color: active ? COLORS.bg : COLORS.muted,
                  opacity: active ? 0.7 : 1,
                }}
              >
                {f.count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
