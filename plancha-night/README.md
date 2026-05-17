# Plancha Night

React-Native-App (Expo) für die Beeketal BGP-a (50-300°C, 3000W, Gusseisen 55×35 cm).
35 Rezepte, automatische Einkaufsliste, Service-Tickets, Hitze-Guide.

Migration der Web-Version (`plancha-night.jsx`, 1311 Zeilen) nach React Native.

## Stack

- Expo SDK 51 (New Architecture aus)
- NativeWind v4 + Tailwind 3.4
- expo-font + @expo-google-fonts (Oswald, DM Sans, JetBrains Mono)
- expo-linear-gradient (Ember-Glow, Gradient-Effekte)
- @react-native-async-storage/async-storage (statt window.storage)
- lucide-react-native + react-native-svg
- react-native-reanimated (Flicker, Pulse-Glow)
- react-native-safe-area-context

## Projektstruktur

```
plancha-night/
├── App.js                       Root: Fonts, Storage, Tab-Switch, SafeArea
├── app.json                     Expo-Config (de.kepanda.planchanight)
├── eas.json                     Build-Profile (preview = APK)
├── babel.config.js              babel-preset-expo + nativewind + reanimated
├── metro.config.js              withNativeWind
├── tailwind.config.js           Theme (Farbpalette, Fonts)
├── global.css                   @tailwind base/components/utilities
└── src/
    ├── data/
    │   ├── recipes.js           35 Rezepte 1:1 aus plancha-night.jsx
    │   ├── courses.js           Vorspeise/Hauptspeise/Nachspeise
    │   ├── tempLevels.js        low/med/high/max
    │   ├── phases.js            Vorheizen→Searing→Haupt→Reset→Dessert
    │   └── categories.js        Fleisch/Kühl/…
    ├── screens/
    │   ├── RecipesTab.js
    │   ├── ShoppingTab.js
    │   ├── OrdersTab.js
    │   └── HeatTab.js
    ├── components/
    │   ├── Header.js, BottomTabs.js, TabButton.js, ResetButton.js
    │   ├── SectionHeader.js, CourseFilter.js, CourseDivider.js
    │   ├── RecipeCard.js, TempBadge.js
    │   ├── StatBlock.js, TicketGroup.js, EmptyState.js
    └── utils/
        ├── storage.js           AsyncStorage-Wrapper (plancha-session-v3)
        ├── format.js            formatAmount, aggregateShoppingList
        └── theme.js             COLORS, emberGlowShadow
```

## Lokales Setup

```bash
cd plancha-night
npm install
```

Auf dem Handy testen (mit Expo Go):

```bash
npx expo start
# QR scannen in der Expo-Go-App
```

> Hinweis: react-native-reanimated benötigt Expo Dev Client für native Module
> in produktiven Builds. Expo Go funktioniert für den ersten Smoke-Test.

## Android-APK via EAS Cloud-Build

Einmalig:

```bash
npm install -g eas-cli
eas login
eas init --id auto        # setzt extra.eas.projectId in app.json
```

Build starten:

```bash
eas build -p android --profile preview --non-interactive
```

EAS gibt dir eine URL, unter der nach ~10-20 Min die fertige `.apk` zum
Download bereitsteht (`distribution: internal`, `buildType: apk`).

> Es gibt drei Profile in `eas.json`:
> - `development` — Dev-Client APK
> - `preview` — produktive APK zum manuellen Sideloaden (Standard für Tests)
> - `production` — APK für Veröffentlichung (Play Store akzeptiert nur AAB; falls Store-Release → buildType auf `app-bundle` umstellen)

## Datenmodell

Session wird komplett im AsyncStorage unter dem Key `plancha-session-v3`
gehalten:

```js
{
  selectedRecipes: { [recipeId]: servings },
  shoppingChecked: { [`${ingKey}__${unit}`]: boolean },
  customItems:     [{ id, name, checked }],
  orders:          [{ id, person, recipeId, status, createdAt }],
}
```

`status` cycelt: `pending → cooking → done → pending`.

## Migration-Notizen

Was aus der Web-Version umgebaut wurde:

| Web                                 | RN                                                |
|-------------------------------------|---------------------------------------------------|
| `<div>` / `<button>` / `<span>`     | `<View>` / `<Pressable>` / `<Text>`               |
| `window.storage`                    | `@react-native-async-storage/async-storage`        |
| `lucide-react`                      | `lucide-react-native` (+ react-native-svg)        |
| `box-shadow` (ember-glow)           | `shadowColor`+`shadowRadius`+`elevation`          |
| `bg-gradient-to-br`                 | `<LinearGradient>` aus expo-linear-gradient       |
| `@keyframes flicker / pulse-glow`   | reanimated `useSharedValue` + `withRepeat`        |
| `<input>`                           | `<TextInput>`                                     |
| `overflow-y-auto`                   | `<ScrollView>` (keyboardShouldPersistTaps)        |
| SVG-Noise-Grain                     | weggelassen, dezenter Farb-Overlay genügt         |
| Tailwind `hover:` / `cursor`        | entfernt (RN kennt das nicht)                     |
| Tailwind `active:`                  | `Pressable`-`({pressed})`-Style                   |

## Icons

`assets/icon.png`, `adaptive-icon.png`, `splash.png`, `favicon.png` sind
prozedural generierte Flammen-Placeholder. Für ein finales Branding einfach
durch eigene PNGs gleicher Auflösung ersetzen (1024×1024 / 1284×2778).

## Identitäten

- Expo-Owner: `beatstylz`
- Android-Package: `de.kepanda.planchanight`
- iOS-Bundle: `de.kepanda.planchanight`
