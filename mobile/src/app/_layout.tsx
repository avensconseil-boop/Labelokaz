import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/lib/auth';
import { FiltersProvider } from '@/lib/filters';
import { C } from '@/components/ui';

export default function RootLayout() {
  return (
    <AuthProvider>
      <FiltersProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerTintColor: C.primary, contentStyle: { backgroundColor: C.bg } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="annonce/[id]" options={{ title: 'Annonce' }} />
          <Stack.Screen name="annonce/modifier" options={{ title: 'Modifier l’annonce' }} />
          <Stack.Screen name="conversation/[id]" options={{ title: 'Conversation' }} />
          <Stack.Screen name="filtres" options={{ title: 'Filtres', presentation: 'modal' }} />
          <Stack.Screen name="connexion" options={{ title: 'Connexion', presentation: 'modal' }} />
          <Stack.Screen name="alertes" options={{ title: 'Mes alertes' }} />
          <Stack.Screen name="mes-annonces" options={{ title: 'Mes annonces' }} />
        </Stack>
      </FiltersProvider>
    </AuthProvider>
  );
}
