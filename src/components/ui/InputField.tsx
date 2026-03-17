import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  containerClassName?: string;
}

export function InputField({ label, error, leftIcon, rightIcon, onRightIconPress, containerClassName, style, ...props }: Props) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className={`gap-1.5 ${containerClassName ?? ''}`}>
      {label && <Text className="text-text-secondary text-sm font-medium">{label}</Text>}
      <View
        className={`flex-row items-center glass-card rounded-xl px-3 gap-2 min-h-[48px] ${isFocused ? 'border-primary/60' : 'border-white/10'} ${error ? 'border-red-500/60' : ''}`}
        style={{ borderWidth: 1 }}
      >
        {leftIcon && <MaterialCommunityIcons name={leftIcon as never} size={18} color={isFocused ? '#21c45d' : '#94a3b8'} />}
        <TextInput
          className="flex-1 text-text-primary text-base py-2"
          placeholderTextColor="#64748b"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} className="min-w-[44px] min-h-[44px] items-center justify-center">
            <MaterialCommunityIcons name={rightIcon as never} size={18} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text className="text-red-400 text-xs">{error}</Text>}
    </View>
  );
}
