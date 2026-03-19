import React, { useState } from 'react';
import { View, Text, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { AuthService } = await import('../../src/services/auth.service');
      await AuthService.forgotPassword(email.trim());
      setSent(true);
    } catch (err: unknown) {
      const e = err as { detail?: string; errors?: Record<string, string[]>; message?: string };
      const msg = e.detail ?? e.errors?.email?.[0] ?? 'Impossible d\'envoyer l\'email. Vérifiez l\'adresse et réessayez.';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-ultra">
      <AppBar title="Mot de passe oublié" showBack variant="transparent" />
      <View className="flex-1 px-6 pt-8 gap-6">
        {sent ? (
          <View className="items-center gap-4 pt-16">
            <View className="w-20 h-20 rounded-full glass-primary items-center justify-center">
              <MaterialCommunityIcons name="email-check-outline" size={36} color="#06B6D4" />
            </View>
            <View className="items-center gap-2">
              <Text className="text-white font-bold text-xl">Email envoyé !</Text>
              <Text className="text-text-secondary text-sm text-center">
                Vérifiez votre boîte mail et suivez les instructions pour réinitialiser votre mot de passe.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setSent(false)}
              hitSlop={{ top: 14, bottom: 14, left: 8, right: 8 }}
              accessibilityLabel="Utiliser une autre adresse email"
              accessibilityRole="button"
              className="mt-2"
            >
              <Text className="text-primary text-sm font-semibold">Utiliser une autre adresse email</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View className="gap-2">
              <Text className="text-white font-bold text-xl">Réinitialiser le mot de passe</Text>
              <Text className="text-text-secondary text-sm">Entrez votre email pour recevoir un lien de réinitialisation.</Text>
            </View>
            <InputField
              label="Email"
              placeholder="vous@exemple.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="email-outline"
            />
            <PrimaryButton label="Envoyer le lien" onPress={handleSubmit} loading={loading} disabled={!email.trim() || !EMAIL_RE.test(email.trim())} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
