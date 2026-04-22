# Expo Removal Audit And Migration Plan

## Expo dependency audit

Direct Expo package dependencies in `package.json`: none.

Legacy Expo usage that was present before this refactor:

- `app.json` Expo app manifest
- `expo-env.d.ts` generated Expo types
- Expo Router style layout files in `app/_layout.tsx`, `app/admin/_layout.tsx`, and `app/client/_layout.tsx`
- Expo-named imports for routing, icons, gradients, document picking, and image picking
- Metro and TypeScript aliases that mapped Expo package names to local compatibility files
- Local `.expo/` workspace output
- Expo starter README content

## Replacement map

- `expo-router` -> `src/navigation/` helpers backed by React Navigation
- `@expo/vector-icons` -> `src/ui/icons` backed by `react-native-vector-icons`, with a web shim
- `expo-linear-gradient` -> `src/ui/LinearGradient` backed by `react-native-linear-gradient`, with a web fallback
- `expo-document-picker` -> `src/native/documentPicker` backed by `react-native-document-picker`, with a web fallback
- `expo-image-picker` -> `src/native/imagePicker` backed by `react-native-image-picker`, with a web fallback
- Expo web/runtime config -> explicit `webpack.config.js`, `web/index.js`, and React Native CLI entrypoints

## Migration steps completed

1. Audited the frontend and confirmed Expo was already removed from direct dependencies, but Expo conventions still existed in source and config.
2. Replaced Expo-named imports with app-owned modules under `src/navigation`, `src/ui`, and `src/native`.
3. Simplified `metro.config.js` and `tsconfig.json` to stop aliasing Expo packages.
4. Kept web support on `react-native-web` and restored non-Expo web icon behavior through platform-specific icon modules.
5. Removed Expo-only files and compatibility shims, including the local `.expo/` directory.
6. Rewrote project docs to describe the React Native CLI + web setup.

## Remaining follow-up

1. Generate or add an `ios/` native project if iOS CLI builds are required.
2. Fix the existing TypeScript errors in screen/components code so `npx tsc --noEmit` passes cleanly.
3. Optionally prune stale lockfile metadata by reinstalling dependencies once the team is ready to refresh `package-lock.json`.
