import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { img } from '@/lib/api';

export const C = { primary: '#0369a1', bg: '#f8fafc', text: '#0f172a', muted: '#64748b', border: '#cbd5e1', white: '#fff' };

export function Button({ title, onPress, variant = 'primary', disabled }: { title: string; onPress: () => void; variant?: 'primary' | 'outline'; disabled?: boolean }) {
  const outline = variant === 'outline';
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.btn, outline ? s.btnOutline : { backgroundColor: C.primary }, (pressed || disabled) && { opacity: 0.6 }]}>
      <Text style={[s.btnText, outline && { color: C.primary }]}>{title}</Text>
    </Pressable>
  );
}

export const Input = (p: TextInputProps) => <TextInput placeholderTextColor={C.muted} {...p} style={[s.input, p.style]} />;

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.primary, borderColor: C.primary }]}>
      <Text style={{ color: active ? C.white : C.text, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function CarImage({ src, style }: { src?: string; style: object }) {
  return src ? <Image source={{ uri: img(src) }} style={style} contentFit="cover" />
    : <View style={[style, { backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 32 }}>🚗</Text></View>;
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  card: { backgroundColor: C.white, borderRadius: 12, padding: 12, marginBottom: 10 },
  h1: { fontSize: 22, fontWeight: '700', color: C.text },
  h2: { fontSize: 16, fontWeight: '600', color: C.text, marginBottom: 6 },
  price: { fontSize: 18, fontWeight: '700', color: C.primary },
  muted: { color: C.muted, fontSize: 13 },
  label: { fontWeight: '600', marginTop: 12, marginBottom: 6, color: C.text },
  row: { flexDirection: 'row', gap: 8 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 10, backgroundColor: C.white, flex: 1, color: C.text },
  btn: { borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  btnOutline: { borderWidth: 1, borderColor: C.primary },
  btnText: { color: C.white, fontWeight: '700' },
  chip: { borderWidth: 1, borderColor: C.border, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: C.white },
  error: { color: '#dc2626', marginVertical: 6 },
  empty: { textAlign: 'center', color: C.muted, marginTop: 40 },
});
