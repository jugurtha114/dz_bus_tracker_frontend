import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { MapWrapper } from '../../src/components/map/MapWrapper';

const C = {
  bg: '#030D1A',
  primary: '#06B6D4',
  text: '#F0F8FF',
  muted: '#64748b',
  border: 'rgba(6,182,212,0.2)',
  success: '#10B981',
  warn: '#F59E0B',
  danger: '#EF4444',
};

function LiveDot() {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);
  return <Animated.View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: C.success, opacity }} />;
}

export default function RealtimeTrackingScreen() {
  const router = useRouter();
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  useActiveBuses();

  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);
  const [topBarHeight, setTopBarHeight] = useState(90);

  const selectedBus = selectedBusId ? activeBuses.find((b) => b.id === selectedBusId) : null;

  // Stats
  const highOcc = activeBuses.filter((b) => b.occupancy_level === 'high').length;
  const medOcc = activeBuses.filter((b) => b.occupancy_level === 'medium').length;
  const totalPassengers = activeBuses.reduce((sum, b) => sum + (b.passenger_count ?? 0), 0);

  const handleBusSelect = (id: string) => {
    setSelectedBusId(id);
    setShowList(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Map */}
      <MapWrapper
        buses={activeBuses as any}
        onBusPress={handleBusSelect}
        style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        followBusId={selectedBusId}
        selectedBusId={selectedBusId}
      />

      {/* Top bar */}
      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }}
        onLayout={(e) => setTopBarHeight(e.nativeEvent.layout.height)}
      >
        <SafeAreaView edges={['top']}>
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            paddingHorizontal: 16, paddingVertical: 10, gap: 10,
          }}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
              style={{
                width: 40, height: 40, borderRadius: 12,
                backgroundColor: 'rgba(6,15,30,0.88)',
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center', justifyContent: 'center',
              }}
              accessibilityLabel="Retour"
            >
              <MaterialCommunityIcons name="arrow-left" size={20} color={C.text} />
            </TouchableOpacity>

            <View style={{
              flex: 1,
              backgroundColor: 'rgba(6,15,30,0.88)',
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
              borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9,
            }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 14 }}>Suivi en temps réel</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
                <LiveDot />
                <Text style={{ color: C.success, fontSize: 11, fontWeight: '700' }}>
                  {activeBuses.length} bus actifs · {totalPassengers} passagers
                </Text>
              </View>
            </View>

            {/* Bus list toggle */}
            <TouchableOpacity
              onPress={() => setShowList((s) => !s)}
              hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
              style={{
                width: 40, height: 40, borderRadius: 12,
                backgroundColor: showList ? 'rgba(6,182,212,0.2)' : 'rgba(6,15,30,0.88)',
                borderWidth: 1, borderColor: showList ? C.primary : 'rgba(255,255,255,0.12)',
                alignItems: 'center', justifyContent: 'center',
              }}
              accessibilityLabel="Liste des bus"
            >
              <MaterialCommunityIcons name="format-list-bulleted" size={20} color={showList ? C.primary : C.muted} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Bus list panel */}
      {showList && (
        <View style={{
          position: 'absolute', top: topBarHeight + 8, left: 16, right: 16,
          zIndex: 1100,
          backgroundColor: 'rgba(6,15,30,0.97)',
          borderRadius: 16, borderWidth: 1, borderColor: C.border,
          maxHeight: 300,
        }}>
          <View style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6 }}>
            <Text style={{ color: C.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Bus actifs ({activeBuses.length})
            </Text>
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 10, gap: 6 }}>
            {activeBuses.map((bus) => {
              const occ = bus.occupancy_level;
              const occColor = occ === 'high' ? C.danger : occ === 'medium' ? C.warn : C.primary;
              return (
                <TouchableOpacity
                  key={bus.id}
                  onPress={() => handleBusSelect(bus.id)}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 10,
                    backgroundColor: selectedBusId === bus.id ? 'rgba(6,182,212,0.1)' : 'rgba(255,255,255,0.03)',
                    borderRadius: 10, borderWidth: 1,
                    borderColor: selectedBusId === bus.id ? C.primary : 'rgba(255,255,255,0.06)',
                    padding: 10,
                  }}
                  accessibilityLabel={`Sélectionner bus ${bus.license_plate}`}
                >
                  <View style={{
                    width: 32, height: 32, borderRadius: 8,
                    backgroundColor: `${occColor}15`,
                    borderWidth: 1, borderColor: `${occColor}40`,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <MaterialCommunityIcons name="bus" size={16} color={occColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.text, fontWeight: '700', fontSize: 13, letterSpacing: 0.8 }}>
                      {bus.license_plate}
                    </Text>
                    <Text style={{ color: C.muted, fontSize: 11 }}>{bus.model}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 2 }}>
                    <Text style={{ color: occColor, fontSize: 11, fontWeight: '700' }}>
                      {bus.passenger_count ?? 0}/{bus.capacity}
                    </Text>
                    {bus.speed != null && bus.speed > 0 && (
                      <Text style={{ color: C.muted, fontSize: 10 }}>{Math.round(bus.speed)} km/h</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
            {activeBuses.length === 0 && (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: C.muted, fontSize: 13 }}>Aucun bus actif</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}

      {/* Bottom stats bar */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1000,
        backgroundColor: 'rgba(6,15,30,0.97)',
        borderTopWidth: 1, borderTopColor: C.border,
        borderTopLeftRadius: 20, borderTopRightRadius: 20,
      }}>
        <SafeAreaView edges={['bottom']}>
          <View style={{ padding: 14, gap: 10 }}>
            {/* Selected bus info */}
            {selectedBus && (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 10,
                backgroundColor: 'rgba(6,182,212,0.08)',
                borderRadius: 12, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                padding: 12,
              }}>
                <MaterialCommunityIcons name="bus" size={20} color={C.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.text, fontWeight: '800', fontSize: 14, letterSpacing: 1 }}>
                    {selectedBus.license_plate}
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 11 }}>
                    {selectedBus.passenger_count ?? 0}/{selectedBus.capacity} passagers
                    {selectedBus.speed != null && selectedBus.speed > 0
                      ? ` · ${Math.round(selectedBus.speed)} km/h` : ''}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedBusId(null)}
                  style={{ padding: 6 }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityLabel="Désélectionner"
                >
                  <MaterialCommunityIcons name="close" size={16} color={C.muted} />
                </TouchableOpacity>
              </View>
            )}

            {/* Fleet stats row */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <GlassCard style={{ flex: 1, padding: 10, alignItems: 'center', gap: 2 }}>
                <Text style={{ color: C.primary, fontSize: 18, fontWeight: '900' }}>{activeBuses.length}</Text>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 }}>Actifs</Text>
              </GlassCard>
              <GlassCard style={{ flex: 1, padding: 10, alignItems: 'center', gap: 2 }}>
                <Text style={{ color: C.warn, fontSize: 18, fontWeight: '900' }}>{medOcc}</Text>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 }}>Occupé</Text>
              </GlassCard>
              <GlassCard style={{ flex: 1, padding: 10, alignItems: 'center', gap: 2 }}>
                <Text style={{ color: C.danger, fontSize: 18, fontWeight: '900' }}>{highOcc}</Text>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 }}>Complet</Text>
              </GlassCard>
              <GlassCard style={{ flex: 1, padding: 10, alignItems: 'center', gap: 2 }}>
                <Text style={{ color: C.success, fontSize: 18, fontWeight: '900' }}>{totalPassengers}</Text>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 }}>Passagers</Text>
              </GlassCard>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </View>
  );
}
