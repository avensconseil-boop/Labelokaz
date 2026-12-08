import RequireAuth from '@/components/RequireAuth';
import ListingForm from '@/components/ListingForm';

export default function Vendre() {
  return <RequireAuth><ListingForm /></RequireAuth>;
}
