import { BRANDS, FUELS, GEARBOXES, VEHICLE_TYPES, CRITAIR, SORTS } from "@/lib/constants";

// Référentiels pour les formulaires (web et mobile)
export function GET() {
  return Response.json({ brands: BRANDS, fuels: FUELS, gearboxes: GEARBOXES, vehicleTypes: VEHICLE_TYPES, critair: CRITAIR, sorts: SORTS });
}
