import { Pressable, StyleSheet, Text, View } from 'react-native';
// Keep Web away from the native implementations, which require internal
// react-native files that do not exist in react-native-web.
import { NativeText } from './NText.web';
import { NativeView, AnimatedNativeView } from './NView.web';

export const getBaseViews = () => ({
  View,
  Text,
  StyleSheet,
  TextAncestor: undefined,
  Pressable,
});

export { NativeText, NativeView, AnimatedNativeView };
export * from './NText.web';
export * from './NView.web';
