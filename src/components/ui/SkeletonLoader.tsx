import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

interface Props {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  className?: string;
}

export function SkeletonLoader({ width = '100%', height = 16, borderRadius = 8, className }: Props) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.8, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width: width as any, height, borderRadius, backgroundColor: 'rgba(255,255,255,0.1)' }, { opacity }]}
      className={className}
    />
  );
}

export function CardSkeleton() {
  return (
    <View className="glass-card rounded-xl p-4 gap-3">
      <View className="flex-row gap-3 items-center">
        <SkeletonLoader width={48} height={48} borderRadius={24} />
        <View className="flex-1 gap-2">
          <SkeletonLoader height={14} />
          <SkeletonLoader width="60%" height={12} />
        </View>
      </View>
      <SkeletonLoader height={12} />
      <SkeletonLoader width="80%" height={12} />
    </View>
  );
}
