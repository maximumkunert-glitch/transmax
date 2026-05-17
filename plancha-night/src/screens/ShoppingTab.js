import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ShoppingCart, Check, Plus, Trash2 } from 'lucide-react-native';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import { CATEGORY_ORDER, CATEGORY_ICONS } from '../data/categories';
import { RECIPES } from '../data/recipes';
import { aggregateShoppingList, formatAmount } from '../utils/format';
import { COLORS } from '../utils/theme';

export default function ShoppingTab({ session, setSession }) {
  const [newItem, setNewItem] = useState('');
  const aggregated = useMemo(
    () => aggregateShoppingList(session.selectedRecipes, RECIPES),
    [session.selectedRecipes]
  );
  const categories = CATEGORY_ORDER.filter((c) => aggregated[c]);
  const totalItems =
    Object.values(aggregated).reduce((acc, arr) => acc + arr.length, 0) + session.customItems.length;
  const checkedItems =
    Object.values(session.shoppingChecked).filter(Boolean).length +
    session.customItems.filter((i) => i.checked).length;

  function toggleCheck(key) {
    setSession((s) => ({
      ...s,
      shoppingChecked: { ...s.shoppingChecked, [key]: !s.shoppingChecked[key] },
    }));
  }
  function addCustom() {
    const name = newItem.trim();
    if (!name) return;
    setSession((s) => ({
      ...s,
      customItems: [...s.customItems, { id: Date.now().toString(), name, checked: false }],
    }));
    setNewItem('');
  }
  function toggleCustom(id) {
    setSession((s) => ({
      ...s,
      customItems: s.customItems.map((i) =>
        i.id === id ? { ...i, checked: !i.checked } : i
      ),
    }));
  }
  function removeCustom(id) {
    setSession((s) => ({ ...s, customItems: s.customItems.filter((i) => i.id !== id) }));
  }

  const hasContent = categories.length > 0 || session.customItems.length > 0;
  const progress = totalItems > 0 ? (checkedItems / totalItems) * 100 : 0;

  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
      <SectionHeader
        kicker="Einkauf"
        title="Liste"
        subtitle="Zutaten werden automatisch zusammengezählt."
      />

      {totalItems > 0 ? (
        <View style={{ marginTop: 20, marginBottom: 8 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <Text style={{ fontFamily: 'JetBrainsMono-Regular', fontSize: 11, color: COLORS.muted }}>
              {checkedItems} / {totalItems} im Wagen
            </Text>
            <Text
              style={{
                fontFamily: 'Oswald-Bold',
                fontSize: 11,
                color: COLORS.primary,
                textTransform: 'uppercase',
                letterSpacing: 1.5,
              }}
            >
              {Math.round(progress)}%
            </Text>
          </View>
          <View
            style={{
              height: 6,
              backgroundColor: COLORS.card,
              borderRadius: 999,
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ height: '100%', width: `${progress}%` }}
            />
          </View>
        </View>
      ) : null}

      {!hasContent ? (
        <EmptyState
          icon={<ShoppingCart size={40} color={COLORS.muted} />}
          title="Noch leer"
          message="Wähle Rezepte — die Zutaten landen hier automatisch."
        />
      ) : (
        <>
          {categories.map((cat) => (
            <View key={cat} style={{ marginTop: 24 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8,
                  paddingHorizontal: 4,
                }}
              >
                <Text style={{ fontSize: 16 }}>{CATEGORY_ICONS[cat]}</Text>
                <Text
                  style={{
                    fontFamily: 'Oswald-Bold',
                    fontSize: 13,
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                    color: COLORS.text,
                  }}
                >
                  {cat}
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border, marginLeft: 4 }} />
                <Text style={{ fontFamily: 'JetBrainsMono-Regular', fontSize: 10, color: COLORS.muted }}>
                  {aggregated[cat].length}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: COLORS.card,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  overflow: 'hidden',
                }}
              >
                {aggregated[cat].map((item, i) => {
                  const key = `${item.key}__${item.unit}`;
                  const checked = !!session.shoppingChecked[key];
                  return (
                    <Pressable
                      key={key}
                      onPress={() => toggleCheck(key)}
                      style={({ pressed }) => ({
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderTopWidth: i > 0 ? 1 : 0,
                        borderTopColor: COLORS.border,
                        opacity: checked ? 0.4 : 1,
                        backgroundColor: pressed ? COLORS.cardSelected : 'transparent',
                      })}
                    >
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 4,
                          borderWidth: 2,
                          borderColor: checked ? COLORS.primary : COLORS.muted,
                          backgroundColor: checked ? COLORS.primary : 'transparent',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {checked ? <Check size={12} color="#fff" /> : null}
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            lineHeight: 18,
                            color: checked ? COLORS.muted : COLORS.text,
                            textDecorationLine: checked ? 'line-through' : 'none',
                          }}
                        >
                          {item.name}
                        </Text>
                        <Text
                          style={{
                            fontSize: 10,
                            color: COLORS.muted,
                            marginTop: 2,
                            fontFamily: 'JetBrainsMono-Regular',
                          }}
                          numberOfLines={1}
                        >
                          {item.sources.join(' · ')}
                        </Text>
                      </View>
                      <Text
                        style={{
                          fontFamily: 'JetBrainsMono-Medium',
                          fontSize: 14,
                          color: COLORS.primaryLight,
                          fontWeight: '500',
                        }}
                      >
                        {formatAmount(item.amount, item.unit)}{' '}
                        <Text style={{ fontSize: 10, color: COLORS.muted }}>{item.unit}</Text>
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          {session.customItems.length > 0 ? (
            <View style={{ marginTop: 24 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8,
                  paddingHorizontal: 4,
                }}
              >
                <Text style={{ fontSize: 16 }}>✍️</Text>
                <Text
                  style={{
                    fontFamily: 'Oswald-Bold',
                    fontSize: 13,
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                    color: COLORS.text,
                  }}
                >
                  Eigene Einträge
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border, marginLeft: 4 }} />
              </View>
              <View
                style={{
                  backgroundColor: COLORS.card,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  overflow: 'hidden',
                }}
              >
                {session.customItems.map((item, i) => (
                  <View
                    key={item.id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderTopWidth: i > 0 ? 1 : 0,
                      borderTopColor: COLORS.border,
                      opacity: item.checked ? 0.4 : 1,
                    }}
                  >
                    <Pressable
                      onPress={() => toggleCustom(item.id)}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: item.checked ? COLORS.primary : COLORS.muted,
                        backgroundColor: item.checked ? COLORS.primary : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.checked ? <Check size={12} color="#fff" /> : null}
                    </Pressable>
                    <Pressable onPress={() => toggleCustom(item.id)} style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: item.checked ? COLORS.muted : COLORS.text,
                          textDecorationLine: item.checked ? 'line-through' : 'none',
                        }}
                      >
                        {item.name}
                      </Text>
                    </Pressable>
                    <Pressable onPress={() => removeCustom(item.id)} hitSlop={8}>
                      <Trash2 size={14} color={COLORS.muted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </>
      )}

      <View style={{ marginTop: 24, flexDirection: 'row', gap: 8 }}>
        <TextInput
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={addCustom}
          placeholder="Eigener Artikel..."
          placeholderTextColor={COLORS.muted}
          style={{
            flex: 1,
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: COLORS.card,
            borderWidth: 1,
            borderColor: COLORS.border,
            borderRadius: 4,
            fontSize: 14,
            color: COLORS.text,
          }}
          returnKeyType="done"
        />
        <Pressable
          onPress={addCustom}
          disabled={!newItem.trim()}
          style={({ pressed }) => ({
            paddingHorizontal: 16,
            backgroundColor: COLORS.primary,
            borderRadius: 4,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: !newItem.trim() ? 0.3 : pressed ? 0.85 : 1,
          })}
        >
          <Plus size={16} color={COLORS.bg} />
        </Pressable>
      </View>
    </View>
  );
}
