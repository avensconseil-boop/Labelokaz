import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { PRIVATE_MAX_ACTIVE, PRO_PRICE_EUR, PRO_TRIAL_DAYS } from '@/lib/plans';
import { Button, Chip, Input, s } from '@/components/ui';

export default function Connexion() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [type, setType] = useState<'particulier' | 'pro'>('particulier');
  const [f, setF] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');
  const set = (k: string) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const field = (k: string, placeholder: string, extra: object = {}) => <Input placeholder={placeholder} value={f[k] ?? ''} onChangeText={set(k)} {...extra} />;

  async function submit() {
    setErr('');
    try {
      if (mode === 'login') await login(f.email ?? '', f.password ?? '');
      else if (type === 'particulier') await register({ accountType: 'particulier', email: f.email, password: f.password, name: f.name, phone: f.phone || undefined });
      else await register({
        accountType: 'pro', email: f.email, password: f.password, name: f.name,
        company: { name: f.companyName, siret: f.siret, address: f.address, zipcode: f.zipcode, city: f.city, phone: f.phone, website: f.website ?? '' },
      });
      router.back();
    } catch (e) { setErr((e as Error).message); }
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 24, gap: 10 }} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</Text>
      {mode === 'register' && (
        <>
          <View style={s.row}>
            <Chip label="Particulier" active={type === 'particulier'} onPress={() => setType('particulier')} />
            <Chip label="Professionnel" active={type === 'pro'} onPress={() => setType('pro')} />
          </View>
          <Text style={s.muted}>
            {type === 'particulier' ? `Gratuit, jusqu'à ${PRIVATE_MAX_ACTIVE} annonces en ligne.` : `Annonces illimitées pour ${PRO_PRICE_EUR} € HT/mois, ${PRO_TRIAL_DAYS} jours d'essai gratuit.`}
          </Text>
          {field('name', type === 'pro' ? 'Nom du contact' : 'Nom ou pseudo')}
        </>
      )}
      {field('email', 'Email', { autoCapitalize: 'none', keyboardType: 'email-address' })}
      {field('password', 'Mot de passe (8 caractères min.)', { secureTextEntry: true })}
      {mode === 'register' && type === 'pro' && (
        <>
          <Text style={s.label}>Votre entreprise</Text>
          {field('companyName', 'Raison sociale')}
          {field('siret', 'SIRET (14 chiffres)', { keyboardType: 'numeric' })}
          {field('address', 'Adresse')}
          <View style={s.row}>{field('zipcode', 'Code postal', { keyboardType: 'numeric' })}{field('city', 'Ville')}</View>
          {field('phone', 'Téléphone', { keyboardType: 'phone-pad' })}
          {field('website', 'Site web (facultatif)', { autoCapitalize: 'none' })}
        </>
      )}
      {!!err && <Text style={s.error}>{err}</Text>}
      <Button title={mode === 'login' ? 'Se connecter' : 'Créer mon compte'} onPress={submit} />
      <Button variant="outline" title={mode === 'login' ? 'Pas de compte ? S’inscrire' : 'Déjà inscrit ? Se connecter'} onPress={() => setMode(mode === 'login' ? 'register' : 'login')} />
    </ScrollView>
  );
}
