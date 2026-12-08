import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { api } from '@/lib/api';
import RequireAuth from '@/components/RequireAuth';
import ListingForm from '@/components/ListingForm';

export default function Modifier() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [initial, setInitial] = useState<Record<string, string> & { images?: string[] }>();
  useEffect(() => { api(`/api/listings/${id}`).then(setInitial); }, [id]);
  return <RequireAuth>{initial ? <ListingForm initial={initial} /> : null}</RequireAuth>;
}
