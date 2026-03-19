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

interface MenuItem { icon: string; label: string; route: string; badge?: number }

const menuItems: MenuItem[] = [
  { icon: 'gift-outline', label: 'Récompenses', route: '/(passenger)/rewards' },
  { icon: 'podium', label: 'Classement', route: '/(passenger)/leaderboard' },
  { icon: 'shield-star-outline', label: 'Réputation', route: '/(passenger)/reputation' },
  { icon: 'bell-outline', label: 'Notifications', route: '/(passenger)/notifications' },
  { icon: 'tune', label: 'Préférences notifications', route: '/(passenger)/notification-preferences' },
  { icon: 'cog-outline', label: 'Paramètres', route: '/(passenger)/settings' },
  { icon: 'help-circle-outline', label: 'Aide', route: '/(passenger)/help' },
  { icon: 'information-outline', label: 'À propos', route: '/(passenger)/about' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, setUser } = useAuthStore();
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
    // Validate file size (max 5MB)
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

      // Update user avatar in auth store
      setUser({ ...user, avatar: data?.avatar ?? asset.uri });
    } catch (err: unknown) {
      const e = err as { detail?: string; message?: string };
      Alert.alert('Erreur', e.detail ?? e.message ?? "Impossible de mettre à jour la photo.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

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

  const handleSave = async () => {
    if (!editForm.first_name.trim() || !editForm.last_name.trim()) {
      Alert.alert('Champs requis', 'Prénom et nom sont obligatoires.');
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
      Alert.alert('Erreur', e.detail ?? e.message ?? 'Impossible de mettre à jour le profil.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <AppBar
        title="Profil"
        variant="glass"
        actions={[{ icon: 'pencil-outline', onPress: openEdit, accessibilityLabel: 'Modifier le profil' }]}
      />
      <View className="px-4 pt-4 gap-4">
        {/* Profile Card */}
        <GlassCard variant="primary" style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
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
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: '#F0F8FF', fontWeight: '800', fontSize: 20, letterSpacing: -0.3 }}>{fullName}</Text>
              <Text style={{ color: '#64748b', fontSize: 13 }}>{user.email}</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 2 }}>
                <View style={{ backgroundColor: 'rgba(6,182,212,0.12)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: 'rgba(6,182,212,0.25)' }}>
                  <Text style={{ color: '#06B6D4', fontSize: 11, fontWeight: '700' }}>Passager</Text>
                </View>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Info */}
        <GlassCard className="px-4 py-2">
          <InfoRow icon="email-outline" label="Email" value={user.email} />
          <InfoRow icon="phone-outline" label="Téléphone" value={user.phone || 'Non renseigné'} />
          <InfoRow icon="calendar-outline" label="Membre depuis" value={user.date_joined ? new Date(user.date_joined).toLocaleDateString('fr-DZ') : 'N/A'} />
        </GlassCard>

        {/* Menu */}
        <GlassCard className="px-4 py-2">
          {menuItems.map((item, i) => (
            <TouchableOpacity
              key={item.route}
              onPress={() => router.push(item.route as never)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, minHeight: 52 }}
            >
              <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.08)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.15)', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name={item.icon as never} size={17} color="#06B6D4" />
              </View>
              <Text style={{ color: '#F0F8FF', fontWeight: '500', fontSize: 14, flex: 1 }}>{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#334155" />
              {i < menuItems.length - 1 && <View style={{ position: 'absolute', bottom: 0, left: 46, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' }} />}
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
              {/* Handle */}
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
                <InputField
                  label="Prénom"
                  placeholder="Prénom"
                  value={editForm.first_name}
                  onChangeText={(v) => setEditForm((f) => ({ ...f, first_name: v }))}
                  leftIcon="account-outline"
                  containerClassName="flex-1"
                />
                <InputField
                  label="Nom"
                  placeholder="Nom"
                  value={editForm.last_name}
                  onChangeText={(v) => setEditForm((f) => ({ ...f, last_name: v }))}
                  containerClassName="flex-1"
                />
              </View>

              <InputField
                label="Téléphone"
                placeholder="0XX XXX XXXX"
                value={editForm.phone}
                onChangeText={(v) => setEditForm((f) => ({ ...f, phone: v }))}
                keyboardType="phone-pad"
                leftIcon="phone-outline"
              />

              <PrimaryButton label="Enregistrer" onPress={handleSave} loading={isSaving} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}
