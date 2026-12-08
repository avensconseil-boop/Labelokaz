import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useFilters, type Filters } from '@/lib/filters';
import { BRANDS, FUELS, GEARBOXES, VEHICLE_TYPES } from '@/lib/constants';
import { Button, Chip, Input, s } from '@/components/ui';

export default function FiltersScreen() {
  const { filters, setFilters } = useFilters();
  const [f, setF] = useState<Filters>(filters);
  const set = (k: keyof Filters, v: string | string[] | undefined) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (k: 'fuel' | 'gearbox' | 'vehicleType', v: string) => {
    const cur = f[k] ?? [];
    set(k, cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]);
  };
  const range = (label: string, k: 'price' | 'year' | 'km') => (
    <>
      <Text style={s.label}>{label}</Text>
      <View style={s.row}>
        <Input keyboardType="numeric" placeholder="Min" value={f[`${k}Min`] ?? ''} onChangeText={(v) => set(`${k}Min`, v)} />
        <Input keyboardType="numeric" placeholder="Max" value={f[`${k}Max`] ?? ''} onChangeText={(v) => set(`${k}Max`, v)} />
      </View>
    </>
  );
  const chips = (k: 'fuel' | 'gearbox' | 'vehicleType', items: readonly { value: string; label: string }[]) => (
    <View style={[s.row, { flexWrap: 'wrap' }]}>
      {items.map((i) => <Chip key={i.value} label={i.label} active={!!f[k]?.includes(i.value)} onPress={() => toggle(k, i.value)} />)}
    </View>
  );

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={s.label}>Marque</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {Object.keys(BRANDS).map((b) => (
          <Chip key={b} label={b} active={f.brand === b} onPress={() => setF((x) => ({ ...x, brand: x.brand === b ? undefined : b, model: undefined }))} />
        ))}
      </ScrollView>
      {f.brand && (
        <>
          <Text style={s.label}>Modèle</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {BRANDS[f.brand].map((m) => <Chip key={m} label={m} active={f.model === m} onPress={() => set('model', f.model === m ? undefined : m)} />)}
          </View>
        </>
      )}
      {range('Prix (€)', 'price')}
      {range('Année', 'year')}
      {range('Kilométrage', 'km')}
      <Text style={s.label}>Carburant</Text>{chips('fuel', FUELS)}
      <Text style={s.label}>Boîte de vitesse</Text>{chips('gearbox', GEARBOXES)}
      <Text style={s.label}>Type de véhicule</Text>{chips('vehicleType', VEHICLE_TYPES)}
      <Text style={s.label}>Département</Text>
      <Input placeholder="ex : 69" value={f.department ?? ''} onChangeText={(v) => set('department', v)} />
      <Text style={s.label}>Vendeur</Text>
      <View style={s.row}>
        {[['', 'Tous'], ['particulier', 'Particuliers'], ['pro', 'Pros']].map(([v, l]) => (
          <Chip key={v} label={l} active={(f.sellerType ?? '') === v} onPress={() => set('sellerType', v || undefined)} />
        ))}
      </View>
      <View style={{ gap: 8, marginTop: 24 }}>
        <Button title="Voir les résultats" onPress={() => { setFilters(f); router.back(); }} />
        <Button title="Effacer les filtres" variant="outline" onPress={() => setF({ sort: f.sort })} />
      </View>
    </ScrollView>
  );
}
