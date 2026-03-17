import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';

const faqs = [
  { q: 'Comment signaler une attente ?', a: 'Allez sur la fiche d\'un arrêt et appuyez sur "Signaler l\'attente". Indiquez le nombre de personnes en attente.' },
  { q: 'Comment gagner des points ?', a: 'Vos signalements vérifiés par les chauffeurs vous rapportent des points. Plus votre précision est élevée, plus vous gagnez.' },
  { q: 'Pourquoi les bus ne se mettent pas à jour ?', a: 'La mise à jour en temps réel nécessite une connexion internet. Vérifiez votre connexion.' },
];

export default function HelpScreen() {
  return (
    <ScreenContainer scrollable>
      <AppBar title="Aide" showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <Text className="text-text-secondary text-sm uppercase tracking-wider font-bold">Questions fréquentes</Text>
        {faqs.map((faq, i) => (
          <GlassCard key={i} className="p-4 gap-2">
            <View className="flex-row items-start gap-2">
              <MaterialCommunityIcons name="help-circle" size={18} color="#06B6D4" style={{ marginTop: 1 }} />
              <Text className="text-text-primary font-semibold flex-1 text-sm">{faq.q}</Text>
            </View>
            <Text className="text-text-secondary text-sm leading-5 pl-6">{faq.a}</Text>
          </GlassCard>
        ))}
      </View>
    </ScreenContainer>
  );
}
