import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { C } from '@/components/ui';
import { APP_NAME } from '@/lib/constants';

const icon = (e: string) => ({ color }: { color: ColorValue }) => <Text style={{ fontSize: 20, color }}>{e}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: C.primary, headerTintColor: C.text }}>
      <Tabs.Screen name="index" options={{ title: 'Rechercher', headerTitle: APP_NAME, tabBarIcon: icon('🔍') }} />
      <Tabs.Screen name="favoris" options={{ title: 'Favoris', tabBarIcon: icon('♡') }} />
      <Tabs.Screen name="deposer" options={{ title: 'Publier', headerTitle: 'Déposer une annonce', tabBarIcon: icon('＋') }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages', tabBarIcon: icon('✉') }} />
      <Tabs.Screen name="compte" options={{ title: 'Compte', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
