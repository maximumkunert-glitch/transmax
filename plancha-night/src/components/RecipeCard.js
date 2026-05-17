import React from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  Clock,
  Timer,
  Flame,
  ChevronDown,
  Plus,
  Minus,
  Users,
  Check,
  X,
  Sparkles,
} from 'lucide-react-native';
import TempBadge from './TempBadge';
import { COLORS } from '../utils/theme';
import { formatAmount } from '../utils/format';

export default function RecipeCard({
  recipe,
  selected,
  expanded,
  onToggleExpand,
  onToggleSelect,
  onChangeServings,
}) {
  const servings = selected || recipe.baseServings;
  const isSelected = !!selected;

  return (
    <View
      style={{
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: isSelected ? COLORS.primary : COLORS.border,
        backgroundColor: isSelected ? COLORS.cardSelected : COLORS.card,
      }}
    >
      <Pressable
        onPress={onToggleExpand}
        style={({ pressed }) => ({
          paddingHorizontal: 16,
          paddingVertical: 16,
          opacity: pressed ? 0.95 : 1,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <Text style={{ fontSize: 28, marginTop: 2 }}>{recipe.emoji}</Text>
          <View style={{ flex: 1, minWidth: 0 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: 'Oswald-Bold',
                  fontSize: 19,
                  color: COLORS.text,
                  lineHeight: 22,
                  flex: 1,
                }}
                numberOfLines={2}
              >
                {recipe.title}
              </Text>
              <TempBadge temp={recipe.temp} tempLevel={recipe.tempLevel} />
            </View>
            <Text
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: 1.8,
                color: COLORS.muted,
                marginTop: 4,
                fontFamily: 'Oswald-Medium',
              }}
            >
              {recipe.origin}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                marginTop: 8,
                flexWrap: 'wrap',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Clock size={12} color={COLORS.muted} />
                <Text style={iconRowText}>{recipe.prepTime}</Text>
              </View>
              {recipe.marinadeTime ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Timer size={12} color={COLORS.muted} />
                  <Text style={iconRowText}>{recipe.marinadeTime}</Text>
                </View>
              ) : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Flame size={12} color={COLORS.muted} />
                <Text style={iconRowText}>{recipe.cookTime}</Text>
              </View>
            </View>
          </View>
          <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
            <ChevronDown size={20} color={COLORS.muted} />
          </View>
        </View>
      </Pressable>

      {expanded ? <ExpandedContent recipe={recipe} /> : null}

      <View style={{ borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.bg }}>
        {isSelected ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Check size={16} color={COLORS.primary} />
              <Text
                style={{
                  fontSize: 11,
                  letterSpacing: 2,
                  fontFamily: 'Oswald-Bold',
                  color: COLORS.primary,
                  textTransform: 'uppercase',
                }}
              >
                Auf der Karte
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ServingButton onPress={() => onChangeServings(-1)}>
                <Minus size={14} color={COLORS.text} />
              </ServingButton>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 8,
                  minWidth: 60,
                  justifyContent: 'center',
                }}
              >
                <Users size={14} color={COLORS.muted} />
                <Text
                  style={{
                    fontFamily: 'JetBrainsMono-Medium',
                    fontSize: 14,
                    fontWeight: '700',
                    color: COLORS.text,
                  }}
                >
                  {servings}
                </Text>
              </View>
              <ServingButton onPress={() => onChangeServings(1)}>
                <Plus size={14} color={COLORS.text} />
              </ServingButton>
              <ServingButton onPress={onToggleSelect} style={{ marginLeft: 8 }}>
                <X size={14} color={COLORS.text} />
              </ServingButton>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={onToggleSelect}
            style={({ pressed }) => ({
              paddingHorizontal: 16,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: pressed ? COLORS.cardSelected : 'transparent',
            })}
          >
            <Plus size={16} color={COLORS.text} />
            <Text
              style={{
                fontSize: 11,
                letterSpacing: 2,
                fontFamily: 'Oswald-Bold',
                color: COLORS.text,
                textTransform: 'uppercase',
              }}
            >
              Heute kochen
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function ServingButton({ children, onPress, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: 32,
          height: 32,
          borderRadius: 4,
          backgroundColor: COLORS.border,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

function ExpandedContent({ recipe }) {
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
      }}
    >
      <View style={{ marginTop: 16 }}>
        <Text style={sectionLabel}>Zutaten · für {recipe.baseServings} Personen</Text>
        <View style={{ gap: 0 }}>
          {recipe.ingredients.map((ing, i) => (
            <View
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                paddingVertical: 6,
                borderBottomWidth: i === recipe.ingredients.length - 1 ? 0 : 1,
                borderBottomColor: COLORS.border + '80',
              }}
            >
              <Text style={{ color: COLORS.text, fontSize: 13, flex: 1 }}>{ing.name}</Text>
              <Text
                style={{
                  fontFamily: 'JetBrainsMono-Regular',
                  color: COLORS.primaryLight,
                  fontSize: 12,
                  marginLeft: 8,
                }}
              >
                {formatAmount(ing.amount, ing.unit)} {ing.unit}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ marginTop: 20 }}>
        <Text style={sectionLabel}>Zubereitung</Text>
        <View style={{ gap: 10 }}>
          {recipe.steps.map((step, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'JetBrainsMono-Regular',
                    fontSize: 10,
                    color: COLORS.muted,
                  }}
                >
                  {i + 1}
                </Text>
              </View>
              <Text style={{ flex: 1, color: COLORS.text, fontSize: 13, lineHeight: 18 }}>
                {step}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {recipe.tip ? (
        <View
          style={{
            marginTop: 20,
            padding: 12,
            backgroundColor: COLORS.bg,
            borderLeftWidth: 2,
            borderLeftColor: COLORS.primary,
            borderRadius: 4,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <Sparkles size={14} color={COLORS.primary} style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 10,
                  textTransform: 'uppercase',
                  letterSpacing: 1.8,
                  fontFamily: 'Oswald-Bold',
                  color: COLORS.primary,
                  marginBottom: 2,
                }}
              >
                Pro Tip
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: COLORS.text,
                  lineHeight: 16,
                  fontStyle: 'italic',
                }}
              >
                {recipe.tip}
              </Text>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const sectionLabel = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: 2,
  fontFamily: 'Oswald-Medium',
  color: COLORS.primary,
  marginBottom: 8,
};

const iconRowText = {
  fontFamily: 'JetBrainsMono-Regular',
  fontSize: 11,
  color: COLORS.muted,
};
