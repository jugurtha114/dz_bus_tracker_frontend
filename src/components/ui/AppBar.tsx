import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type Variant = 'transparent' | 'glass' | 'solid';

interface Action {
  icon: string;
  onPress: () => void;
  badge?: number;
  accessibilityLabel: string;
}

interface Props {
  title?: string;
  subtitle?: string;
  variant?: Variant;
  showBack?: boolean;
  onBack?: () => void;
  actions?: Action[];
  left?: React.ReactNode;
  center?: React.ReactNode;
}

const variantClasses: Record<Variant, string> = {
  transparent: 'bg-transparent',
  glass: 'glass border-b border-white/10',
  solid: 'bg-background-dark border-b border-white/10',
};

export function AppBar({ title, subtitle, variant = 'glass', showBack = false, onBack, actions, left, center }: Props) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.back());

  return (
    <SafeAreaView edges={['top']} className={variantClasses[variant]}>
      <View className="flex-row items-center px-4 py-3 min-h-[56px]">
        {/* Left */}
        <View className="w-10">
          {showBack ? (
            <TouchableOpacity
              onPress={handleBack}
              className="min-w-[44px] min-h-[44px] items-center justify-center -ml-2"
              accessibilityLabel="Retour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color="#f1f5f3" />
            </TouchableOpacity>
          ) : left}
        </View>

        {/* Center */}
        <View className="flex-1 items-center">
          {center ?? (
            <View className="items-center">
              {title && <Text className="text-text-primary font-bold text-base" numberOfLines={1}>{title}</Text>}
              {subtitle && <Text className="text-text-secondary text-xs" numberOfLines={1}>{subtitle}</Text>}
            </View>
          )}
        </View>

        {/* Right */}
        <View className="flex-row gap-1">
          {actions?.map((action, i) => (
            <TouchableOpacity
              key={i}
              onPress={action.onPress}
              className="min-w-[44px] min-h-[44px] items-center justify-center"
              accessibilityLabel={action.accessibilityLabel}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name={action.icon as never} size={22} color="#f1f5f3" />
              {action.badge != null && action.badge > 0 && (
                <View className="absolute top-1 right-1 bg-red-500 rounded-full min-w-[16px] h-4 items-center justify-center px-1">
                  <Text className="text-white text-[10px] font-bold">{action.badge > 99 ? '99+' : action.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
