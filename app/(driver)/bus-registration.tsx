import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { MultiStepForm } from '../../src/components/forms/MultiStepForm';
import { InputField } from '../../src/components/ui/InputField';
import { PhotoPickerField } from '../../src/components/forms/PhotoPickerField';
import { FormSection } from '../../src/components/forms/FormSection';
import { BusService } from '../../src/services/bus.service';

export default function BusRegistrationScreen() {
  const router = useRouter();
  const [form, setForm] = useState({
    license_plate: '', model: '', capacity: '', year: '',
    insurance_photo: '', registration_photo: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const set = (k: string) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleComplete = async () => {
    if (!form.license_plate.trim()) {
      Alert.alert('Champ requis', "Veuillez saisir la plaque d'immatriculation.");
      return;
    }
    if (form.capacity.trim()) {
      const cap = parseInt(form.capacity, 10);
      if (isNaN(cap) || cap <= 0) {
        Alert.alert('Valeur invalide', 'La capacité doit être un nombre entier positif.');
        return;
      }
    }
    if (form.year.trim()) {
      const yr = parseInt(form.year, 10);
      if (isNaN(yr) || yr < 1900 || yr > new Date().getFullYear() + 1) {
        Alert.alert('Année invalide', `L'année doit être comprise entre 1900 et ${new Date().getFullYear() + 1}.`);
        return;
      }
    }
    setIsLoading(true);
    try {
      const fd = new FormData();
      const photoFields = new Set(['insurance_photo', 'registration_photo']);
      Object.entries(form).forEach(([k, v]) => {
        if (!v) return;
        if (photoFields.has(k)) {
          // React Native requires file objects for multipart uploads
          const ext = v.split('.').pop()?.toLowerCase() ?? 'jpg';
          const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
          fd.append(k, { uri: v, type: mime, name: `${k}.${ext}` } as never);
        } else {
          fd.append(k, v);
        }
      });
      await BusService.create(fd);
      Alert.alert('Bus enregistré', 'Votre bus a été soumis pour approbation.', [
        { text: 'OK', onPress: () => router.replace('/(driver)/bus-management' as never) },
      ]);
    } catch (err: unknown) {
      const e = err as { detail?: string; errors?: Record<string, string[]>; message?: string };
      const errors = e.errors ?? {};
      const msg = e.detail
        ?? errors.license_plate?.[0]
        ?? errors.non_field_errors?.[0]
        ?? e.message
        ?? "Impossible d'enregistrer le bus.";
      Alert.alert('Erreur', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    {
      title: 'Immatriculation',
      content: (
        <FormSection title="Informations du bus">
          <InputField label="Plaque d'immatriculation" placeholder="Ex: 12345-003-16" value={form.license_plate} onChangeText={set('license_plate')} leftIcon="card-text-outline" />
          <InputField label="Modèle" placeholder="Ex: Mercedes Sprinter" value={form.model} onChangeText={set('model')} leftIcon="bus-side" />
        </FormSection>
      ),
    },
    {
      title: 'Capacité',
      content: (
        <FormSection title="Détails techniques">
          <InputField label="Capacité (passagers)" placeholder="Ex: 30" value={form.capacity} onChangeText={set('capacity')} keyboardType="numeric" leftIcon="account-group-outline" />
          <InputField label="Année de fabrication" placeholder="Ex: 2020" value={form.year} onChangeText={set('year')} keyboardType="numeric" leftIcon="calendar-outline" />
        </FormSection>
      ),
    },
    {
      title: 'Documents',
      content: (
        <FormSection title="Documents requis">
          <PhotoPickerField label="Photo assurance" uri={form.insurance_photo} onPick={set('insurance_photo')} />
          <PhotoPickerField label="Carte grise" uri={form.registration_photo} onPick={set('registration_photo')} />
        </FormSection>
      ),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <AppBar title="Enregistrer un bus" showBack variant="glass" />
      <View className="flex-1 px-4 pt-4">
        <MultiStepForm steps={steps} onComplete={handleComplete} onCancel={() => router.back()} isLoading={isLoading} completeLabel="Soumettre" />
      </View>
    </SafeAreaView>
  );
}
