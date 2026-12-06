import type { Account } from '../../../demo';
import { plans } from '../../../mock/permits';
import { findPlate, type PlateRecord } from '../../../mock/plates';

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
