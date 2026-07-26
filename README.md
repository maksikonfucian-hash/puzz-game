# Arrow Puzzle Game — React Native port

React Native/Expo-перенос Unity-проекта `D:\unity\unity_games\puz\puz`.

## Запуск

```bash
npm install
npm start
```

Для Android-устройства или эмулятора:

```bash
npm run android
```

## Проверка перед сборкой

```bash
npm run typecheck
npx expo export --platform android
```

## Сборка APK

Готовый APK находится в корне проекта:

`ArrowPuzzleGame-release.apk`

В окружении с кириллическим путём проект собирается через временную ASCII-копию. Для локальной release-сборки используются Android Studio JBR, Android SDK и отдельный Gradle-кэш:

```powershell
$env:JAVA_HOME='C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME='C:\AndroidUser'
$env:ANDROID_SDK_ROOT='C:\AndroidUser'
$env:GRADLE_USER_HOME='C:\gradle-home'
$env:NODE_ENV='production'
cd C:\arrow-puzzle-build\android
.\gradlew.bat assembleRelease --no-daemon
```

Для публикации в Google Play нужно заменить debug signing на production keystore и подготовить store listing, privacy policy и скриншоты.

## Что перенесено и улучшено

- 10 уровней из `Assets/Resources/Levels/levels.json`;
- игровая сетка с людьми, стенами, опасностями и выходами;
- тап по человеку и движение по направлению стрелки;
- блокировка маршрута человеком, стеной или hazard;
- Panic Chain: соседние люди на пути поворачиваются по часовой стрелке;
- счётчик ходов, perfect moves и best moves;
- новый control-room интерфейс с hero map, mission brief и level rail;
- ассеты из Unity и новые bitmap-ассеты интерфейса;
- анимации появления поля, движения, blocked/shake, подсветки маршрута и победы;
- стартовый экран, продолжение, restart, home и win popup;
- сохранение прогресса и tutorial-флага через AsyncStorage.

Игровая логика находится в `src/game/engine.ts`, экран и UI — в `src/App.tsx`, уровни — в `src/data/levels.json`, ассеты — в `src/assets/`.
