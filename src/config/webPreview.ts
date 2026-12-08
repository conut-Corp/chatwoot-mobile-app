import { Platform } from 'react-native';

/** Local UI-only preview. Never enabled on native platforms. */
export const IS_WEB_PREVIEW =
  Platform.OS === 'web' && process.env.EXPO_PUBLIC_WEB_PREVIEW === 'true';
