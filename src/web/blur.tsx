import React from 'react';
import { View, type ViewProps } from 'react-native';
export type BlurViewProps = ViewProps & { blurAmount?: number; blurType?: string };
export const BlurView = (props: BlurViewProps) => <View {...props} />;
export const VibrancyView = (props: ViewProps) => <View {...props} />;
