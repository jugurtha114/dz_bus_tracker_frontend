import React from 'react';
import { View, Text, Image } from 'react-native';

interface Props {
  uri?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
}

const sizes = {
  xs: { container: 'w-8 h-8', text: 'text-xs', dot: 'w-2 h-2' },
  sm: { container: 'w-10 h-10', text: 'text-sm', dot: 'w-2.5 h-2.5' },
  md: { container: 'w-12 h-12', text: 'text-base', dot: 'w-3 h-3' },
  lg: { container: 'w-16 h-16', text: 'text-xl', dot: 'w-3.5 h-3.5' },
  xl: { container: 'w-20 h-20', text: 'text-2xl', dot: 'w-4 h-4' },
};

function getInitials(name?: string): string {
  if (!name) return '?';
  return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

export function Avatar({ uri, name, size = 'md', online }: Props) {
  const s = sizes[size];
  return (
    <View className="relative">
      <View className={`${s.container} rounded-full overflow-hidden bg-primary/20 items-center justify-center border border-primary/30`}>
        {uri ? (
          <Image source={{ uri }} className="w-full h-full" accessibilityLabel={name ?? 'Avatar'} />
        ) : (
          <Text className={`text-primary font-bold ${s.text}`}>{getInitials(name)}</Text>
        )}
      </View>
      {online && (
        <View className={`absolute bottom-0 right-0 ${s.dot} rounded-full bg-green-400 border-2 border-background-dark`} />
      )}
    </View>
  );
}
