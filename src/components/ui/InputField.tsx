import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, TextInputProps } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  icon?: string;
  /** @deprecated use icon instead */
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  containerClassName?: string;
}

export function InputField({ label, error, icon, leftIcon, rightIcon, onRightIconPress, containerClassName, style, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const resolvedIcon = icon ?? leftIcon;

  return (
    <View style={{ gap: 6 }} className={containerClassName}>
      {label && <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600', letterSpacing: 0.3 }}>{label}</Text>}
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: 'rgba(13,31,53,0.70)',
        borderWidth: 1,
        borderColor: error ? '#EF4444' : focused ? 'rgba(6,182,212,0.5)' : 'rgba(255,255,255,0.08)',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 0,
        minHeight: 50,
      }}>
        {resolvedIcon && <MaterialCommunityIcons name={resolvedIcon as never} size={18} color={focused ? '#06B6D4' : '#475569'} />}
        <TextInput
          {...props}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={[{ flex: 1, color: '#F0F8FF', fontSize: 15, paddingVertical: 14 }, style]}
          placeholderTextColor="#475569"
          selectionColor="#06B6D4"
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name={rightIcon as never} size={18} color="#475569" />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={{ color: '#EF4444', fontSize: 12 }}>{error}</Text>}
    </View>
  );
}
