import React from 'react';
import { View } from 'react-native';

interface Props {
  progress: number; // 0-1
  height?: number;
  color?: string;
  /** When true, always uses `color` — disables the amber/red auto-override for high fill values */
  disableAutoColor?: boolean;
  className?: string;
}

export function ProgressBar({ progress, height = 6, color = '#06B6D4', disableAutoColor = false, className }: Props) {
  const pct = Math.max(0, Math.min(1, progress));
  const fillColor = disableAutoColor ? color : (pct > 0.75 ? '#EF4444' : pct > 0.5 ? '#F59E0B' : color);
  return (
    <View style={{ height, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: height, overflow: 'hidden' }} className={className}>
      <View style={{ width: `${pct * 100}%` as any, height: '100%', backgroundColor: fillColor, borderRadius: height }} />
    </View>
  );
}
