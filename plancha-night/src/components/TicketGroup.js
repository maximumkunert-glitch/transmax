import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { CircleDot, Trash2 } from 'lucide-react-native';
import TempBadge from './TempBadge';
import { COURSES } from '../data/courses';
import { COLORS, emberGlowShadow } from '../utils/theme';

export default function TicketGroup({
  label,
  color,
  tickets,
  onCycle,
  onRemove,
  recipes,
  isCooking,
  isDone,
}) {
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginBottom: 8,
          paddingHorizontal: 4,
        }}
      >
        <CircleDot size={12} color={color} />
        <Text
          style={{
            fontFamily: 'Oswald-Bold',
            fontSize: 12,
            textTransform: 'uppercase',
            letterSpacing: 2,
            color,
          }}
        >
          {label}
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border, marginLeft: 4 }} />
        <Text style={{ fontFamily: 'JetBrainsMono-Regular', fontSize: 10, color: COLORS.muted }}>
          {tickets.length}
        </Text>
      </View>
      <View style={{ gap: 8 }}>
        {tickets.map((t) => {
          const recipe = recipes.find((r) => r.id === t.recipeId);
          const course = recipe ? COURSES[recipe.course] : null;
          return (
            <Pressable
              key={t.id}
              onPress={() => onCycle(t.id)}
              style={({ pressed }) => [
                {
                  borderRadius: 8,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: isCooking ? COLORS.primary : COLORS.border,
                  backgroundColor: isCooking ? COLORS.cardSelected : COLORS.card,
                  opacity: isDone ? 0.5 : pressed ? 0.95 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
                isCooking ? emberGlowShadow : null,
              ]}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 16,
                }}
              >
                <Text style={{ fontSize: 28 }}>{recipe?.emoji || '🍽️'}</Text>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={{
                      fontFamily: 'Oswald-Bold',
                      fontSize: 15,
                      color: COLORS.text,
                      lineHeight: 17,
                    }}
                  >
                    {t.person}
                  </Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 4,
                      flexWrap: 'wrap',
                    }}
                  >
                    {course ? (
                      <View
                        style={{
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 4,
                          backgroundColor: `${course.color}20`,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 9,
                            textTransform: 'uppercase',
                            letterSpacing: 1.4,
                            fontFamily: 'Oswald-Bold',
                            color: course.color,
                          }}
                        >
                          {course.short}
                        </Text>
                      </View>
                    ) : null}
                    {recipe ? <TempBadge temp={recipe.temp} tempLevel={recipe.tempLevel} /> : null}
                  </View>
                  <Text
                    style={{
                      fontSize: 12,
                      marginTop: 4,
                      color: isDone ? COLORS.muted : COLORS.primaryLight,
                      textDecorationLine: isDone ? 'line-through' : 'none',
                      fontWeight: '500',
                    }}
                    numberOfLines={1}
                  >
                    {recipe?.title || '?'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => onRemove(t.id)}
                  hitSlop={6}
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
                  <Trash2 size={14} color={COLORS.muted} />
                </Pressable>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
