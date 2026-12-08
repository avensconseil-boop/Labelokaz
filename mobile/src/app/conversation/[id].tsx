import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { euro } from '@/lib/format';
import { C, Input, s } from '@/components/ui';

type Msg = { id: string; senderId: string; body: string };
type Conv = { listing: { id: string; title: string; price: number }; other: { name: string }; messages: Msg[] };

export default function Conversation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [conv, setConv] = useState<Conv | null>(null);
  const [body, setBody] = useState('');
  const list = useRef<FlatList<Msg>>(null);
  const load = useCallback(() => api<Conv>(`/api/conversations/${id}`).then(setConv).catch(() => {}), [id]);
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);

  async function send() {
    if (!body.trim()) return;
    await api(`/api/conversations/${id}`, { body: { body } });
    setBody('');
    load();
  }
  if (!conv) return null;
  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: conv.other.name }} />
      <Pressable onPress={() => router.push({ pathname: '/annonce/[id]', params: { id: conv.listing.id } })} style={{ padding: 12, backgroundColor: C.white }}>
        <Text style={{ color: C.primary }}>{conv.listing.title} · {euro(conv.listing.price)}</Text>
      </Pressable>
      <FlatList ref={list} data={conv.messages} keyExtractor={(m) => m.id} contentContainerStyle={{ padding: 12, gap: 6 }}
        onContentSizeChange={() => list.current?.scrollToEnd()}
        renderItem={({ item: m }) => {
          const me = m.senderId === user?.id;
          return (
            <View style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '78%', backgroundColor: me ? C.primary : '#e2e8f0', borderRadius: 16, padding: 10 }}>
              <Text style={{ color: me ? C.white : C.text }}>{m.body}</Text>
            </View>
          );
        }} />
      <View style={[s.row, { padding: 10, backgroundColor: C.white }]}>
        <Input value={body} onChangeText={setBody} placeholder="Votre message…" />
        <Pressable onPress={send} style={{ justifyContent: 'center', paddingHorizontal: 12 }}><Text style={{ color: C.primary, fontWeight: '700' }}>Envoyer</Text></Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
