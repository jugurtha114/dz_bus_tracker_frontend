import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  icon?: string;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ icon = 'inbox-outline', title, message, action }: Props) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 16 }}>
      <View style={{ width: 80, height: 80, borderRadius: 24, backgroundColor: 'rgba(6,182,212,0.08)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.20)', alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon as never} size={36} color="rgba(6,182,212,0.5)" />
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Text style={{ color: '#F0F8FF', fontSize: 17, fontWeight: '700', textAlign: 'center' }}>{title}</Text>
        {message && <Text style={{ color: '#64748b', fontSize: 14, textAlign: 'center', lineHeight: 20 }}>{message}</Text>}
      </View>
      {action && (
        <TouchableOpacity
          onPress={action.onPress}
          accessibilityRole="button"
          style={{ marginTop: 8, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.30)', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 }}
        >
          <Text style={{ color: '#06B6D4', fontSize: 14, fontWeight: '700' }}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
