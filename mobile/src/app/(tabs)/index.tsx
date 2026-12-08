import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { api } from '@/lib/api';
import { useFilters, toQuery } from '@/lib/filters';
import { SORTS } from '@/lib/constants';
import ListingCard, { type Card } from '@/components/ListingCard';
import { C, Input, s } from '@/components/ui';

type Res = { total: number; page: number; pages: number; items: Card[] };

export default function Search() {
  const { filters, setFilters } = useFilters();
  const [items, setItems] = useState<Card[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState(filters.q ?? '');

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const r = await api<Res>(`/api/listings?${toQuery(filters)}&page=${page}`);
      setItems((prev) => (page === 1 ? r.items : [...prev, ...r.items]));
      setMeta(r);
    } catch (e) { Alert.alert('Erreur', (e as Error).message); }
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(1); }, [load]);

  const active = Object.entries(filters).filter(([k, v]) => k !== 'sort' && k !== 'q' && (Array.isArray(v) ? v.length : v)).length;
  const nextSort = () => {
    const i = SORTS.findIndex((x) => x.value === (filters.sort ?? 'recent'));
    setFilters({ ...filters, sort: SORTS[(i + 1) % SORTS.length].value });
  };
  async function saveAlert() {
    try {
      await api('/api/alerts', { body: { name: [filters.brand, filters.model].filter(Boolean).join(' ') || 'Toutes les voitures', filters: Object.fromEntries(new URLSearchParams(toQuery(filters))) } });
      Alert.alert('Alerte créée', 'Vous verrez les nouvelles annonces dans Compte › Mes alertes.');
    } catch { router.push('/connexion'); }
  }

  return (
    <View style={s.screen}>
      <View style={{ padding: 12, gap: 8 }}>
        <View style={s.row}>
          <Input value={q} onChangeText={setQ} placeholder="Rechercher une voiture" returnKeyType="search"
            onSubmitEditing={() => setFilters({ ...filters, q })} />
          <Pressable onPress={() => router.push('/filtres')} style={[s.chip, { justifyContent: 'center' }]}>
            <Text>Filtres{active ? ` (${active})` : ''}</Text>
          </Pressable>
        </View>
        <View style={[s.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
          <Text style={s.muted}>{meta.total.toLocaleString('fr-FR')} annonces</Text>
          <View style={s.row}>
            <Pressable onPress={saveAlert}><Text style={{ color: C.primary }}>🔔 Alerte</Text></Pressable>
            <Pressable onPress={nextSort}><Text style={{ color: C.primary }}>↕ {SORTS.find((x) => x.value === (filters.sort ?? 'recent'))?.label}</Text></Pressable>
          </View>
        </View>
      </View>
      <FlatList
        data={items}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => <ListingCard l={item} />}
        contentContainerStyle={{ paddingHorizontal: 12 }}
        onEndReached={() => !loading && meta.page < meta.pages && load(meta.page + 1)}
        onEndReachedThreshold={0.5}
        refreshing={loading && meta.page === 1}
        onRefresh={() => load(1)}
        ListEmptyComponent={loading ? undefined : <Text style={s.empty}>Aucune annonce</Text>}
        ListFooterComponent={loading && meta.page > 0 ? <ActivityIndicator style={{ margin: 16 }} /> : undefined}
      />
    </View>
  );
}
