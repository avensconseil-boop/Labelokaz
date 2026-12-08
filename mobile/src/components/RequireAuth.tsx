import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { Button, s } from './ui';

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user)
    return (
      <View style={[s.screen, { padding: 24, justifyContent: 'center', gap: 12 }]}>
        <Text style={{ textAlign: 'center' }}>Connectez-vous pour accéder à cette page.</Text>
        <Button title="Se connecter" onPress={() => router.push('/connexion')} />
      </View>
    );
  return <>{children}</>;
}
