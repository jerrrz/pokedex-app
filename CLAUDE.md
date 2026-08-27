@AGENTS.md

# Course: DCIT 324: Mobile Application Development — University of Ghana, Legon
# Assignment: Pokedex App with Navigation, Props, State, and Live Data
# Submission mode: Individual
# Stack: React Native + Expo + React Navigation (stack + bottom tabs + drawer) + PokeAPI

This is the most architecturally involved of the four assignments so far: three nested navigator types (drawer wrapping tabs wrapping a stack), live data fetched on two different screens, loading/error states, and a favourite toggle that has to survive list virtualization. The phases below front-load the two decisions most likely to cause rework later — the navigator nesting order and the data-fetching strategy — before any screens get built.

## How to Use This Brief
- Save as CLAUDE.md in a new Expo project root, or point Claude Code at it directly.
- Open the reference Figma file yourself before Phase 1 — Claude Code can't inspect it visually. Pull real colours, type scale, and card layout from it; the task sheet is explicit that the screens should show real fetched Pokemon, not the placeholder content in the design, so treat it as a style/layout guide only.
- Work through phases in order. Good checkpoints: after Phase 2 (API layer returns sane data in isolation, before any UI depends on it), after Phase 6 (Home ↔ Details navigation works with live data both ways), and after Phase 9 (full drawer → tabs → stack hierarchy navigates correctly).

## 0. Non-Negotiable Constraints (this is what's actually graded)
- PokemonCard is a single reusable component driven by props: name, image, number.
- Home fetches live data on load via useEffect + fetch against PokeAPI — with a visible loading indicator while in flight, and a plain-language error message if the request fails (not a silent failure or an unhandled crash).
- Favourite icon toggles independently per card, via state — see §3 Phase 4 for why this needs a bit more care than the identical-sounding requirement in Assignment 2 (FlatList virtualization can silently reset naive per-card local state).
- Details screen fetches its own data from /pokemon/{name or id} — the task explicitly says "fetch the selected Pokemon's full details," so route params should carry just an identifier (id or name), not a pre-fetched object. This is the opposite pattern from the earlier ShopEase/workout assignments, where the full item was passed through params — don't default to that pattern here.
- Three-level navigator nesting: Drawer (outermost) → Bottom Tabs (Home, About) → Stack (Home list, Pokemon Details) nested inside the Home tab.
- Visual restraint: flat colours, simple icons, nothing decorative beyond the reference kit.

## 1. Suggested Project Structure
```
pokedex-app/
├── App.js
├── app.json
├── babel.config.js
├── package.json
├── src/
│   ├── components/
│   │   └── PokemonCard.js
│   ├── screens/
│   │   ├── HomeScreen.js
│   │   ├── PokemonDetailsScreen.js
│   │   ├── AboutScreen.js
│   │   ├── SettingsScreen.js
│   │   └── HelpSupportScreen.js
│   ├── navigation/
│   │   ├── HomeStackNavigator.js     (Home list + Details)
│   │   ├── TabNavigator.js           (Home, About)
│   │   └── DrawerNavigator.js        (wraps TabNavigator; Settings/Help/Logout)
│   ├── api/
│   │   └── pokeapi.js
│   └── theme/
│       └── colors.js
```

## 2. Dependencies
Drawer needs more setup than stack/tabs alone — don't skip the peer deps.

```bash
npx create-expo-app pokedex-app
cd pokedex-app
npx expo install @react-navigation/native @react-navigation/native-stack
npx expo install @react-navigation/bottom-tabs @react-navigation/drawer
npx expo install react-native-screens react-native-safe-area-context
npx expo install react-native-gesture-handler react-native-reanimated
```

Two easy-to-miss steps that cause runtime errors if skipped:
- `import 'react-native-gesture-handler';` must be the very first line of App.js (or index.js), before any other import.
- `babel.config.js` needs `react-native-reanimated/plugin` listed last in the plugins array.

`@expo/vector-icons` ships with Expo — use Ionicons for tab/drawer icons, the favourite heart, and any loading/error iconography.

## 3. Phase-by-Phase Build Plan

### Phase 0 — Project setup
Create the Expo app, install everything in §2, verify `npx expo start` runs with no red-screen errors before writing any screens (drawer/reanimated setup issues are much easier to fix in isolation).

### Phase 1 — Theme constants
`src/theme/colors.js` — pull real values from the Figma reference (background, card surface, accent, text primary/secondary, type-badge colours if the design shows Pokemon-type colour coding).

### Phase 2 — API layer
`src/api/pokeapi.js`. Two functions:

```js
// GET https://pokeapi.co/api/v2/pokemon?limit=&offset=
// Response only gives { name, url } per entry — no image or number directly.
// Parse the numeric id out of the url (it's the trailing path segment) instead of
// fetching full details per list item — fetching details for every row up front
// turns one list load into dozens of extra requests and slows the loading state down
// for no benefit, since the list only needs name/image/number.
export async function fetchPokemonList(limit = 50, offset = 0) { ... }
// returns [{ id, name, image }], where image is built from the id, e.g.
// `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

// GET https://pokeapi.co/api/v2/pokemon/{idOrName}
export async function fetchPokemonDetails(idOrName) { ... }
// returns { id, name, image, types, height, weight }
```

No API key or signup needed for PokeAPI. Wrap both in try/catch and let the caller decide how to surface errors (see Phase 4).

### Phase 3 — PokemonCard component
Props: `name`, `image`, `number`, plus `isFavourite` and `onToggleFavourite` (passed down — see Phase 4 for why favourite state is not local to the card here), and `onPress` for navigation. A nice detail matching the Pokedex aesthetic: format number with leading zeros (`#001`) rather than a bare integer.

### Phase 4 — Home screen: fetching + favourites
- On mount, `useEffect` calls `fetchPokemonList`. Track `loading` (ActivityIndicator while true) and `error` (a plain "Couldn't load Pokemon — check your connection" message, with maybe a retry button, if the fetch throws).
- Favourite state: keep a Set (or `{ [id]: true }` object) of favourited IDs at the HomeScreen level, not inside PokemonCard. Reason: FlatList virtualizes rows — cards that scroll off-screen can be unmounted and recreated when scrolled back into view, which would silently reset a favourite stored in the card's own useState. Lifting it to Home and passing `isFavourite`/`onToggleFavourite` down as props keeps it a controlled component (still satisfies "toggles using state" — the state just lives one level up) and makes it scroll-safe.
- Render the list with FlatList, one PokemonCard per item. Tapping a card navigates with just the identifier: `navigation.navigate('PokemonDetails', { id: item.id })`.

### Phase 5 — Navigation: Home stack
HomeStackNavigator: native stack with HomeScreen and PokemonDetailsScreen.

### Phase 6 — Pokemon Details screen
Reads `route.params.id`. On mount, `useEffect` calls `fetchPokemonDetails(id)` — same loading/error-state pattern as Home. Once loaded, display image, name, number, type(s) (as simple flat colour badges if the reference shows that), height, and weight. Note PokeAPI returns height in decimetres and weight in hectograms — convert to metres/kg (or clearly label the raw units) rather than displaying the raw API numbers unexplained.

### Phase 7 — Bottom tab navigator
TabNavigator: two tabs — Home (renders HomeStackNavigator) and About (a simple static screen — app name, short description, maybe course/author info). Ionicons for each tab icon.

### Phase 8 — Drawer navigator (outermost)
DrawerNavigator wraps TabNavigator as its main screen, plus drawer links:
- Settings — simple placeholder screen (no real settings needed).
- Help and Support — simple placeholder screen (static text is fine).
- Logout — there's no auth system in this app, so implement this as a custom drawer item (via the `drawerContent` prop) that shows a confirmation Alert rather than routing to a screen — routing "Logout" to a blank page reads as incomplete; an action item reads as intentional.

### Phase 9 — Styling pass
Match the Figma reference for Home and Details specifically — spacing, flat colour fills, simple icon set (favourite heart, drawer icons, tab icons), no added illustrations. Settings/Help/About stay visually consistent with the same theme even without a dedicated reference frame.

### Phase 10 — Submission
- `git init`, commit, push to a GitHub repository.
- On GitHub: Code → Download ZIP.
- Submit that ZIP on Sakai under this assignment.

## 4. Definition of Done
- [ ] Expo project runs cleanly; stack, bottom-tabs, and drawer packages all installed and configured (gesture-handler import first, reanimated babel plugin last)
- [ ] PokemonCard is a single reusable component driven by props (name, image, number)
- [ ] Home fetches live data via useEffect/fetch, shows a loading indicator while fetching, shows a clear message on failure
- [ ] Favourite icon toggles per card via state, and survives scrolling the list (not reset by FlatList virtualization)
- [ ] Tapping a card opens Details via a stack navigator, passing only an identifier through route params
- [ ] Details screen independently fetches and displays type, height, and weight for the selected Pokemon
- [ ] Bottom tab navigator has Home and About; a drawer navigator wraps it with Settings, Help and Support, and Logout
- [ ] Visual style stays flat/simple, consistent with the reference kit, no extra decoration
- [ ] Pushed to GitHub, ZIP downloaded, submitted on Sakai
