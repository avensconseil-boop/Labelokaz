import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ago } from '@/lib/format';
import RequireAuth from '@/components/RequireAuth';
import { C, CarImage, s } from '@/components/ui';

type Conv = { id: string; listing: { title: string; image: string | null }; other: { name: string }; lastMessage: { body: string } | null; unread: number; updatedAt: string };

export default function Messages() {
  const { user } = useAuth();
  const [items, setItems] = useState<Conv[]>([]);
  useFocusEffect(useCallback(() => { if (user) api<{ items: Conv[] }>('/api/conversations').then((r) => setItems(r.items)).catch(() => {}); }, [user]));
  return (
    <RequireAuth>
      <FlatList style={s.screen} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(c) => c.id}
        ListEmptyComponent={<Text style={s.empty}>Aucun message</Text>}
        renderItem={({ item: c }) => (
          <Pressable onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: c.id } })} style={[s.card, { flexDirection: 'row', gap: 10, alignItems: 'center' }]}>
            <CarImage src={c.listing.image ?? undefined} style={{ width: 56, height: 56, borderRadius: 8 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600' }}>{c.other.name}</Text>
              <Text style={s.muted} numberOfLines={1}>{c.listing.title}</Text>
              <Text numberOfLines={1}>{c.lastMessage?.body}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={[s.muted, { fontSize: 11 }]}>{ago(c.updatedAt)}</Text>
              {c.unread > 0 && <Text style={{ backgroundColor: C.primary, color: C.white, borderRadius: 10, paddingHorizontal: 6, fontSize: 12 }}>{c.unread}</Text>}
            </View>
          </Pressable>
        )} />
    </RequireAuth>
  );
}
