import React from 'react';
import { View } from 'react-native';
import { ChefHat, ShoppingCart, Utensils, Thermometer } from 'lucide-react-native';
import TabButton from './TabButton';
import { COLORS } from '../utils/theme';

export default function BottomTabs({ tab, setTab, selectedCount, pendingCount, cookingCount }) {
  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          maxWidth: 480,
          alignSelf: 'center',
          width: '100%',
        }}
      >
        <TabButton
          active={tab === 'recipes'}
          onPress={() => setTab('recipes')}
          icon={<ChefHat size={20} />}
          label="Rezepte"
          badge={selectedCount > 0 ? selectedCount : null}
        />
        <TabButton
          active={tab === 'shopping'}
          onPress={() => setTab('shopping')}
          icon={<ShoppingCart size={20} />}
          label="Einkauf"
        />
        <TabButton
          active={tab === 'orders'}
          onPress={() => setTab('orders')}
          icon={<Utensils size={20} />}
          label="Service"
          badge={pendingCount + cookingCount > 0 ? pendingCount + cookingCount : null}
          badgePulse={cookingCount > 0}
        />
        <TabButton
          active={tab === 'heat'}
          onPress={() => setTab('heat')}
          icon={<Thermometer size={20} />}
          label="Hitze"
        />
      </View>
    </View>
  );
}
