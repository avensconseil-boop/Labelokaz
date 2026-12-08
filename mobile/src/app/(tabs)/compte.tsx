import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { STATUS_LABEL, PRO_PRICE_EUR, PRO_TRIAL_DAYS } from '@/lib/plans';
import RequireAuth from '@/components/RequireAuth';
import { Button, s } from '@/components/ui';

export default function Compte() {
  const { user, logout, refresh } = useAuth();
  useFocusEffect(useCallback(() => { refresh(); }, [])); // eslint-disable-line react-hooks/exhaustive-deps
  const item = (label: string, href: '/mes-annonces' | '/alertes') => (
    <Pressable onPress={() => router.push(href)} style={s.card}><Text style={{ fontSize: 16 }}>{label} ›</Text></Pressable>
  );
  const active = user?.subscriptionStatus === 'active' || user?.subscriptionStatus === 'trialing';
  return (
    <RequireAuth>
      <View style={[s.screen, { padding: 12 }]}>
        <View style={s.card}>
          <Text style={s.h1}>{user?.company?.name ?? user?.name}</Text>
          <Text style={s.muted}>{user?.email} · {user?.isPro ? 'Professionnel' : 'Particulier'}</Text>
        </View>
        {user?.isPro && (
          <View style={s.card}>
            <Text style={s.h2}>Abonnement Pro</Text>
            <Text style={{ fontWeight: '600', color: active ? '#047857' : '#b45309' }}>{STATUS_LABEL[user.subscriptionStatus ?? 'none']}</Text>
            {user.currentPeriodEnd && active && <Text style={s.muted}>Jusqu’au {new Date(user.currentPeriodEnd).toLocaleDateString('fr-FR')}</Text>}
            {!active && (
              <Text style={[s.muted, { marginTop: 6 }]}>
                {PRO_PRICE_EUR} € HT/mois, {PRO_TRIAL_DAYS} jours offerts. L’abonnement se gère depuis votre Espace Pro sur le site web.
              </Text>
            )}
          </View>
        )}
        {item('Mes annonces', '/mes-annonces')}
        {item('Mes alertes', '/alertes')}
        <View style={{ marginTop: 20 }}><Button title="Se déconnecter" variant="outline" onPress={logout} /></View>
      </View>
    </RequireAuth>
  );
}
