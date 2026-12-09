const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const withStorybook = require('@storybook/react-native/metro/withStorybook');

/** @type {import('expo/metro-config').MetroConfig} */
const defaultConfig = getDefaultConfig(__dirname);

const config = {
  ...defaultConfig,
  resolver: {
    ...defaultConfig.resolver,
    // With pnpm's virtual store outside the project tree, Metro cannot walk
    // back from Expo's virtual-store path to root devDependencies. Keep the
    // JSX runtime used by babel.config.js resolvable in debug builds.
    extraNodeModules: {
      ...defaultConfig.resolver.extraNodeModules,
      '@welldone-software/why-did-you-render': path.resolve(
        __dirname,
        'node_modules/@welldone-software/why-did-you-render'
      ),
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-native': path.resolve(__dirname, 'node_modules/react-native'),
    },
    nodeModulesPaths: [path.resolve(__dirname, 'node_modules')],
    // Web packages must use their browser export condition. Without this,
    // Metro can select React Native's native implementation first.
    unstable_conditionNames: ['browser', 'require'],
    resolverMainFields: ['react-native', 'browser', 'module', 'main'],
    resolveRequest: (context, moduleName, platform) => {
      const resolverContext = {
        ...context,
        mainFields:
          platform === 'web'
            ? ['browser', 'module', 'main']
            : ['react-native', 'browser', 'module', 'main'],
      };
      // Metro can otherwise resolve the native React Native package for web
      // when the Sentry resolver is merged into Expo's resolver.
      if (platform === 'web' && moduleName === 'react-native') {
        return context.resolveRequest(resolverContext, 'react-native-web', platform);
      }
      if (platform === 'web' && moduleName === '@react-native-community/blur') {
        return { type: 'sourceFile', filePath: path.resolve(__dirname, 'src/web/blur.tsx') };
      }
      return context.resolveRequest(resolverContext, moduleName, platform);
    },
  },
};

module.exports = withStorybook(config, {
  enabled: process.env.NODE_ENV !== 'production',
  onDisabledRemoveStorybook: true,
  configPath: path.resolve(__dirname, './.storybook'),
});
