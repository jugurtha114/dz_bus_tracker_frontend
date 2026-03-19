import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/stores/auth.store';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { AppBar } from '../../src/components/ui/AppBar';

export default function RegisterScreen() {
  const { register, isLoading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '', confirm: '', first_name: '', last_name: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (key: string) => (val: string) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.first_name.trim()) e.first_name = 'Prénom requis';
    if (!form.last_name.trim()) e.last_name = 'Nom requis';
    if (!form.email.trim()) e.email = 'Email requis';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Email invalide';
    if (!form.phone.trim()) e.phone = 'Téléphone requis';
    if (!form.password) e.password = 'Mot de passe requis';
    else if (form.password.length < 8) e.password = 'Minimum 8 caractères';
    if (form.password !== form.confirm) e.confirm = 'Les mots de passe ne correspondent pas';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    clearError();
    if (!validate()) return;
    try {
      await register({ email: form.email.trim(), password: form.password, first_name: form.first_name.trim(), last_name: form.last_name.trim(), phone: form.phone.trim() });
    } catch {}
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background-ultra" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView className="flex-1">
        <AppBar title="Créer un compte" showBack variant="transparent" />
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ gap: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          <View className="rounded-2xl p-5 gap-4" style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
            <View className="flex-row gap-3">
              <InputField label="Prénom" placeholder="Prénom" value={form.first_name} onChangeText={set('first_name')} leftIcon="account-outline" error={errors.first_name} containerClassName="flex-1" />
              <InputField label="Nom" placeholder="Nom" value={form.last_name} onChangeText={set('last_name')} error={errors.last_name} containerClassName="flex-1" />
            </View>
            <InputField label="Email" placeholder="vous@exemple.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" leftIcon="email-outline" error={errors.email} />
            <InputField label="Téléphone" placeholder="0XX XXX XXXX" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" leftIcon="phone-outline" error={errors.phone} />
            <InputField label="Mot de passe" placeholder="Minimum 8 caractères" value={form.password} onChangeText={set('password')} secureTextEntry={!showPassword} leftIcon="lock-outline" rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'} onRightIconPress={() => setShowPassword((v) => !v)} error={errors.password} />
            <InputField label="Confirmer le mot de passe" placeholder="Répéter le mot de passe" value={form.confirm} onChangeText={set('confirm')} secureTextEntry leftIcon="lock-check-outline" error={errors.confirm} />

            {error && (
              <View className="bg-red-500/10 rounded-xl p-3">
                <Text className="text-red-400 text-sm">{error}</Text>
              </View>
            )}
          </View>

          <PrimaryButton label="Créer mon compte" onPress={handleRegister} loading={isLoading} size="lg" />
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
