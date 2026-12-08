import RequireAuth from '@/components/RequireAuth';
import ListingForm from '@/components/ListingForm';

export default function Deposer() {
  return <RequireAuth><ListingForm /></RequireAuth>;
}
