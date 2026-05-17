import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, Utensils, Check } from 'lucide-react-native';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import StatBlock from '../components/StatBlock';
import TicketGroup from '../components/TicketGroup';
import TempBadge from '../components/TempBadge';
import { COURSES } from '../data/courses';
import { RECIPES } from '../data/recipes';
import { groupRecipesByCourse } from '../utils/format';
import { COLORS, emberGlowShadow } from '../utils/theme';

export default function OrdersTab({ session, setSession }) {
  const [showAdd, setShowAdd] = useState(false);
  const [person, setPerson] = useState('');
  const [recipeId, setRecipeId] = useState('');

  const selectedRecipeIds = Object.keys(session.selectedRecipes);
  const availableRecipes = RECIPES.filter((r) => selectedRecipeIds.includes(r.id));
  const availableByCourse = useMemo(
    () => groupRecipesByCourse(availableRecipes),
    [availableRecipes]
  );
  const recentPeople = useMemo(() => {
    const names = [...new Set(session.orders.map((o) => o.person))];
    return names.slice(-5).reverse();
  }, [session.orders]);

  const pending = session.orders.filter((o) => o.status === 'pending');
  const cooking = session.orders.filter((o) => o.status === 'cooking');
  const done = session.orders.filter((o) => o.status === 'done');

  function addOrder() {
    if (!person.trim() || !recipeId) return;
    setSession((s) => ({
      ...s,
      orders: [
        ...s.orders,
        {
          id: Date.now().toString(),
          person: person.trim(),
          recipeId,
          status: 'pending',
          createdAt: Date.now(),
        },
      ],
    }));
    setPerson('');
    setRecipeId('');
    setShowAdd(false);
  }
  function cycleStatus(id) {
    setSession((s) => ({
      ...s,
      orders: s.orders.map((o) => {
        if (o.id !== id) return o;
        const next = o.status === 'pending' ? 'cooking' : o.status === 'cooking' ? 'done' : 'pending';
        return { ...o, status: next };
      }),
    }));
  }
  function removeOrder(id) {
    setSession((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) }));
  }

  if (selectedRecipeIds.length === 0) {
    return (
      <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
        <SectionHeader kicker="Service" title="Bestellungen" />
        <EmptyState
          icon={<Utensils size={40} color={COLORS.muted} />}
          title="Erst die Karte zusammenstellen"
          message="Wähle Rezepte, dann nimmst du hier Bestellungen entgegen."
        />
      </View>
    );
  }

  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
      <SectionHeader
        kicker="Service"
        title="Bestellungen"
        subtitle="Tippe Ticket zum nächsten Status. Bestellt → kocht → fertig."
      />

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
        <StatBlock label="Offen" count={pending.length} color="#8B8076" />
        <StatBlock label="Plancha" count={cooking.length} color={COLORS.primary} pulse={cooking.length > 0} />
        <StatBlock label="Fertig" count={done.length} color="#8FB339" />
      </View>

      {!showAdd ? (
        <Pressable
          onPress={() => setShowAdd(true)}
          style={({ pressed }) => [
            {
              marginTop: 16,
              borderRadius: 8,
              overflow: 'hidden',
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
            emberGlowShadow,
          ]}
        >
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Plus size={16} color="#fff" />
            <Text
              style={{
                color: '#fff',
                fontFamily: 'Oswald-Bold',
                fontSize: 14,
                letterSpacing: 2.2,
                textTransform: 'uppercase',
              }}
            >
              Bestellung aufnehmen
            </Text>
          </LinearGradient>
        </Pressable>
      ) : (
        <View
          style={{
            marginTop: 16,
            padding: 16,
            backgroundColor: COLORS.card,
            borderWidth: 1,
            borderColor: COLORS.primary,
            borderRadius: 8,
            gap: 12,
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: 2,
                fontFamily: 'Oswald-Bold',
                color: COLORS.primary,
                marginBottom: 6,
              }}
            >
              Für wen?
            </Text>
            <TextInput
              value={person}
              onChangeText={setPerson}
              placeholder="Name..."
              placeholderTextColor={COLORS.muted}
              autoFocus
              style={{
                paddingHorizontal: 12,
                paddingVertical: 10,
                backgroundColor: COLORS.bg,
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 4,
                fontSize: 14,
                color: COLORS.text,
              }}
            />
            {recentPeople.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {recentPeople.map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => setPerson(p)}
                    style={({ pressed }) => ({
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      backgroundColor: COLORS.border,
                      borderRadius: 999,
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Text style={{ fontSize: 12, color: COLORS.text }}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>

          <View>
            <Text
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: 2,
                fontFamily: 'Oswald-Bold',
                color: COLORS.primary,
                marginBottom: 6,
              }}
            >
              Was?
            </Text>
            <View style={{ gap: 12 }}>
              {['vorspeise', 'hauptspeise', 'nachspeise'].map((courseId) => {
                const items = availableByCourse[courseId];
                if (!items || items.length === 0) return null;
                const course = COURSES[courseId];
                return (
                  <View key={courseId}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        marginBottom: 6,
                      }}
                    >
                      <Text style={{ color: course.color }}>{course.icon}</Text>
                      <Text
                        style={{
                          fontSize: 9,
                          textTransform: 'uppercase',
                          letterSpacing: 1.8,
                          fontFamily: 'Oswald-Bold',
                          color: course.color,
                        }}
                      >
                        {course.label}
                      </Text>
                    </View>
                    <View style={{ gap: 6 }}>
                      {items.map((r) => {
                        const isPicked = recipeId === r.id;
                        return (
                          <Pressable
                            key={r.id}
                            onPress={() => setRecipeId(r.id)}
                            style={({ pressed }) => ({
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 12,
                              paddingHorizontal: 12,
                              paddingVertical: 10,
                              borderRadius: 4,
                              borderWidth: 1,
                              borderColor: isPicked ? COLORS.primary : COLORS.border,
                              backgroundColor: isPicked
                                ? `${COLORS.primary}33`
                                : COLORS.bg,
                              opacity: pressed ? 0.85 : 1,
                            })}
                          >
                            <Text style={{ fontSize: 20 }}>{r.emoji}</Text>
                            <Text
                              style={{
                                flex: 1,
                                fontFamily: 'Oswald-Bold',
                                fontSize: 14,
                                color: COLORS.text,
                              }}
                            >
                              {r.title}
                            </Text>
                            <TempBadge temp={r.temp} tempLevel={r.tempLevel} />
                            {isPicked ? (
                              <Check size={16} color={COLORS.primary} style={{ marginLeft: 4 }} />
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}>
            <Pressable
              onPress={() => {
                setShowAdd(false);
                setPerson('');
                setRecipeId('');
              }}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 10,
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 4,
                alignItems: 'center',
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: 'Oswald-Bold',
                  fontSize: 13,
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                  color: COLORS.muted,
                }}
              >
                Abbrechen
              </Text>
            </Pressable>
            <Pressable
              onPress={addOrder}
              disabled={!person.trim() || !recipeId}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 10,
                backgroundColor: COLORS.primary,
                borderRadius: 4,
                alignItems: 'center',
                opacity: !person.trim() || !recipeId ? 0.3 : pressed ? 0.85 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: 'Oswald-Bold',
                  fontSize: 13,
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                  color: COLORS.bg,
                }}
              >
                Aufnehmen
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={{ marginTop: 24, gap: 20 }}>
        {cooking.length > 0 ? (
          <TicketGroup
            label="An der Plancha"
            color={COLORS.primary}
            tickets={cooking}
            onCycle={cycleStatus}
            onRemove={removeOrder}
            recipes={RECIPES}
            isCooking
          />
        ) : null}
        {pending.length > 0 ? (
          <TicketGroup
            label="Wartet"
            color={COLORS.muted}
            tickets={pending}
            onCycle={cycleStatus}
            onRemove={removeOrder}
            recipes={RECIPES}
          />
        ) : null}
        {done.length > 0 ? (
          <TicketGroup
            label="Fertig"
            color="#8FB339"
            tickets={done}
            onCycle={cycleStatus}
            onRemove={removeOrder}
            recipes={RECIPES}
            isDone
          />
        ) : null}
        {session.orders.length === 0 && !showAdd ? (
          <Text
            style={{
              textAlign: 'center',
              paddingVertical: 32,
              fontSize: 14,
              color: COLORS.muted,
            }}
          >
            Noch keine Bestellungen.
          </Text>
        ) : null}
      </View>
    </View>
  );
}
