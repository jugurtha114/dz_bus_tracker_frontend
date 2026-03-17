import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface Action { label: string; onPress: () => void; }
interface Props { title: string; action?: Action; className?: string; }

export function SectionHeader({ title, action, className }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }} className={className}>
      <Text style={{ color: '#F0F8FF', fontSize: 16, fontWeight: '700', letterSpacing: -0.3 }}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={action.onPress} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: '#06B6D4', fontSize: 13, fontWeight: '600' }}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
