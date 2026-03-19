import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useSegments } from 'expo-router';

type Variant = 'transparent' | 'glass' | 'solid';

interface Action {
  icon: string;
  onPress: () => void;
  badge?: number;
  color?: string;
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

export function AppBar({ title, subtitle, variant = 'glass', showBack = false, onBack, actions, left, center }: Props) {
  const router = useRouter();
  const segments = useSegments();

  const handleBack = onBack ?? (() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      // Detect which group the user is in and navigate to the correct home
      const group = segments[0];
      if (group === '(admin)') {
        router.replace('/(admin)/' as never);
      } else if (group === '(driver)') {
        router.replace('/(driver)/' as never);
      } else {
        router.replace('/(passenger)/' as never);
      }
    }
  });

  const bgStyle = variant === 'glass'
    ? { backgroundColor: 'rgba(6,15,30,0.90)', borderBottomWidth: 1, borderBottomColor: 'rgba(6,182,212,0.12)' }
    : variant === 'solid'
    ? { backgroundColor: '#060F1E', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' }
    : {};

  return (
    <SafeAreaView edges={['top']} style={bgStyle}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, minHeight: 56 }}>
        {/* Left */}
        <View style={{ width: 44 }}>
          {showBack ? (
            <TouchableOpacity
              onPress={handleBack}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.20)', alignItems: 'center', justifyContent: 'center' }}
              accessibilityLabel="Retour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="arrow-left" size={20} color="#06B6D4" />
            </TouchableOpacity>
          ) : left}
        </View>

        {/* Center */}
        <View style={{ flex: 1, alignItems: 'center' }}>
          {center ?? (
            <View style={{ alignItems: 'center' }}>
              {title && <Text style={{ color: '#F0F8FF', fontWeight: '700', fontSize: 17, letterSpacing: -0.3 }} numberOfLines={1}>{title}</Text>}
              {subtitle && <Text style={{ color: '#64748b', fontSize: 12 }} numberOfLines={1}>{subtitle}</Text>}
            </View>
          )}
        </View>

        {/* Right */}
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {actions?.map((action, i) => (
            <TouchableOpacity
              key={i}
              onPress={action.onPress}
              style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' }}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              accessibilityLabel={action.accessibilityLabel}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name={action.icon as never} size={20} color={action.color ?? '#F0F8FF'} />
              {action.badge != null && action.badge > 0 && (
                <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: '#EF4444', borderRadius: 6, minWidth: 14, height: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 }}>
                  <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>{action.badge > 99 ? '99+' : action.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
