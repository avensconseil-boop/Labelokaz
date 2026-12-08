import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import { useFilters, type Filters } from '@/lib/filters';
import RequireAuth from '@/components/RequireAuth';
import { C, s } from '@/components/ui';

type A = { id: string; name: string; filters: Record<string, unknown>; newCount: number };
const LISTS = ['fuel', 'gearbox', 'vehicleType'];

export default function Alertes() {
  const [items, setItems] = useState<A[]>([]);
  const { setFilters } = useFilters();
  const load = useCallback(() => { api<{ items: A[] }>('/api/alerts').then((r) => setItems(r.items)).catch(() => {}); }, []);
  useFocusEffect(load);

  function open(a: A) {
    const f: Filters = {};
    for (const [k, v] of Object.entries(a.filters)) (f as Record<string, unknown>)[k] = Array.isArray(v) ? v : LISTS.includes(k) ? [String(v)] : String(v);
    setFilters(f);
    api(`/api/alerts/${a.id}/matches`).catch(() => {}); // marque comme consultée
    router.navigate('/');
  }
  const remove = (a: A) => Alert.alert('Supprimer', `Supprimer l’alerte « ${a.name} » ?`, [
    { text: 'Annuler' }, { text: 'Supprimer', style: 'destructive', onPress: () => api(`/api/alerts/${a.id}`, { method: 'DELETE' }).then(load) },
  ]);

  return (
    <RequireAuth>
      <FlatList style={s.screen} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(a) => a.id}
        ListEmptyComponent={<Text style={s.empty}>Aucune alerte. Lancez une recherche puis touchez « 🔔 Alerte ».</Text>}
        renderItem={({ item: a }) => (
          <Pressable onPress={() => open(a)} onLongPress={() => remove(a)} style={[s.card, { flexDirection: 'row', alignItems: 'center' }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600' }}>{a.name}</Text>
              <Text style={s.muted} numberOfLines={1}>{Object.entries(a.filters).filter(([k]) => k !== 'sort').map(([k, v]) => `${k}: ${v}`).join(' · ')}</Text>
            </View>
            {a.newCount > 0 && <Text style={{ backgroundColor: C.primary, color: C.white, borderRadius: 10, paddingHorizontal: 8 }}>{a.newCount} nouv.</Text>}
          </Pressable>
        )} />
    </RequireAuth>
  );
}
