import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import { euro } from '@/lib/format';
import RequireAuth from '@/components/RequireAuth';
import { C, s } from '@/components/ui';

type L = { id: string; title: string; price: number; status: string; views: number; _count: { favorites: number } };

export default function MesAnnonces() {
  const [items, setItems] = useState<L[]>([]);
  const load = useCallback(() => { api<{ items: L[] }>('/api/listings/mine').then((r) => setItems(r.items)).catch(() => {}); }, []);
  useFocusEffect(load);

  const actions = (l: L) => Alert.alert(l.title, undefined, [
    { text: 'Modifier', onPress: () => router.push({ pathname: '/annonce/modifier', params: { id: l.id } }) },
    l.status === 'active'
      ? { text: 'Marquer vendue', onPress: () => api(`/api/listings/${l.id}`, { method: 'PATCH', body: { status: 'sold' } }).then(load) }
      : { text: 'Réactiver', onPress: () => api(`/api/listings/${l.id}`, { method: 'PATCH', body: { status: 'active' } }).then(load) },
    { text: 'Supprimer', style: 'destructive', onPress: () => api(`/api/listings/${l.id}`, { method: 'DELETE' }).then(load) },
    { text: 'Annuler', style: 'cancel' },
  ]);

  return (
    <RequireAuth>
      <FlatList style={s.screen} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(l) => l.id}
        ListEmptyComponent={<Text style={s.empty}>Aucune annonce publiée</Text>}
        renderItem={({ item: l }) => (
          <Pressable onPress={() => router.push({ pathname: '/annonce/[id]', params: { id: l.id } })} onLongPress={() => actions(l)} style={s.card}>
            <View style={[s.row, { justifyContent: 'space-between' }]}>
              <Text style={{ fontWeight: '600', flex: 1 }}>{l.title}</Text>
              <Pressable onPress={() => actions(l)}><Text style={{ color: C.primary }}>•••</Text></Pressable>
            </View>
            <Text style={s.muted}>{euro(l.price)} · {l.status === 'active' ? 'En ligne' : l.status === 'sold' ? 'Vendue' : 'Archivée'} · {l.views} vues · {l._count.favorites} favoris</Text>
          </Pressable>
        )} />
    </RequireAuth>
  );
}
