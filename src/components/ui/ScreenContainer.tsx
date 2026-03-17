import React from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Props {
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  style?: object;
}

export function ScreenContainer({ children, scrollable = false, className, onRefresh, refreshing = false, style }: Props) {
  const bg = { backgroundColor: '#030D1A' };

  if (scrollable) {
    return (
      <View style={[{ flex: 1 }, bg, style]}>
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00D4AA" colors={['#00D4AA']} /> : undefined}
          >
            {children}
            <View style={{ height: 32 }} />
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[{ flex: 1 }, bg, style]}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }} className={className}>
        {children}
      </SafeAreaView>
    </View>
  );
}
