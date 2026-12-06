import type { Account } from '../../../demo';
import { plans } from '../../../mock/permits';
import { findPlate, type PlateRecord } from '../../../mock/plates';
<<<<<<< HEAD
import { lookupPlate as lookupPlateApi } from '../../../api';
=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

function normalize(plate: string): string {
  return plate.replace(/[^a-z0-9]/gi, '').toUpperCase();
}

function today(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Looks a plate up in the accounts registered in the app first (their vehicles and permits), then in
// the sample records. Camera sightings and past violations still come from the sample data.
export function lookupPlate(query: string, accounts: Account[]): PlateRecord | undefined {
  const plate = normalize(query);
  if (!plate) return undefined;
  const sample = findPlate(plate);
  const owner = accounts.find(account => account.vehicles.some(vehicle => normalize(vehicle.plate) === plate));
  const vehicle = owner?.vehicles.find(item => normalize(item.plate) === plate);
  if (!owner || !vehicle) return sample;

  const permit = owner.permit && owner.permit.plates.some(item => normalize(item) === plate) ? owner.permit : null;
  let payment: PlateRecord['payment'] = 'none';
  if (permit) {
    if (permit.status === 'unpaid') payment = 'unpaid';
    else if (permit.status === 'expired' || permit.validUntil < today()) payment = 'expired';
    else payment = 'paid';
  }

  return {
    plate,
    state: vehicle.state,
    make: vehicle.make,
    model: vehicle.model,
    color: vehicle.color,
    owner: { name: owner.name, sjsuId: owner.sjsuId || '—', role: 'Student' },
    permit: permit ? { name: permit.name, validFrom: permit.validFrom, validUntil: permit.validUntil } : null,
    payment,
    amountDue: payment === 'unpaid' ? plans.find(plan => plan.id === permit?.planId)?.price ?? 0 : 0,
    sightings: sample?.sightings ?? [],
    violations: sample?.violations ?? [],
  };
}
<<<<<<< HEAD

/** Convert the real SQLite lookup response into the existing admin screen shape. */
export async function lookupPlateInDatabase(apiUrl: string, query: string): Promise<PlateRecord | undefined> {
  const plate = normalize(query);
  if (!plate) return undefined;
  const result = await lookupPlateApi(apiUrl, plate) as {
    plate: string;
    registered: boolean;
    permit_valid: boolean;
    vehicle: { license_plate: string; state?: string | null; first_name?: string; last_name?: string; email?: string; permit_status?: string; start_date?: string; end_date?: string } | null;
    events: { spot_id: string; occupied_at: string; validation_status?: string | null }[];
  };
  if (!result.registered || !result.vehicle) return undefined;
  const vehicle = result.vehicle;
  return {
    plate: result.plate,
    state: vehicle.state ?? 'CA',
    make: '—',
    model: '—',
    color: '—',
    owner: { name: `${vehicle.first_name ?? ''} ${vehicle.last_name ?? ''}`.trim(), sjsuId: '—', role: 'Student' },
    permit: result.permit_valid ? { name: 'Active paid permit', validFrom: vehicle.start_date ?? '—', validUntil: vehicle.end_date ?? '—' } : null,
    payment: result.permit_valid ? 'paid' : 'expired',
    amountDue: result.permit_valid ? 0 : 0,
    sightings: result.events.map(event => ({ garageId: event.spot_id, level: 1, at: event.occupied_at })),
    violations: [],
  };
}
=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
