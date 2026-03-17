import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';

interface Props {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function ToggleSwitch({ value, onValueChange, disabled = false }: Props) {
  const translateX = useRef(new Animated.Value(value ? 20 : 0)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: value ? 20 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [value, translateX]);

  return (
    <TouchableOpacity
      onPress={() => !disabled && onValueChange(!value)}
      activeOpacity={0.8}
      className={`w-12 h-6 rounded-full ${value ? 'bg-primary' : 'bg-white/20'} justify-center px-0.5 ${disabled ? 'opacity-50' : ''}`}
      accessibilityRole="switch"
    >
      <Animated.View
        className="w-5 h-5 rounded-full bg-white"
        style={{ transform: [{ translateX }], shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 2 }}
      />
    </TouchableOpacity>
  );
}
