import { useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { Button, Input, s } from '@/components/ui';

export default function Connexion() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [f, setF] = useState({ email: '', password: '', name: '' });
  const [isPro, setIsPro] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit() {
    setErr('');
    try {
      if (mode === 'login') await login(f.email, f.password);
      else await register({ ...f, isPro });
      router.back();
    } catch (e) { setErr((e as Error).message); }
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 24, gap: 10 }} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</Text>
      {mode === 'register' && <Input placeholder="Nom ou pseudo" value={f.name} onChangeText={set('name')} />}
      <Input placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={f.email} onChangeText={set('email')} />
      <Input placeholder="Mot de passe" secureTextEntry value={f.password} onChangeText={set('password')} />
      {mode === 'register' && (
        <View style={[s.row, { alignItems: 'center' }]}><Switch value={isPro} onValueChange={setIsPro} /><Text>Je suis un professionnel</Text></View>
      )}
      {!!err && <Text style={s.error}>{err}</Text>}
      <Button title={mode === 'login' ? 'Se connecter' : 'Créer mon compte'} onPress={submit} />
      <Button variant="outline" title={mode === 'login' ? 'Pas de compte ? S’inscrire' : 'Déjà inscrit ? Se connecter'} onPress={() => setMode(mode === 'login' ? 'register' : 'login')} />
    </ScrollView>
  );
}
