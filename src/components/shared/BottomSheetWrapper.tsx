import React, { forwardRef, useCallback } from 'react';
import { View } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView, BottomSheetProps } from '@gorhom/bottom-sheet';
import { BottomSheetHandle } from '@ui/BottomSheetHandle';

interface Props extends Partial<BottomSheetProps> {
  children: React.ReactNode;
  snapPoints?: (string | number)[];
  scrollable?: boolean;
}

export const BottomSheetWrapper = forwardRef<BottomSheet, Props>(
  ({ children, snapPoints = ['30%', '70%'], scrollable = false, ...props }, ref) => {
    const renderBackdrop = useCallback(
      (p: Parameters<typeof BottomSheetBackdrop>[0]) => (
        <BottomSheetBackdrop {...p} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.6} />
      ),
      []
    );

    const handleComponent = useCallback(() => <BottomSheetHandle />, []);

    const inner = scrollable ? (
      <BottomSheetScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {children}
      </BottomSheetScrollView>
    ) : (
      <View className="flex-1">{children}</View>
    );

    return (
      <BottomSheet
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        handleComponent={handleComponent}
        backgroundStyle={{ backgroundColor: '#0A161E', borderTopWidth: 1, borderTopColor: 'rgba(33,196,93,0.15)' }}
        handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
        {...props}
      >
        {inner}
      </BottomSheet>
    );
  }
);
BottomSheetWrapper.displayName = 'BottomSheetWrapper';
