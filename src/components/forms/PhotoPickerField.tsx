import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

const MAX_FILE_SIZE_MB = 5;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface Props {
  label?: string;
  uri?: string;
  onPick: (uri: string) => void;
  aspectRatio?: [number, number];
  error?: string;
  maxFileSizeMb?: number;
}

export function PhotoPickerField({ label, uri, onPick, aspectRatio = [4, 3], error, maxFileSizeMb = MAX_FILE_SIZE_MB }: Props) {
  const [sizeError, setSizeError] = useState<string | null>(null);

  const pick = async () => {
    setSizeError(null);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: aspectRatio,
      quality: 0.8,
      exif: false,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      const asset = result.assets[0];
      // Validate MIME type
      const mimeType = asset.mimeType ?? '';
      if (mimeType && !ALLOWED_MIME_TYPES.includes(mimeType)) {
        setSizeError(`Format non supporté (${mimeType}). Utilisez JPEG, PNG ou WebP.`);
        return;
      }
      // Validate file size
      if (asset.fileSize && asset.fileSize > maxFileSizeMb * 1024 * 1024) {
        const sizeMb = (asset.fileSize / 1024 / 1024).toFixed(1);
        setSizeError(`Fichier trop lourd (${sizeMb} Mo). Maximum ${maxFileSizeMb} Mo.`);
        return;
      }
      onPick(asset.uri);
    }
  };

  const displayError = sizeError ?? error;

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
      {displayError && <Text className="text-red-400 text-xs">{displayError}</Text>}
    </View>
  );
}
