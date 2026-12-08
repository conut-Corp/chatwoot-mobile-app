import React, { forwardRef, useImperativeHandle } from 'react';
import { View, type ViewStyle } from 'react-native';
export type PagerViewOnPageSelectedEvent = { nativeEvent: { position: number } };
export type PagerViewHandle = { setPage: (page: number) => void };
type Props = { children?: React.ReactNode; style?: ViewStyle | ViewStyle[]; onPageSelected?: (event: PagerViewOnPageSelectedEvent) => void };
const PagerView = forwardRef<PagerViewHandle, Props>(({ children, style }, ref) => {
  useImperativeHandle(ref, () => ({ setPage: () => undefined }));
  return <View style={style}>{children}</View>;
});
PagerView.displayName = 'PagerView';
export default PagerView;
