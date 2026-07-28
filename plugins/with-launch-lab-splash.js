const fs = require('node:fs');
const path = require('node:path');

const {
  AndroidConfig,
  withAndroidStyles,
  withDangerousMod,
} = require('expo/config-plugins');

const ANDROID_12_SPLASH_STYLE = `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <style name="Theme.App.SplashScreen" parent="AppTheme">
    <item name="android:windowSplashScreenBackground">@color/splashscreen_background</item>
    <item name="android:windowSplashScreenAnimatedIcon">@drawable/splashscreen_logo</item>
    <item name="android:windowSplashScreenAnimationDuration">180</item>
  </style>
</resources>
`;

const WINDOW_BACKGROUND = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
  <item android:drawable="@color/splashscreen_background" />
  <item>
    <bitmap
      android:gravity="center"
      android:src="@drawable/splashscreen_logo" />
  </item>
</layer-list>
`;

module.exports = function withLaunchLabSplash(config) {
  const configWithWindowBackground = withAndroidStyles(config, (modConfig) => {
    modConfig.modResults = AndroidConfig.Styles.setStylesItem({
      item: {
        _: '@drawable/launch_lab_window_background',
        $: { name: 'android:windowBackground' },
      },
      xml: modConfig.modResults,
      parent: { name: 'AppTheme' },
    });
    return modConfig;
  });

  return withDangerousMod(configWithWindowBackground, [
    'android',
    async (modConfig) => {
      const valuesDirectory = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'res',
        'values-v31',
      );
      fs.mkdirSync(valuesDirectory, { recursive: true });
      fs.writeFileSync(
        path.join(valuesDirectory, 'styles.xml'),
        ANDROID_12_SPLASH_STYLE,
      );
      const drawableDirectory = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'res',
        'drawable',
      );
      fs.mkdirSync(drawableDirectory, { recursive: true });
      fs.writeFileSync(
        path.join(drawableDirectory, 'launch_lab_window_background.xml'),
        WINDOW_BACKGROUND,
      );
      return modConfig;
    },
  ]);
};
