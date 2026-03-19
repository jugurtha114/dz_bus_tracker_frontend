import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { FormSection } from '../../src/components/forms/FormSection';
import { PhotoPickerField } from '../../src/components/forms/PhotoPickerField';
import { StepIndicator } from '../../src/components/ui/StepIndicator';
import { useAuthStore } from '../../src/stores/auth.store';

const TOTAL_STEPS = 3;

export default function DriverRegisterScreen() {
  const { error: storeError, clearError } = useAuthStore();
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [form, setForm] = useState({
    // Step 0 — personal info
    email: '', password: '', first_name: '', last_name: '', phone: '',
    // Step 1 — professional credentials
    license_number: '', id_card_number: '', years_of_experience: '',
    // Step 2 — document photos
    id_card_photo_uri: '', driver_license_photo_uri: '',
  });

  const set = (key: string) => (val: string) => setForm((f) => ({ ...f, [key]: val }));
  const error = localError ?? storeError;

  const validateStep = (s: number): boolean => {
    if (s === 0) {
      if (!form.first_name.trim()) { setLocalError('Prénom requis'); return false; }
      if (!form.last_name.trim()) { setLocalError('Nom requis'); return false; }
      if (!form.email.trim()) { setLocalError('Email requis'); return false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setLocalError('Email invalide'); return false; }
      if (!form.phone.trim()) { setLocalError('Téléphone requis'); return false; }
      if (!form.password || form.password.length < 8) { setLocalError('Mot de passe minimum 8 caractères'); return false; }
    }
    if (s === 1) {
      if (!form.license_number.trim()) { setLocalError('Numéro de permis requis'); return false; }
      if (!form.id_card_number.trim()) { setLocalError('Numéro CIN requis'); return false; }
      const exp = parseInt(form.years_of_experience, 10);
      if (isNaN(exp) || exp < 0) { setLocalError("Années d'expérience invalides"); return false; }
    }
    if (s === 2) {
      if (!form.id_card_photo_uri) { setLocalError("Photo de la carte nationale requise"); return false; }
      if (!form.driver_license_photo_uri) { setLocalError("Photo du permis de conduire requise"); return false; }
    }
    return true;
  };

  const goNext = () => {
    setLocalError(null);
    clearError();
    if (!validateStep(step)) return;
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    setLocalError(null);
    clearError();
    if (!validateStep(2)) return;
    setIsLoading(true);
    try {
      const { AuthService } = await import('../../src/services/auth.service');
      const { tokens, user } = await AuthService.driverRegister({
        email: form.email.trim(),
        password: form.password,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        phone: form.phone.trim(),
        license_number: form.license_number.trim(),
        id_card_number: form.id_card_number.trim(),
        id_card_photo_uri: form.id_card_photo_uri,
        driver_license_photo_uri: form.driver_license_photo_uri,
        years_of_experience: parseInt(form.years_of_experience, 10) || 0,
      });
      const { Storage, StorageKeys } = await import('../../src/utils/storage');
      await Promise.all([
        Storage.set(StorageKeys.ACCESS_TOKEN, tokens.access),
        Storage.set(StorageKeys.REFRESH_TOKEN, tokens.refresh),
        Storage.setJSON(StorageKeys.USER, user),
      ]);
      useAuthStore.setState({ tokens, user });
    } catch (err: unknown) {
      const e = err as { detail?: string; errors?: Record<string, string[]>; message?: string };
      const errors = e.errors ?? {};
      const msg =
        e.detail ??
        errors.email?.[0] ??
        errors.license_number?.[0] ??
        errors.driver_license_number?.[0] ??
        errors.phone_number?.[0] ??
        errors.non_field_errors?.[0] ??
        e.message ??
        'Impossible de créer le compte.';
      setLocalError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background-ultra" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView className="flex-1">
        <AppBar title="Inscription Chauffeur" showBack variant="transparent" />
        <View className="px-6 py-3">
          <StepIndicator current={step} total={TOTAL_STEPS} />
        </View>
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ gap: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">

          {step === 0 && (
            <FormSection title="Informations personnelles">
              <View className="flex-row gap-3">
                <InputField label="Prénom" placeholder="Prénom" value={form.first_name} onChangeText={set('first_name')} containerClassName="flex-1" />
                <InputField label="Nom" placeholder="Nom" value={form.last_name} onChangeText={set('last_name')} containerClassName="flex-1" />
              </View>
              <InputField label="Email" placeholder="vous@exemple.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" leftIcon="email-outline" />
              <InputField label="Téléphone" placeholder="0XX XXX XXXX" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" leftIcon="phone-outline" />
              <InputField label="Mot de passe" placeholder="Minimum 8 caractères" value={form.password} onChangeText={set('password')} secureTextEntry leftIcon="lock-outline" />
            </FormSection>
          )}

          {step === 1 && (
            <FormSection title="Informations professionnelles">
              <InputField label="Numéro de permis" placeholder="Ex: 12345678" value={form.license_number} onChangeText={set('license_number')} leftIcon="card-account-details-outline" />
              <InputField label="Numéro CIN" placeholder="Votre numéro de carte nationale" value={form.id_card_number} onChangeText={set('id_card_number')} leftIcon="card-text-outline" />
              <InputField label="Années d'expérience" placeholder="Ex: 3" value={form.years_of_experience} onChangeText={set('years_of_experience')} keyboardType="number-pad" leftIcon="clock-outline" />
            </FormSection>
          )}

          {step === 2 && (
            <FormSection title="Photos des documents">
              <PhotoPickerField
                label="Photo de la carte nationale *"
                uri={form.id_card_photo_uri}
                onPick={set('id_card_photo_uri')}
                aspectRatio={[4, 3]}
              />
              <PhotoPickerField
                label="Photo du permis de conduire *"
                uri={form.driver_license_photo_uri}
                onPick={set('driver_license_photo_uri')}
                aspectRatio={[4, 3]}
              />
            </FormSection>
          )}

          {error && (
            <View className="bg-red-500/10 rounded-xl p-3">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          )}

          <View className="flex-row gap-3">
            {step > 0 && (
              <PrimaryButton
                label="Précédent"
                onPress={() => { setLocalError(null); setStep((s) => s - 1); }}
                className="flex-1"
              />
            )}
            <PrimaryButton
              label={step < TOTAL_STEPS - 1 ? 'Suivant' : 'Soumettre'}
              onPress={step < TOTAL_STEPS - 1 ? goNext : handleSubmit}
              loading={isLoading}
              className="flex-1"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
