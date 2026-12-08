import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import RequireAuth from '@/components/RequireAuth';
import { Button, s } from '@/components/ui';

export default function Compte() {
  const { user, logout } = useAuth();
  const item = (label: string, href: '/mes-annonces' | '/alertes') => (
    <Pressable onPress={() => router.push(href)} style={s.card}><Text style={{ fontSize: 16 }}>{label} ›</Text></Pressable>
  );
  return (
    <RequireAuth>
      <View style={[s.screen, { padding: 12 }]}>
        <View style={s.card}>
          <Text style={s.h1}>{user?.name}</Text>
          <Text style={s.muted}>{user?.email}{user?.isPro ? ' · Professionnel' : ''}</Text>
        </View>
        {item('Mes annonces', '/mes-annonces')}
        {item('Mes alertes', '/alertes')}
        <View style={{ marginTop: 20 }}><Button title="Se déconnecter" variant="outline" onPress={logout} /></View>
      </View>
    </RequireAuth>
  );
}
