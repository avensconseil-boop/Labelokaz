import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { api, img } from '@/lib/api';
import { BRANDS, FUELS, GEARBOXES, VEHICLE_TYPES } from '@/lib/constants';
import { Button, Chip, Input, s } from './ui';

type F = Record<string, string>;
const NUM = ['price', 'year', 'mileage', 'powerDin', 'fiscalPower', 'doors', 'seats'];

export default function ListingForm({ initial }: { initial?: F & { id?: string; images?: string[] } }) {
  const [f, setF] = useState<F>(() => {
    const o: F = {};
    for (const [k, v] of Object.entries(initial ?? {})) if (v != null && k !== 'images') o[k] = String(v);
    return o;
  });
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const field = (k: string, placeholder: string, numeric = false) => (
    <Input placeholder={placeholder} value={f[k] ?? ''} onChangeText={set(k)} keyboardType={numeric ? 'numeric' : 'default'} />
  );
  const pick = (k: string, items: readonly { value: string; label: string }[]) => (
    <View style={[s.row, { flexWrap: 'wrap' }]}>
      {items.map((i) => <Chip key={i.value} label={i.label} active={f[k] === i.value} onPress={() => set(k)(i.value)} />)}
    </View>
  );

  async function addPhotos() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.7, selectionLimit: 10 });
    if (r.canceled) return;
    const fd = new FormData();
    for (const a of r.assets) {
      if (typeof window !== 'undefined' && a.file) fd.append('files', a.file);
      else fd.append('files', { uri: a.uri, name: a.fileName ?? 'photo.jpg', type: a.mimeType ?? 'image/jpeg' } as unknown as Blob);
    }
    try {
      const { urls } = await api<{ urls: string[] }>('/api/upload', { body: fd });
      setImages((x) => [...x, ...urls].slice(0, 10));
    } catch (e) { Alert.alert('Erreur', (e as Error).message); }
  }

  async function submit() {
    setBusy(true);
    const body: Record<string, unknown> = { images };
    for (const [k, v] of Object.entries(f)) {
      if (['id', 'sellerId', 'createdAt', 'updatedAt', 'views', 'department', 'status', 'seller', 'lat', 'lng'].includes(k) || v === '') continue;
      body[k] = NUM.includes(k) ? Number(v) : v;
    }
    try {
      const r = await api<{ id: string }>(initial?.id ? `/api/listings/${initial.id}` : '/api/listings', { method: initial?.id ? 'PATCH' : 'POST', body });
      router.replace({ pathname: '/annonce/[id]', params: { id: r.id } });
      if (!initial?.id) setF({});
    } catch (e) { Alert.alert('Vérifiez le formulaire', (e as Error).message); }
    setBusy(false);
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Text style={s.label}>Photos ({images.length}/10)</Text>
      <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
        {images.map((u) => (
          <Pressable key={u} onLongPress={() => setImages((x) => x.filter((y) => y !== u))}>
            <Image source={{ uri: img(u) }} style={{ width: 100, height: 75, borderRadius: 6 }} />
          </Pressable>
        ))}
        <Pressable onPress={addPhotos} style={[s.chip, { width: 100, height: 75, alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' }]}>
          <Text>+ Photos</Text>
        </Pressable>
      </ScrollView>
      <Text style={s.label}>Titre</Text>{field('title', 'ex : Clio 5 TCe 90 Intens')}
      <Text style={s.label}>Marque</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {Object.keys(BRANDS).map((b) => <Chip key={b} label={b} active={f.brand === b} onPress={() => setF((x) => ({ ...x, brand: b, model: '' }))} />)}
      </ScrollView>
      {f.brand ? (<><Text style={s.label}>Modèle</Text>
        <View style={[s.row, { flexWrap: 'wrap' }]}>{BRANDS[f.brand].map((m) => <Chip key={m} label={m} active={f.model === m} onPress={() => set('model')(m)} />)}</View></>) : null}
      <View style={s.row}>{field('year', 'Année', true)}{field('mileage', 'Kilométrage', true)}</View>
      <View style={s.row}>{field('price', 'Prix (€)', true)}{field('powerDin', 'Puissance (ch)', true)}</View>
      <Text style={s.label}>Carburant</Text>{pick('fuel', FUELS)}
      <Text style={s.label}>Boîte de vitesse</Text>{pick('gearbox', GEARBOXES)}
      <Text style={s.label}>Type de véhicule</Text>{pick('vehicleType', VEHICLE_TYPES)}
      <View style={s.row}>{field('doors', 'Portes', true)}{field('seats', 'Places', true)}{field('color', 'Couleur')}</View>
      <View style={s.row}>{field('city', 'Ville')}{field('zipcode', 'Code postal', true)}</View>
      <Text style={s.label}>Description</Text>
      <Input multiline value={f.description ?? ''} onChangeText={set('description')} placeholder="État, entretien, options…" style={{ minHeight: 120, textAlignVertical: 'top' }} />
      <View style={{ marginTop: 12 }}><Button title={initial?.id ? 'Enregistrer' : 'Publier l’annonce'} onPress={submit} disabled={busy} /></View>
    </ScrollView>
  );
}
