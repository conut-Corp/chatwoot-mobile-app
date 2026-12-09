import { Platform } from 'react-native';

/**
 * Local UI-only preview for native development builds.
 * It is deliberately impossible to enable in a production bundle because
 * __DEV__ is false there and the flag is only read by the JS dev runtime.
 */
export const DEV_HOME_PREVIEW_ENABLED =
  __DEV__ && Platform.OS !== 'web' && process.env.EXPO_PUBLIC_DEV_HOME_PREVIEW === 'true';

/** Marker used to prevent the fake session from surviving into a real login. */
export const DEV_HOME_PREVIEW_TOKEN = 'dev-home-preview-token';
