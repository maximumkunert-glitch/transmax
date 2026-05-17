import './global.css';
import React, { useCallback, useEffect, useState } from 'react';
import { View, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Oswald_700Bold, Oswald_500Medium } from '@expo-google-fonts/oswald';
import { DMSans_400Regular, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';

import Header from './src/components/Header';
import BottomTabs from './src/components/BottomTabs';
import RecipesTab from './src/screens/RecipesTab';
import ShoppingTab from './src/screens/ShoppingTab';
import OrdersTab from './src/screens/OrdersTab';
import HeatTab from './src/screens/HeatTab';
import { defaultSession, loadSession, saveSession } from './src/utils/storage';
import { COLORS } from './src/utils/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsLoaded] = useFonts({
    'Oswald-Bold': Oswald_700Bold,
    'Oswald-Medium': Oswald_500Medium,
    'DMSans-Regular': DMSans_400Regular,
    'DMSans-Bold': DMSans_700Bold,
    'JetBrainsMono-Regular': JetBrainsMono_400Regular,
    'JetBrainsMono-Medium': JetBrainsMono_500Medium,
  });

  const [tab, setTab] = useState('recipes');
  const [session, setSession] = useState(defaultSession);
  const [storeLoaded, setStoreLoaded] = useState(false);

  useEffect(() => {
    loadSession().then((s) => {
      setSession(s);
      setStoreLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (storeLoaded) saveSession(session);
  }, [session, storeLoaded]);

  const onLayoutRoot = useCallback(async () => {
    if (fontsLoaded && storeLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded, storeLoaded]);

  if (!fontsLoaded || !storeLoaded) return null;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.card} />
      <AppShell tab={tab} setTab={setTab} session={session} setSession={setSession} onLayout={onLayoutRoot} />
    </SafeAreaProvider>
  );
}

function AppShell({ tab, setTab, session, setSession, onLayout }) {
  const insets = useSafeAreaInsets();
  const selectedCount = Object.keys(session.selectedRecipes).length;
  const pendingCount = session.orders.filter((o) => o.status === 'pending').length;
  const cookingCount = session.orders.filter((o) => o.status === 'cooking').length;
  const showReset = selectedCount > 0 || session.orders.length > 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]} onLayout={onLayout}>
      <Header
        showReset={showReset}
        onReset={() => setSession({ ...defaultSession })}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {tab === 'recipes' && <RecipesTab session={session} setSession={setSession} />}
        {tab === 'shopping' && <ShoppingTab session={session} setSession={setSession} />}
        {tab === 'orders' && <OrdersTab session={session} setSession={setSession} />}
        {tab === 'heat' && <HeatTab session={session} />}
      </ScrollView>

      <View style={{ paddingBottom: insets.bottom, backgroundColor: COLORS.card }}>
        <BottomTabs
          tab={tab}
          setTab={setTab}
          selectedCount={selectedCount}
          pendingCount={pendingCount}
          cookingCount={cookingCount}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
});
