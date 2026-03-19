import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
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
    <View style={{ flex: 1, backgroundColor: '#030D1A' }}>
      {/* Background image */}
      <Image
        source={require('../../assets/images/auth_bg.jpg')}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />
      {/* Dark overlay */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(3,13,26,0.85)' }]} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo / header area */}
            <View style={{ alignItems: 'center', marginBottom: 36 }}>
              <View style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: 'rgba(6,182,212,0.12)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.30)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <MaterialCommunityIcons name="bus" size={36} color="#06B6D4" />
              </View>
              <Text style={{ color: '#F0F8FF', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 }}>Bon retour !</Text>
              <Text style={{ color: '#64748b', fontSize: 15, marginTop: 6 }}>Connectez-vous à votre compte</Text>
            </View>

            {/* Form card */}
            <View style={{ backgroundColor: 'rgba(13,31,53,0.75)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.15)', borderRadius: 20, padding: 24, gap: 16 }}>
              {error && (
                <View style={{ backgroundColor: 'rgba(239,68,68,0.10)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.30)', borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#EF4444" />
                  <Text style={{ color: '#EF4444', fontSize: 13, flex: 1 }}>{error}</Text>
                </View>
              )}

              <InputField
                label="Email"
                icon="email-outline"
                value={email}
                onChangeText={setEmail}
                placeholder="vous@exemple.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />

              <InputField
                label="Mot de passe"
                icon="lock-outline"
                value={password}
                onChangeText={setPassword}
                placeholder="Votre mot de passe"
                secureTextEntry={!showPassword}
                rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                onRightIconPress={() => setShowPassword((v) => !v)}
                error={errors.password}
              />

              <TouchableOpacity
                onPress={() => router.push('/(auth)/forgot-password')}
                hitSlop={{ top: 14, bottom: 14, left: 16, right: 16 }}
                style={{ alignSelf: 'flex-end' }}
                accessibilityLabel="Mot de passe oublié"
                accessibilityRole="link"
              >
                <Text style={{ color: '#06B6D4', fontSize: 13, fontWeight: '600' }}>Mot de passe oublié ?</Text>
              </TouchableOpacity>

              <PrimaryButton label="Se connecter" onPress={handleLogin} loading={isLoading} size="lg" />
            </View>

            {/* Register links */}
            <View style={{ alignItems: 'center', marginTop: 28, gap: 16 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Text style={{ color: '#64748b', fontSize: 14 }}>Pas encore de compte ?</Text>
                <Link href="/(auth)/register" asChild>
                  <TouchableOpacity
                    hitSlop={{ top: 14, bottom: 14, left: 8, right: 8 }}
                    accessibilityLabel="Créer un compte"
                    accessibilityRole="link"
                  >
                    <Text style={{ color: '#06B6D4', fontSize: 14, fontWeight: '700' }}>Créer un compte</Text>
                  </TouchableOpacity>
                </Link>
              </View>

              <Link href="/(auth)/driver-register" asChild>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(6,182,212,0.08)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.20)', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 }}>
                  <MaterialCommunityIcons name="steering" size={18} color="#06B6D4" />
                  <Text style={{ color: '#06B6D4', fontSize: 14, fontWeight: '600' }}>Je suis chauffeur</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
