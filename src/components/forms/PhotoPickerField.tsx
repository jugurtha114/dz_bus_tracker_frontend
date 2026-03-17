import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

interface Props {
  label?: string;
  uri?: string;
  onPick: (uri: string) => void;
  aspectRatio?: [number, number];
  error?: string;
}

export function PhotoPickerField({ label, uri, onPick, aspectRatio = [4, 3], error }: Props) {
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: aspectRatio,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      onPick(result.assets[0].uri);
    }
  };

  return (
    <View className="gap-1.5">
      {label && <Text className="text-text-secondary text-sm font-medium">{label}</Text>}
      <TouchableOpacity
        onPress={pick}
        className="glass-card rounded-xl overflow-hidden min-h-[120px] items-center justify-center border border-white/10"
        activeOpacity={0.8}
        accessibilityLabel={label ?? 'Choisir une photo'}
        accessibilityRole="button"
      >
        {uri ? (
          <Image source={{ uri }} style={{ width: '100%', height: 160 }} resizeMode="cover" accessibilityLabel={label ?? 'Photo choisie'} />
        ) : (
          <View className="items-center gap-2 py-8">
            <MaterialCommunityIcons name="image-plus" size={32} color="#64748b" />
            <Text className="text-text-secondary text-sm">Appuyer pour choisir</Text>
          </View>
        )}
      </TouchableOpacity>
      {error && <Text className="text-red-400 text-xs">{error}</Text>}
    </View>
  );
}
