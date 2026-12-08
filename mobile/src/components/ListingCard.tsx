import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { CarImage, s } from './ui';
import { euro, km, ago } from '@/lib/format';
import { FUELS, GEARBOXES, labelOf } from '@/lib/constants';

export type Card = {
  id: string; title: string; price: number; year: number; mileage: number; fuel: string; gearbox: string;
  city: string; zipcode: string; images: string[]; createdAt: string; seller: { isPro: boolean };
};

export default function ListingCard({ l }: { l: Card }) {
  return (
    <Link href={{ pathname: '/annonce/[id]', params: { id: l.id } }} asChild>
      <Pressable style={[s.card, { flexDirection: 'row', gap: 12 }]}>
        <CarImage src={l.images[0]} style={{ width: 120, height: 90, borderRadius: 8 }} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontWeight: '600' }}>{l.title}</Text>
          <Text style={s.price}>{euro(l.price)}</Text>
          <Text style={s.muted}>{l.year} · {km(l.mileage)} · {labelOf(FUELS, l.fuel)} · {labelOf(GEARBOXES, l.gearbox)}</Text>
          <Text style={[s.muted, { fontSize: 11, marginTop: 'auto' }]}>{l.seller.isPro ? 'PRO · ' : ''}{l.city} · {ago(l.createdAt)}</Text>
        </View>
      </Pressable>
    </Link>
  );
}
