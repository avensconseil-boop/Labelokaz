import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import RequireAuth from '@/components/RequireAuth';
import ListingCard, { type Card } from '@/components/ListingCard';
import { s } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function Favoris() {
  const { user } = useAuth();
  const [items, setItems] = useState<Card[]>([]);
  useFocusEffect(useCallback(() => { if (user) api<{ items: Card[] }>('/api/favorites').then((r) => setItems(r.items)).catch(() => {}); }, [user]));
  return (
    <RequireAuth>
      <FlatList style={s.screen} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(l) => l.id}
        renderItem={({ item }) => <ListingCard l={item} />} ListEmptyComponent={<Text style={s.empty}>Aucune annonce sauvegardée</Text>} />
    </RequireAuth>
  );
}
