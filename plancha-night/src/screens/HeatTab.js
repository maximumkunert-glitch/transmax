import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Thermometer, AlertTriangle } from 'lucide-react-native';
import SectionHeader from '../components/SectionHeader';
import TempBadge from '../components/TempBadge';
import { COURSES } from '../data/courses';
import { TEMP_LEVELS, getTempLevel } from '../data/tempLevels';
import { PHASES, BGPA_TIPS } from '../data/phases';
import { RECIPES } from '../data/recipes';
import { COLORS } from '../utils/theme';

export default function HeatTab({ session }) {
  const selectedRecipes = useMemo(() => {
    const ids = Object.keys(session.selectedRecipes);
    return RECIPES.filter((r) => ids.includes(r.id)).sort((a, b) => b.temp - a.temp);
  }, [session.selectedRecipes]);

  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
      <SectionHeader
        kicker="Beeketal BGP-a"
        title="Hitze-Guide"
        subtitle="3000W · Gusseisen · 50-300°C · Thermostat-Regler"
      />

      {/* Phase Plan */}
      <View style={{ marginTop: 24 }}>
        <Text style={h3Style}>Reihenfolge für den Abend</Text>
        <View style={{ gap: 8 }}>
          {PHASES.map((phase, i) => (
            <View
              key={phase.id}
              style={{
                backgroundColor: COLORS.card,
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 8,
                padding: 14,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 4,
                  backgroundColor: phase.color,
                }}
              />
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                <View style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: `${phase.color}25`,
                      borderWidth: 1,
                      borderColor: phase.color,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 16 }}>{phase.icon}</Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: 'JetBrainsMono-Regular',
                      fontSize: 10,
                      color: COLORS.muted,
                      marginTop: 4,
                    }}
                  >
                    {i + 1}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: 'Oswald-Bold',
                        fontSize: 15,
                        textTransform: 'uppercase',
                        letterSpacing: 1.4,
                        color: phase.color,
                      }}
                    >
                      {phase.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: 'JetBrainsMono-Regular',
                        fontSize: 10,
                        color: COLORS.muted,
                      }}
                    >
                      {phase.duration}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 12,
                      color: COLORS.text,
                      lineHeight: 17,
                      marginTop: 4,
                    }}
                  >
                    {phase.instruction}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Temperature Ladder */}
      <View style={{ marginTop: 28 }}>
        <Text style={h3Style}>Temperatur-Leiter</Text>
        <View style={{ gap: 12 }}>
          {TEMP_LEVELS.slice().reverse().map((level) => {
            const recipesAtLevel = RECIPES.filter((r) => r.tempLevel === level.id);
            const selectedAtLevel = selectedRecipes.filter((r) => r.tempLevel === level.id);
            return (
              <View
                key={level.id}
                style={{
                  backgroundColor: COLORS.card,
                  borderWidth: 1,
                  borderColor: `${level.color}50`,
                  borderRadius: 8,
                  overflow: 'hidden',
                }}
              >
                <View style={{ padding: 14, backgroundColor: `${level.color}15` }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 4,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Thermometer size={16} color={level.color} />
                      <Text
                        style={{
                          fontFamily: 'Oswald-Bold',
                          fontSize: 15,
                          textTransform: 'uppercase',
                          letterSpacing: 1.6,
                          color: level.color,
                        }}
                      >
                        {level.label}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: 'JetBrainsMono-Medium',
                        fontSize: 13,
                        fontWeight: '700',
                        color: level.color,
                      }}
                    >
                      {level.range}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: COLORS.text, opacity: 0.8 }}>
                    {level.desc}
                  </Text>
                </View>
                <View style={{ padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {recipesAtLevel.map((r) => {
                    const isSelected = selectedAtLevel.some((s) => s.id === r.id);
                    return (
                      <View
                        key={r.id}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4,
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 999,
                          backgroundColor: isSelected ? `${COLORS.primary}33` : COLORS.bg,
                          borderWidth: 1,
                          borderColor: isSelected ? COLORS.primary : COLORS.border,
                        }}
                      >
                        <Text style={{ fontSize: 12 }}>{r.emoji}</Text>
                        <Text
                          style={{
                            fontSize: 11,
                            color: isSelected ? COLORS.primaryLight : COLORS.muted,
                            fontWeight: isSelected ? '700' : '400',
                          }}
                        >
                          {r.title}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* BGP-a Tips */}
      <View style={{ marginTop: 28 }}>
        <Text style={h3Style}>BGP-a Tricks</Text>
        <View style={{ gap: 8 }}>
          {BGPA_TIPS.map((t, i) => (
            <View
              key={i}
              style={{
                backgroundColor: COLORS.card,
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 8,
                padding: 12,
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <Text style={{ fontSize: 22 }}>{t.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: 'Oswald-Bold',
                    fontSize: 13,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    color: COLORS.primaryLight,
                  }}
                >
                  {t.title}
                </Text>
                <Text style={{ fontSize: 12, color: COLORS.text, lineHeight: 16, marginTop: 2 }}>
                  {t.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Your Plan */}
      {selectedRecipes.length > 0 ? (
        <View style={{ marginTop: 28, marginBottom: 8 }}>
          <Text style={h3Style}>Dein Hitze-Plan</Text>
          <View
            style={{
              backgroundColor: COLORS.card,
              borderWidth: 1,
              borderColor: COLORS.primary,
              borderRadius: 8,
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={[`${COLORS.primary}33`, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.border,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  textTransform: 'uppercase',
                  letterSpacing: 2,
                  fontFamily: 'Oswald-Bold',
                  color: COLORS.primary,
                }}
              >
                Von heiß nach kalt arbeiten
              </Text>
            </LinearGradient>
            {selectedRecipes.map((r, i) => (
              <View
                key={r.id}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: COLORS.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'JetBrainsMono-Regular',
                    fontSize: 10,
                    color: COLORS.muted,
                    width: 20,
                  }}
                >
                  {i + 1}.
                </Text>
                <Text style={{ fontSize: 20 }}>{r.emoji}</Text>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={{
                      fontFamily: 'Oswald-Bold',
                      fontSize: 14,
                      color: COLORS.text,
                    }}
                    numberOfLines={1}
                  >
                    {r.title}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: 'JetBrainsMono-Regular',
                      color: COLORS.muted,
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                    }}
                  >
                    {COURSES[r.course].short}
                  </Text>
                </View>
                <TempBadge temp={r.temp} tempLevel={r.tempLevel} size="md" />
              </View>
            ))}
          </View>
          <View
            style={{
              marginTop: 12,
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 8,
              padding: 12,
              backgroundColor: COLORS.bg,
              borderLeftWidth: 2,
              borderLeftColor: COLORS.primary,
              borderRadius: 4,
            }}
          >
            <AlertTriangle size={16} color={COLORS.primary} style={{ marginTop: 2 }} />
            <Text style={{ flex: 1, fontSize: 12, color: COLORS.text, lineHeight: 17 }}>
              <Text style={{ fontFamily: 'Oswald-Bold', color: COLORS.primary }}>Tipp: </Text>
              Größte Temperatur-Sprünge nach unten = Eiswasser-Reset einplanen!
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const h3Style = {
  fontFamily: 'Oswald-Bold',
  fontSize: 13,
  textTransform: 'uppercase',
  letterSpacing: 2,
  color: COLORS.primary,
  marginBottom: 12,
};
