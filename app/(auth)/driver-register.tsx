import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { FormSection } from '../../src/components/forms/FormSection';
import { StepIndicator } from '../../src/components/ui/StepIndicator';
import { useAuthStore } from '../../src/stores/auth.store';

export default function DriverRegisterScreen() {
  const { error: storeError, clearError } = useAuthStore();
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [form, setForm] = useState({
    email: '', password: '', first_name: '', last_name: '', phone: '',
    license_number: '', license_expiry: '', id_card_number: '',
  });

  const set = (key: string) => (val: string) => setForm((f) => ({ ...f, [key]: val }));
  const error = localError ?? storeError;

  const handleSubmit = async () => {
    clearError();
    setLocalError(null);
    setIsLoading(true);
    try {
      const { AuthService } = await import('../../src/services/auth.service');
      const { tokens, user } = await AuthService.driverRegister(form);
      const { Storage, StorageKeys } = await import('../../src/utils/storage');
      await Promise.all([
        Storage.set(StorageKeys.ACCESS_TOKEN, tokens.access),
        Storage.set(StorageKeys.REFRESH_TOKEN, tokens.refresh),
        Storage.setJSON(StorageKeys.USER, user),
      ]);
      useAuthStore.setState({ tokens, user });
    } catch (err: any) {
      const data = err?.response?.data;
      const msg = data?.detail ?? data?.email?.[0] ?? data?.license_number?.[0] ?? data?.non_field_errors?.[0] ?? err?.message ?? "Impossible de créer le compte.";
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
          <StepIndicator current={step} total={2} />
        </View>
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ gap: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          {step === 0 ? (
            <FormSection title="Informations personnelles">
              <View className="flex-row gap-3">
                <InputField label="Prénom" placeholder="Prénom" value={form.first_name} onChangeText={set('first_name')} containerClassName="flex-1" />
                <InputField label="Nom" placeholder="Nom" value={form.last_name} onChangeText={set('last_name')} containerClassName="flex-1" />
              </View>
              <InputField label="Email" placeholder="vous@exemple.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" leftIcon="email-outline" />
              <InputField label="Téléphone" placeholder="0XX XXX XXXX" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" leftIcon="phone-outline" />
              <InputField label="Mot de passe" placeholder="Minimum 8 caractères" value={form.password} onChangeText={set('password')} secureTextEntry leftIcon="lock-outline" />
            </FormSection>
          ) : (
            <FormSection title="Informations professionnelles">
              <InputField label="Numéro de permis" placeholder="Ex: 12345678" value={form.license_number} onChangeText={set('license_number')} leftIcon="card-account-details-outline" />
              <InputField label="Date d'expiration du permis" placeholder="JJ/MM/AAAA" value={form.license_expiry} onChangeText={set('license_expiry')} leftIcon="calendar-outline" />
              <InputField label="Numéro CIN" placeholder="Votre numéro de carte nationale" value={form.id_card_number} onChangeText={set('id_card_number')} leftIcon="card-text-outline" />
            </FormSection>
          )}

          {error && (
            <View className="bg-red-500/10 rounded-xl p-3">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          )}

          <View className="flex-row gap-3">
            {step > 0 && <PrimaryButton label="Précédent" onPress={() => setStep(0)} className="flex-1" />}
            <PrimaryButton
              label={step === 0 ? 'Suivant' : 'Soumettre'}
              onPress={step === 0 ? () => setStep(1) : handleSubmit}
              loading={isLoading}
              className="flex-1"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
