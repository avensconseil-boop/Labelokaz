import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { euro, km, ago } from '@/lib/format';
import { FUELS, GEARBOXES, VEHICLE_TYPES, labelOf } from '@/lib/constants';
import { Button, CarImage, Input, s } from '@/components/ui';

type Listing = {
  id: string; title: string; price: number; description: string; brand: string; model: string; year: number; mileage: number;
  fuel: string; gearbox: string; vehicleType: string; color?: string; doors?: number; seats?: number; powerDin?: number;
  fiscalPower?: number; critair?: string; city: string; zipcode: string; images: string[]; createdAt: string; views: number;
  status: string; sellerId: string; seller: { id: string; name: string; isPro: boolean };
};

export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [l, setL] = useState<Listing | null>(null);
  const [fav, setFav] = useState(false);
  const [msg, setMsg] = useState('Bonjour, votre véhicule est-il toujours disponible ?');

  useEffect(() => {
    api<Listing>(`/api/listings/${id}`).then(setL).catch((e) => Alert.alert('Erreur', e.message));
    if (user) api<{ items: { id: string }[] }>('/api/favorites').then((r) => setFav(r.items.some((x) => x.id === id))).catch(() => {});
  }, [id, user]);

  if (!l) return null;
  const mine = user?.id === l.sellerId;

  async function toggleFav() {
    if (!user) return router.push('/connexion');
    if (fav) await api(`/api/favorites/${id}`, { method: 'DELETE' });
    else await api('/api/favorites', { body: { listingId: id } });
    setFav(!fav);
  }
  async function contact() {
    if (!user) return router.push('/connexion');
    try {
      const r = await api<{ id: string }>('/api/conversations', { body: { listingId: id, body: msg } });
      router.push({ pathname: '/conversation/[id]', params: { id: r.id } });
    } catch (e) { Alert.alert('Erreur', (e as Error).message); }
  }

  const specs: [string, unknown][] = [
    ['Marque', l.brand], ['Modèle', l.model], ['Année', l.year], ['Kilométrage', km(l.mileage)],
    ['Carburant', labelOf(FUELS, l.fuel)], ['Boîte', labelOf(GEARBOXES, l.gearbox)], ['Type', labelOf(VEHICLE_TYPES, l.vehicleType)],
    ['Couleur', l.color], ['Portes', l.doors], ['Places', l.seats], ['Puissance', l.powerDin && `${l.powerDin} ch`],
    ['Puissance fiscale', l.fiscalPower && `${l.fiscalPower} CV`], ["Crit'Air", l.critair],
  ];

  return (
    <ScrollView style={s.screen}>
      <Stack.Screen options={{ title: `${l.brand} ${l.model}` }} />
      <ScrollView horizontal pagingEnabled>
        {(l.images.length ? l.images : [undefined]).map((src, i) => <CarImage key={i} src={src} style={{ width: 400, height: 260 }} />)}
      </ScrollView>
      <View style={{ padding: 12 }}>
        <View style={s.card}>
          {l.status !== 'active' && <Text style={{ color: '#b45309' }}>{l.status === 'sold' ? 'Vendue' : 'Archivée'}</Text>}
          <Text style={s.h1}>{l.title}</Text>
          <Text style={s.price}>{euro(l.price)}</Text>
          <Text style={s.muted}>{l.city} {l.zipcode} · {ago(l.createdAt)} · {l.views} vues</Text>
          <View style={{ marginTop: 10 }}><Button title={fav ? '♥ Sauvegardée' : '♡ Sauvegarder'} variant="outline" onPress={toggleFav} /></View>
        </View>
        <View style={s.card}>
          <Text style={s.h2}>Caractéristiques</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {specs.filter(([, v]) => v != null && v !== '').map(([k, v]) => (
              <View key={k} style={{ width: '50%', marginBottom: 8 }}>
                <Text style={s.muted}>{k}</Text><Text style={{ fontWeight: '600' }}>{String(v)}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={s.card}><Text style={s.h2}>Description</Text><Text>{l.description}</Text></View>
        <View style={[s.card, { gap: 8 }]}>
          <Text style={s.h2}>{l.seller.name}{l.seller.isPro ? ' · PRO' : ''}</Text>
          {mine ? (
            <Button title="Modifier mon annonce" onPress={() => router.push({ pathname: '/annonce/modifier', params: { id } })} />
          ) : (
            <>
              <Input multiline value={msg} onChangeText={setMsg} style={{ minHeight: 70 }} />
              <Button title="Envoyer un message" onPress={contact} />
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
