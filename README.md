# Frontend

React Native CLI application with web support through `react-native-web`.

## Scripts

```bash
npm install
npm run start
npm run android
npm run web
```

## Structure

- `App.tsx`: app bootstrap and React Navigation stack setup
- `app/`: screen components used by the navigator
- `src/navigation/`: shared navigation helpers
- `src/native/`: native and web wrappers for document and image picking
- `src/ui/`: shared UI platform shims such as icons and gradients
- `web/`: `react-native-web` HTML entry

## Notes

- Android native code is present in `android/`.
- An iOS native project is not checked into this repository yet, so `npm run ios` will require generating or adding `ios/` separately on a macOS machine.
- There are existing TypeScript issues in unrelated screen files; they predate this migration cleanup and should be handled in a separate pass.
