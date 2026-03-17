import React, { useState } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/stores/auth.store';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email requis';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Email invalide';
    if (!password) e.password = 'Mot de passe requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    clearError();
    if (!validate()) return;
    try {
      await login({ email: email.trim(), password });
    } catch {
      // Error is set in store
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background-ultra"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View className="items-center pt-12 pb-8 px-6 gap-3">
            <View className="w-16 h-16 rounded-2xl items-center justify-center" style={{ backgroundColor: 'rgba(33,196,93,0.15)', borderWidth: 1, borderColor: 'rgba(33,196,93,0.3)' }}>
              <MaterialCommunityIcons name="bus" size={32} color="#21c45d" />
            </View>
            <View className="items-center gap-1">
              <Text className="text-white font-black text-2xl">Bon retour !</Text>
              <Text className="text-text-secondary text-sm">Connectez-vous à votre compte</Text>
            </View>
          </View>

          {/* Form */}
          <View className="px-6 gap-4 flex-1">
            <View
              className="rounded-2xl p-5 gap-4"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}
            >
              <InputField
                label="Email"
                placeholder="vous@exemple.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="email-outline"
                error={errors.email}
              />
              <InputField
                label="Mot de passe"
                placeholder="Votre mot de passe"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                leftIcon="lock-outline"
                rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                onRightIconPress={() => setShowPassword((v) => !v)}
                error={errors.password}
              />

              {error && (
                <View className="bg-red-500/10 rounded-xl p-3 flex-row items-center gap-2">
                  <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#ef4444" />
                  <Text className="text-red-400 text-sm flex-1">{error}</Text>
                </View>
              )}

              <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')} className="self-end">
                <Text className="text-primary text-sm">Mot de passe oublié ?</Text>
              </TouchableOpacity>
            </View>

            <PrimaryButton label="Se connecter" onPress={handleLogin} loading={isLoading} size="lg" />

            <View className="flex-row justify-center gap-1 mt-4">
              <Text className="text-text-secondary text-sm">Pas encore de compte ?</Text>
              <Link href="/(auth)/register" asChild>
                <TouchableOpacity>
                  <Text className="text-primary font-semibold text-sm">Créer un compte</Text>
                </TouchableOpacity>
              </Link>
            </View>

            <View className="flex-row justify-center mt-2">
              <Link href="/(auth)/driver-register" asChild>
                <TouchableOpacity className="flex-row items-center gap-1">
                  <MaterialCommunityIcons name="steering" size={14} color="#94a3b8" />
                  <Text className="text-text-secondary text-sm">Je suis chauffeur</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
