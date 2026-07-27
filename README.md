# Arrow Puzzle Game

Небольшая тактическая головоломка на React Native и Expo. Нажимайте на агентов, чтобы вывести их за пределы поля. Свободный путь эвакуирует агента, а люди, встретившиеся на пути, поворачиваются на 90° по часовой стрелке.

## Возможности

- 10 уровней с сохранением прогресса и лучшего результата;
- адаптивное поле для узких и высоких Android-экранов;
- анимации запуска, блокировки и Panic Chain без дублирования фишек;
- подсказки, tutorial, restart, выбор уровня и экран победы;
- детерминированный BFS solver и проверка исходного JSON уровней;
- CI-проверки TypeScript, уровней и Android Expo export.

## Локальный запуск

Требуется Node.js 20.

```bash
npm install
npm start
```

Для Android-устройства или эмулятора:

```bash
npm run android
```

## Проверки

```bash
npm run typecheck
npm run validate:levels
npx expo export --platform android
```

Validator проверяет структуру исходного `levels.json`, пересечения объектов и решаемость каждого уровня. Он печатает минимальное число успешных ходов и стабильную последовательность решения, но никогда не изменяет данные уровней.

## Архитектура

- `src/App.tsx` — навигация экранов и постоянный прогресс в AsyncStorage;
- `src/components/home` — домашний экран и выбор уровня;
- `src/components/game` — игровое поле, фишки и transient gameplay state;
- `src/theme/gameTheme.ts` — общая light tactile дизайн-система;
- `src/game/engine.ts` — неизменённая игровая механика;
- `src/game/solver.ts` — независимый от UI BFS solver;
- `scripts/validate-levels.ts` — raw JSON validator и запуск solver.

## Android evidence

Реальные скриншоты с эмулятора и подробный протокол ручной проверки находятся в [`artifacts/vertical-slice`](artifacts/vertical-slice). Существующий `ArrowPuzzleGame-release.apk` сохранён без изменений; проверочный APK собирался отдельно и не коммитится.

Для публикации в Google Play всё ещё нужны production keystore, store listing и privacy policy.
