import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Option<T = string> {
  label: string;
  value: T;
}

interface Props<T = string> {
  label?: string;
  placeholder?: string;
  options: Option<T>[];
  value?: T;
  onChange: (value: T) => void;
  error?: string;
  containerClassName?: string;
}

export function SelectField<T = string>({ label, placeholder = 'Sélectionner...', options, value, onChange, error, containerClassName }: Props<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View className={`gap-1.5 ${containerClassName ?? ''}`}>
      {label && <Text className="text-text-secondary text-sm font-medium">{label}</Text>}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        className={`flex-row items-center glass-card rounded-xl px-3 min-h-[48px] gap-2 ${error ? 'border border-red-500/60' : 'border border-white/10'}`}
      >
        <Text className={`flex-1 text-base ${selected ? 'text-text-primary' : 'text-text-muted'}`}>
          {selected?.label ?? placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={18} color="#64748b" />
      </TouchableOpacity>
      {error && <Text className="text-red-400 text-xs">{error}</Text>}
      <Modal visible={open} transparent animationType="slide">
        <Pressable className="flex-1 bg-black/50" onPress={() => setOpen(false)} />
        <View className="bg-card-dark rounded-t-3xl pb-8">
          <SafeAreaView edges={['bottom']}>
            <View className="items-center pt-3 pb-4">
              <View className="w-12 h-1 rounded-full bg-white/30" />
            </View>
            <FlatList
              data={options}
              keyExtractor={(item) => String(item.value)}
              style={{ maxHeight: 360 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => { onChange(item.value); setOpen(false); }}
                  className={`px-6 py-4 flex-row items-center justify-between min-h-[52px] ${item.value === value ? 'bg-primary/10' : ''}`}
                >
                  <Text className={`text-base ${item.value === value ? 'text-primary font-semibold' : 'text-text-primary'}`}>{item.label}</Text>
                  {item.value === value && <MaterialCommunityIcons name="check" size={18} color="#06B6D4" />}
                </TouchableOpacity>
              )}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
