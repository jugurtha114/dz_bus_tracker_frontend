import React, { useState, useCallback } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
  className?: string;
}

export function SearchBar({ placeholder = 'Rechercher...', onSearch, debounceMs = 300, className }: Props) {
  const [value, setValue] = useState('');
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const handleChange = useCallback((text: string) => {
    setValue(text);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch(text), debounceMs);
  }, [onSearch, debounceMs]);

  const clear = () => { setValue(''); onSearch(''); };

  return (
    <View className={`flex-row items-center glass-card rounded-xl px-3 gap-2 min-h-[44px] ${className ?? ''}`}>
      <MaterialCommunityIcons name="magnify" size={20} color="#64748b" />
      <TextInput
        className="flex-1 text-text-primary text-sm py-2"
        placeholder={placeholder}
        placeholderTextColor="#64748b"
        value={value}
        onChangeText={handleChange}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={clear} className="min-w-[44px] min-h-[44px] items-center justify-center">
          <MaterialCommunityIcons name="close-circle" size={18} color="#64748b" />
        </TouchableOpacity>
      )}
    </View>
  );
}
