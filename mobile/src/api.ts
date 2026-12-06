/** Small HTTP client for the Python API. The mobile app keeps no password locally. */

export type ServerVehicle = { vehicle_id: number; license_plate: string; state: string | null };
export type ServerCustomer = {
  customer_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: 'user' | 'admin';
  vehicle: ServerVehicle | null;
};

function baseUrl(url: string) {
  return url.replace(/\/$/, '');
}

async function request<T>(url: string, path: string, init?: RequestInit): Promise<T> {
  if (!url) throw new Error('Set the Python API address in the mobile app settings.');
  const response = await fetch(`${baseUrl(url)}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof body.detail === 'string' ? body.detail : `Server returned ${response.status}.`);
  return body as T;
}

export function signup(url: string, input: { firstName: string; lastName: string; email: string; password: string; licensePlate: string }) {
  return request<{ customer_id: number; license_plate: string }>(url, '/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ first_name: input.firstName, last_name: input.lastName, email: input.email, password: input.password, license_plate: input.licensePlate }),
  });
}

export function login(url: string, email: string, password: string) {
  return request<{ customer: ServerCustomer }>(url, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function listReservations(url: string, customerId: number) {
  return request<{ reservations: Record<string, unknown>[] }>(url, `/api/reservations?customer_id=${customerId}`);
}

export function createReservation(url: string, input: Record<string, unknown>) {
  return request<{ reservation: Record<string, unknown> }>(url, '/api/reservations', {
    method: 'POST', body: JSON.stringify(input),
  });
}

export function cancelReservation(url: string, reservationId: number, customerId: number) {
  return request<{ reservation_id: number }>(url, `/api/reservations/${reservationId}?customer_id=${customerId}`, { method: 'DELETE' });
}

export function lookupPlate(url: string, plate: string) {
  return request<Record<string, unknown>>(url, `/api/admin/plates/${encodeURIComponent(plate)}`);
}
