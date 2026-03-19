import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { InfoRow } from '../../src/components/ui/InfoRow';
import { DangerButton } from '../../src/components/ui/DangerButton';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { useAuthStore } from '../../src/stores/auth.store';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

export default function DriverProfileScreen() {
  const router = useRouter();
  const { user, logout, setUser } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déconnecter', style: 'destructive', onPress: logout },
      ]
    );
  };
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ first_name: '', last_name: '', phone: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  if (!user) return null;
  const fullName = `${user.first_name} ${user.last_name}`.trim() || user.email;

  const openEdit = () => {
    setEditForm({ first_name: user.first_name ?? '', last_name: user.last_name ?? '', phone: user.phone ?? '' });
    setShowEdit(true);
  };

  const handlePickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorisez l'accès à la galerie pour changer votre photo.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
      Alert.alert('Fichier trop lourd', 'La photo ne doit pas dépasser 5 Mo.');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      const filename = asset.uri.split('/').pop() ?? 'avatar.jpg';
      const mimeType = asset.mimeType ?? 'image/jpeg';
      formData.append('avatar', { uri: asset.uri, name: filename, type: mimeType } as any);

      const { data } = await apiClient.patch(ENDPOINTS.USERS.UPLOAD_AVATAR, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUser({ ...user, avatar: data?.avatar ?? asset.uri });
    } catch (err: unknown) {
      const e = err as { detail?: string; message?: string };
      Alert.alert('Erreur', e?.detail ?? e?.message ?? "Impossible de mettre à jour la photo.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    if (!editForm.first_name.trim() || !editForm.last_name.trim()) {
      Alert.alert('Champs requis', 'Le prénom et le nom sont obligatoires.');
      return;
    }
    setIsSaving(true);
    try {
      await apiClient.patch(ENDPOINTS.USERS.UPDATE_PROFILE, {
        first_name: editForm.first_name.trim(),
        last_name: editForm.last_name.trim(),
        phone_number: editForm.phone.trim(),
      });
      setUser({ ...user, first_name: editForm.first_name.trim(), last_name: editForm.last_name.trim(), phone: editForm.phone.trim() });
      setShowEdit(false);
    } catch (err: unknown) {
      const e = err as { detail?: string; message?: string };
      Alert.alert('Erreur', e?.detail ?? e?.message ?? 'Impossible de mettre à jour le profil.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <AppBar
        title="Mon profil"
        variant="glass"
        actions={[{ icon: 'pencil-outline', onPress: openEdit, accessibilityLabel: 'Modifier le profil' }]}
      />
      <View className="px-4 pt-4 gap-4">
        <GlassCard variant="primary" className="p-5">
          <View className="flex-row items-center gap-4">
            <View style={{ position: 'relative' }}>
              <Avatar uri={user.avatar} name={fullName} size="xl" />
              <TouchableOpacity
                onPress={handlePickAvatar}
                disabled={isUploadingAvatar}
                hitSlop={{ top: 9, bottom: 9, left: 9, right: 9 }}
                style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 26, height: 26, borderRadius: 13,
                  backgroundColor: '#06B6D4',
                  alignItems: 'center', justifyContent: 'center',
                  borderWidth: 2, borderColor: '#030D1A',
                }}
                accessibilityLabel="Modifier l'avatar"
                accessibilityRole="button"
              >
                {isUploadingAvatar
                  ? <ActivityIndicator size={10} color="#030D1A" />
                  : <MaterialCommunityIcons name="camera" size={12} color="#030D1A" />
                }
              </TouchableOpacity>
            </View>
            <View className="flex-1 gap-1">
              <Text className="text-text-primary font-black text-xl">{fullName}</Text>
              <Text className="text-text-secondary text-sm">{user.email}</Text>
              <View className="glass-primary px-2 py-0.5 rounded-full self-start mt-1">
                <Text className="text-primary text-xs font-semibold">Chauffeur</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        <GlassCard className="px-4 py-2">
          <InfoRow icon="email-outline" label="Email" value={user.email} />
          <InfoRow icon="phone-outline" label="Téléphone" value={user.phone || 'Non renseigné'} />
        </GlassCard>

        <GlassCard className="px-4 py-2">
          {[
            { icon: 'chart-line', label: 'Performance', route: '/(driver)/performance' },
            { icon: 'bus-clock', label: 'Mes trajets', route: '/(driver)/trips' },
            { icon: 'calendar-clock', label: 'Mes horaires', route: '/(driver)/schedules' },
            { icon: 'star-outline', label: 'Mes avis', route: '/(driver)/ratings' },
            { icon: 'bus', label: 'Gestion des bus', route: '/(driver)/bus-management' },
            { icon: 'bell-outline', label: 'Notifications', route: '/(driver)/notifications' },
            { icon: 'cog-outline', label: 'Paramètres', route: '/(driver)/settings' },
          ].map((item) => (
            <TouchableOpacity key={item.route} onPress={() => router.push(item.route as never)} className="flex-row items-center gap-3 py-4 min-h-[52px]">
              <View className="w-8 h-8 rounded-lg glass-primary items-center justify-center">
                <MaterialCommunityIcons name={item.icon as never} size={16} color="#06B6D4" />
              </View>
              <Text className="text-text-primary font-medium flex-1">{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
            </TouchableOpacity>
          ))}
        </GlassCard>

        <DangerButton label="Se déconnecter" onPress={handleLogout} icon="logout" />
      </View>

      {/* Edit Profile Modal */}
      <Modal visible={showEdit} transparent animationType="slide" onRequestClose={() => setShowEdit(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)', gap: 16 }}>
              <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', marginBottom: 4 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: '#F0F8FF', fontSize: 18, fontWeight: '700' }}>Modifier le profil</Text>
                <TouchableOpacity
                  onPress={() => setShowEdit(false)}
                  hitSlop={{ top: 11, bottom: 11, left: 11, right: 11 }}
                  accessibilityLabel="Fermer"
                  accessibilityRole="button"
                >
                  <MaterialCommunityIcons name="close" size={22} color="#64748b" />
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <InputField label="Prénom" placeholder="Prénom" value={editForm.first_name} onChangeText={(v) => setEditForm((f) => ({ ...f, first_name: v }))} leftIcon="account-outline" containerClassName="flex-1" />
                <InputField label="Nom" placeholder="Nom" value={editForm.last_name} onChangeText={(v) => setEditForm((f) => ({ ...f, last_name: v }))} containerClassName="flex-1" />
              </View>
              <InputField label="Téléphone" placeholder="0XX XXX XXXX" value={editForm.phone} onChangeText={(v) => setEditForm((f) => ({ ...f, phone: v }))} keyboardType="phone-pad" leftIcon="phone-outline" />
              <PrimaryButton label="Enregistrer" onPress={handleSave} loading={isSaving} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}
