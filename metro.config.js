const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const withStorybook = require('@storybook/react-native/metro/withStorybook');

/** @type {import('expo/metro-config').MetroConfig} */
const defaultConfig = getDefaultConfig(__dirname);

const config = {
  ...defaultConfig,
  resolver: {
    ...defaultConfig.resolver,
    // Web packages must use their browser export condition. Without this,
    // Metro can select React Native's native implementation first.
    unstable_conditionNames: ['browser', 'require'],
    resolverMainFields: ['browser', 'module', 'main'],
    resolveRequest: (context, moduleName, platform) => {
      // Metro can otherwise resolve the native React Native package for web
      // when the Sentry resolver is merged into Expo's resolver.
      if (platform === 'web' && moduleName === 'react-native') {
        return context.resolveRequest(context, 'react-native-web', platform);
      }
      if (platform === 'web' && moduleName === '@react-native-community/blur') {
        return { type: 'sourceFile', filePath: path.resolve(__dirname, 'src/web/blur.tsx') };
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = withStorybook(config, {
  enabled: process.env.NODE_ENV !== 'production',
  onDisabledRemoveStorybook: true,
  configPath: path.resolve(__dirname, './.storybook'),
});
