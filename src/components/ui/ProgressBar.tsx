import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

interface Props {
  progress: number; // 0-1
  className?: string;
  color?: string;
}

export function ProgressBar({ progress, className, color = '#21c45d' }: Props) {
  const width = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(width, {
      toValue: progress,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [progress, width]);

  return (
    <View className={`h-1.5 bg-white/10 rounded-full overflow-hidden ${className ?? ''}`}>
      <Animated.View
        style={{ flex: 1, backgroundColor: color, borderRadius: 9999, transform: [{ scaleX: width }], transformOrigin: 'left' }}
      />
    </View>
  );
}
