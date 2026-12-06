import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getSpot, type Spot, type SpotStatus } from './mock/garages';
import { admin, student as sampleStudent, type AdminProfile, type StudentProfile, type Vehicle } from './mock/people';
import { initialPermit, paymentHistory, plans, type Payment, type Permit, type Plan } from './mock/permits';
import { defaultRules, seedReservations, type Reservation, type Rules } from './mock/reservations';
<<<<<<< HEAD
import { cancelReservation as cancelRemote, createReservation as createRemote, listReservations, login as loginRemote, signup as signupRemote, type ServerCustomer } from './api';
import { useParking } from './store';

export type Role = 'student' | 'admin';
// The mobile app stores profile display data locally, but authentication and
// ownership are checked by the Python API and SQLite database.
export type Account = {
  customerId?: number;
  vehicleId?: number;
=======

export type Role = 'student' | 'admin';
// Course-project sign-in: an @sjsu.edu email is the whole identity. No password, no verification.
// Accounts are kept on this device only (AsyncStorage).
export type Account = {
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
  email: string;
  name: string;
  sjsuId: string;
  major: string;
  vehicles: Vehicle[];
  permit: Permit | null;
  payments: Payment[];
};
export type AuthResult = { ok: true; role: Role } | { ok: false; reason: string };
export const ADMIN_EMAIL = 'admin@sjsu.edu';
export type CreateResult = { ok: true; reservation: Reservation } | { ok: false; reason: string };
export type PurchaseOptions = { validFrom?: string; validUntil?: string; method?: string };
export type Demo = {
  role: Role | null;
  accountsReady: boolean;
  accounts: Account[];
<<<<<<< HEAD
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string, plate: string) => Promise<AuthResult>;
=======
  signIn: (email: string) => AuthResult;
  signUp: (name: string, email: string) => AuthResult;
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
  // Demo deep links (`/sign-in?as=student|admin`) sign in as the sample student or the admin.
  signInAs: (role: Role) => void;
  signOut: () => void;
  student: StudentProfile;
  admin: AdminProfile;

  reservations: Reservation[];
  createReservation: (input: {
    garageId: string;
    spotId: string;
    start: string;
    end: string;
    plate: string;
    fee: number;
<<<<<<< HEAD
  }) => Promise<CreateResult>;
  cancelReservation: (id: string) => Promise<void>;
=======
  }) => CreateResult;
  cancelReservation: (id: string) => void;
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
  usage: (date: Date) => { today: number; month: number };

  rules: Rules;
  updateRules: (patch: Partial<Rules>) => void;

  adminHolds: Record<string, string>;
  setAdminHold: (spotId: string, reason: string | null) => void;

  spotStatus: (spot: Spot) => SpotStatus;

  permit: Permit | null;
  // `options` carry the term and payment method picked at checkout; omitted values fall back to
  // a permit that starts today, paid with the default card.
  purchasePlan: (planId: Plan['id'], plates: string[], options?: PurchaseOptions) => Permit;
  payments: Payment[];
  vehicles: Vehicle[];
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  removeVehicle: (id: string) => void;
};

const DemoContext = createContext<Demo | null>(null);

const ACCOUNTS_KEY = 'spartanspot.accounts.v1';

const sampleAccount: Account = {
  email: sampleStudent.email,
  name: sampleStudent.name,
  sjsuId: sampleStudent.sjsuId,
  major: sampleStudent.major,
  vehicles: sampleStudent.vehicles,
  permit: initialPermit,
  payments: paymentHistory,
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isSjsuEmail(email: string) {
  return /^[^\s@]+@sjsu\.edu$/.test(normalizeEmail(email));
}

<<<<<<< HEAD
function splitName(name: string) {
  const parts = name.trim().replace(/\s+/g, ' ').split(' ');
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') || 'Student' };
}

function vehicleFromServer(vehicle: { vehicle_id: number; license_plate: string; state: string | null }): Vehicle {
  return { id: `db-vehicle-${vehicle.vehicle_id}`, plate: vehicle.license_plate, state: vehicle.state ?? 'CA', make: '—', model: '—', color: '—', primary: true };
}

function accountFromCustomer(customer: ServerCustomer, previous?: Account): Account {
  const vehicle = customer.vehicle ? vehicleFromServer(customer.vehicle) : undefined;
  return {
    ...previous,
    customerId: customer.customer_id,
    vehicleId: customer.vehicle?.vehicle_id,
    email: customer.email,
    name: `${customer.first_name} ${customer.last_name}`.trim(),
    sjsuId: previous?.sjsuId ?? '',
    major: previous?.major ?? '',
    vehicles: vehicle ? [vehicle] : previous?.vehicles ?? [],
    // Signup creates a current demo permit in SQLite, so reflect that paid
    // vehicle in the mobile permit screen as well.
    permit: previous?.permit ?? (vehicle ? { ...initialPermit, plates: [vehicle.plate] } : null),
    payments: previous?.payments ?? [],
  };
}

=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

function toProfile(account: Account): StudentProfile {
  return {
    id: account.email,
    name: account.name,
    initials: initialsOf(account.name),
    sjsuId: account.sjsuId,
    email: account.email,
    major: account.major,
    vehicles: account.vehicles,
  };
}

function isAccount(value: unknown): value is Account {
  const item = value as Account;
  return !!item && typeof item.email === 'string' && typeof item.name === 'string'
    && Array.isArray(item.vehicles) && Array.isArray(item.payments);
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function isSameDay(first: Date, second: Date) {
  return first.getFullYear() === second.getFullYear()
    && first.getMonth() === second.getMonth()
    && first.getDate() === second.getDate();
}

function isSameMonth(first: Date, second: Date) {
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth();
}

function toDateOnly(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function randomCode(prefix: string, length: number) {
  let code = '';
  for (let index = 0; index < length; index += 1) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `${prefix}-${code}`;
}

function permitEnd(planId: Plan['id'], from: Date) {
  const end = new Date(from);
  if (planId === 'daily') end.setDate(end.getDate() + 1);
  else if (planId === 'monthly') end.setMonth(end.getMonth() + 1);
  else if (planId === 'semester') end.setMonth(end.getMonth() + 4);
  else end.setFullYear(end.getFullYear() + 1);
  return end;
}

<<<<<<< HEAD
function localSpotId(spotId: string) {
  return /^[A1-A4]$/.test(spotId) ? `camera_1-1-${spotId}` : spotId;
}

function serverReservationToLocal(row: Record<string, unknown>, holder: string): Reservation {
  const databaseSpot = String(row.spot_id ?? '');
  const cameraSpot = /^[A1-A4]$/.test(databaseSpot);
  const reservationId = Number(row.reservation_id);
  return {
    id: `db-${reservationId}`,
    code: `DB-${reservationId}`,
    garageId: cameraSpot ? 'camera_1' : 'north',
    spotId: cameraSpot ? localSpotId(databaseSpot) : databaseSpot,
    plate: String(row.license_plate ?? ''),
    holder,
    start: String(row.reserved_from),
    end: String(row.expires_at),
    status: row.status === 'cancelled' ? 'cancelled' : row.status === 'fulfilled' ? 'completed' : row.status === 'active' ? 'active' : 'upcoming',
    fee: 0,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const { apiUrl } = useParking();
=======
export function DemoProvider({ children }: { children: ReactNode }) {
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
  const [role, setRole] = useState<Role | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([sampleAccount]);
  const [accountsReady, setAccountsReady] = useState(false);
  const [currentEmail, setCurrentEmail] = useState<string | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>(seedReservations);
  const [rules, setRules] = useState<Rules>(defaultRules);
  const [adminHolds, setAdminHolds] = useState<Record<string, string>>({});

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(ACCOUNTS_KEY).then(value => {
      if (!value || !mounted) return;
      const saved = JSON.parse(value);
      const list: Account[] = Array.isArray(saved) ? saved.filter(isAccount) : [];
      // The sample student always exists so the demo links keep working.
      setAccounts(list.some(item => item.email === sampleAccount.email) ? list : [sampleAccount, ...list]);
    }).catch(() => {})
      .finally(() => { if (mounted) setAccountsReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (accountsReady) AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)).catch(() => {});
  }, [accounts, accountsReady]);

  const account = accounts.find(item => item.email === currentEmail) ?? sampleAccount;
  const student = useMemo(() => toProfile(account), [account]);
  const { vehicles, permit, payments } = account;

  // Applies a change to the signed-in student's account.
  const updateAccount = useCallback((change: (current: Account) => Account) => {
    setAccounts(list => list.map(item => (item.email === (currentEmail ?? sampleAccount.email) ? change(item) : item)));
  }, [currentEmail]);

<<<<<<< HEAD
  const syncReservations = useCallback(async (customerId: number, holder: string) => {
    try {
      const result = await listReservations(apiUrl, customerId);
      const remote = result.reservations.map(row => serverReservationToLocal(row, holder));
      setReservations(current => [...remote, ...current.filter(item => !item.id.startsWith('db-'))]);
    } catch {
      // The login remains successful; the reservations screen will show the
      // local seed data until the API becomes available again.
    }
  }, [apiUrl]);

  const signIn = useCallback(async (input: string, password: string): Promise<AuthResult> => {
    const email = normalizeEmail(input);
    if (!isSjsuEmail(email)) return { ok: false, reason: 'Use your @sjsu.edu email address.' };
    if (password.length < 6) return { ok: false, reason: 'Password must contain at least 6 characters.' };
    try {
      const result = await loginRemote(apiUrl, email, password);
      const customer = result.customer;
      const previous = accounts.find(item => item.email === email);
      const next = accountFromCustomer(customer, previous);
      setAccounts(list => list.some(item => item.email === email) ? list.map(item => item.email === email ? next : item) : [...list, next]);
      setCurrentEmail(email);
      setRole(customer.role === 'admin' ? 'admin' : 'student');
      void syncReservations(customer.customer_id, next.name);
      return { ok: true, role: customer.role === 'admin' ? 'admin' : 'student' };
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message : 'Could not sign in.' };
    }
  }, [apiUrl, accounts, syncReservations]);

  const signUp = useCallback(async (nameInput: string, input: string, password: string, plateInput: string): Promise<AuthResult> => {
    const name = nameInput.trim().replace(/\s+/g, ' ');
    const email = normalizeEmail(input);
    const plate = plateInput.replace(/[^a-z0-9]/gi, '').toUpperCase();
    if (!name) return { ok: false, reason: 'Enter your name.' };
    if (!isSjsuEmail(email)) return { ok: false, reason: 'Use your @sjsu.edu email address.' };
    if (password.length < 6) return { ok: false, reason: 'Password must contain at least 6 characters.' };
    if (!plate) return { ok: false, reason: 'Enter one license plate.' };
    if (email === ADMIN_EMAIL) return { ok: false, reason: 'That address is reserved for Parking Services. Sign in instead.' };
    try {
      await signupRemote(apiUrl, { ...splitName(name), email, password, licensePlate: plate });
      const loginResult = await loginRemote(apiUrl, email, password);
      const next = accountFromCustomer(loginResult.customer, { email, name, sjsuId: '', major: '', vehicles: [], permit: null, payments: [] });
      setAccounts(list => [...list.filter(item => item.email !== email), next]);
      setCurrentEmail(email);
      setRole('student');
      void syncReservations(loginResult.customer.customer_id, next.name);
      return { ok: true, role: 'student' };
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message : 'Could not create account.' };
    }
  }, [apiUrl, syncReservations]);
=======
  const signIn = useCallback((input: string): AuthResult => {
    const email = normalizeEmail(input);
    if (!isSjsuEmail(email)) return { ok: false, reason: 'Use your @sjsu.edu email address.' };
    if (email === ADMIN_EMAIL) {
      setCurrentEmail(null);
      setRole('admin');
      return { ok: true, role: 'admin' };
    }
    if (!accounts.some(item => item.email === email)) {
      return { ok: false, reason: 'No account uses that email yet. Sign up first.' };
    }
    setCurrentEmail(email);
    setRole('student');
    return { ok: true, role: 'student' };
  }, [accounts]);

  const signUp = useCallback((nameInput: string, input: string): AuthResult => {
    const name = nameInput.trim().replace(/\s+/g, ' ');
    const email = normalizeEmail(input);
    if (!name) return { ok: false, reason: 'Enter your name.' };
    if (!isSjsuEmail(email)) return { ok: false, reason: 'Use your @sjsu.edu email address.' };
    if (email === ADMIN_EMAIL) return { ok: false, reason: 'That address is reserved for Parking Services. Sign in instead.' };
    if (accounts.some(item => item.email === email)) {
      return { ok: false, reason: 'An account already uses that email. Sign in instead.' };
    }
    setAccounts(list => [...list, { email, name, sjsuId: '', major: '', vehicles: [], permit: null, payments: [] }]);
    setCurrentEmail(email);
    setRole('student');
    return { ok: true, role: 'student' };
  }, [accounts]);
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

  const signInAs = useCallback((next: Role) => {
    setCurrentEmail(next === 'student' ? sampleAccount.email : null);
    setRole(next);
  }, []);

  const usage = useCallback((date: Date) => {
    const mine = reservations.filter(item => item.holder === student.name && item.status !== 'cancelled');
    return {
      today: mine.filter(item => isSameDay(new Date(item.start), date)).length,
      month: mine.filter(item => isSameMonth(new Date(item.start), date)).length,
    };
  }, [reservations, student.name]);

  const spotStatus = useCallback((spot: Spot): SpotStatus => {
    if (adminHolds[spot.id]) return 'reserved';
    const now = Date.now();
    const held = reservations.some(item => item.spotId === spot.id
      && item.status !== 'cancelled'
      && Date.parse(item.start) <= now
      && now < Date.parse(item.end));
    return held ? 'reserved' : spot.status;
  }, [adminHolds, reservations]);

<<<<<<< HEAD
  const createReservation = useCallback<Demo['createReservation']>(async input => {
=======
  const createReservation = useCallback<Demo['createReservation']>(input => {
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
    const spot = getSpot(input.spotId);
    if (!spot) return { ok: false, reason: 'That spot could not be found.' };
    const start = new Date(input.start);
    const end = new Date(input.end);

    const status = spotStatus(spot);
    if (status !== 'available') {
      return { ok: false, reason: `Spot ${spot.label} is ${status} right now. Pick a green spot.` };
    }

    const overlaps = reservations.some(item => item.spotId === spot.id
      && item.status !== 'cancelled'
      && Date.parse(item.start) < end.getTime()
      && start.getTime() < Date.parse(item.end));
    if (overlaps) return { ok: false, reason: `Spot ${spot.label} is already reserved for that time.` };

    const used = usage(start);
    if (used.today >= rules.dailyLimit) {
      const day = `${WEEKDAYS[start.getDay()]}, ${MONTHS[start.getMonth()]} ${start.getDate()}`;
      return {
        ok: false,
        reason: `You've used ${used.today} of ${rules.dailyLimit} reservations for ${day}. Daily limits reset at midnight.`,
      };
    }
    if (used.month >= rules.monthlyLimit) {
      const reset = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      return {
        ok: false,
        reason: `You've reached your monthly limit of ${rules.monthlyLimit} reservations. It resets on ${MONTHS[reset.getMonth()]} ${reset.getDate()}.`,
      };
    }

    const hours = (end.getTime() - start.getTime()) / (60 * 60 * 1000);
    if (hours > rules.maxHours) {
      return { ok: false, reason: `Reservations can be at most ${rules.maxHours} hours.` };
    }
    if (!(hours > 0)) return { ok: false, reason: 'The end time must be after the start time.' };

<<<<<<< HEAD
    if (!account.customerId || !account.vehicleId) {
      return { ok: false, reason: 'Sign in again so the database can identify your vehicle.' };
    }

    try {
      const remote = await createRemote(apiUrl, {
        customer_id: account.customerId,
        vehicle_id: account.vehicleId,
        spot_id: input.garageId === 'camera_1' ? input.spotId.split('-').pop() : input.spotId,
        reserved_from: input.start,
        hold_hours: Math.max(1, Math.ceil(hours)),
      });
      const reservation = serverReservationToLocal(remote.reservation, student.name);
      reservation.spotId = input.spotId;
      reservation.garageId = input.garageId;
      setReservations(current => [reservation, ...current]);
      return { ok: true, reservation };
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message : 'The database rejected the reservation.' };
    }
  }, [account, apiUrl, reservations, rules, spotStatus, usage, student.name]);

  const cancelReservation = useCallback(async (id: string) => {
    const reservation = reservations.find(item => item.id === id);
    if (reservation?.id.startsWith('db-') && account.customerId) {
      await cancelRemote(apiUrl, Number(id.slice(3)), account.customerId);
    }
    setReservations(current => current.map(item => (item.id === id ? { ...item, status: 'cancelled' } : item)));
  }, [account.customerId, apiUrl, reservations]);
=======
    const now = Date.now();
    const reservation: Reservation = {
      id: `res-${now.toString(36)}-${Math.floor(Math.random() * 1296).toString(36)}`,
      code: randomCode('SPT', 4),
      garageId: input.garageId,
      spotId: input.spotId,
      plate: input.plate,
      holder: student.name,
      start: input.start,
      end: input.end,
      status: start.getTime() <= now ? 'active' : 'upcoming',
      fee: input.fee,
      createdAt: new Date(now).toISOString(),
    };
    setReservations(current => [reservation, ...current]);
    return { ok: true, reservation };
  }, [reservations, rules, spotStatus, usage, student.name]);

  const cancelReservation = useCallback((id: string) => {
    setReservations(current => current.map(item => (item.id === id ? { ...item, status: 'cancelled' } : item)));
  }, []);
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

  const setAdminHold = useCallback((spotId: string, reason: string | null) => {
    setAdminHolds(current => {
      const next = { ...current };
      if (reason) next[spotId] = reason;
      else delete next[spotId];
      return next;
    });
  }, []);

  const purchasePlan = useCallback((planId: Plan['id'], plates: string[], options: PurchaseOptions = {}) => {
    const plan = plans.find(item => item.id === planId) ?? plans[0];
    const today = new Date();
    const next: Permit = {
      id: `permit-${today.getTime().toString(36)}`,
      planId: plan.id,
      name: `${plan.name} Permit`,
      validFrom: options.validFrom ?? toDateOnly(today),
      validUntil: options.validUntil ?? toDateOnly(permitEnd(plan.id, today)),
      plates,
      status: 'active',
      confirmation: randomCode('PRM', 4),
    };
    updateAccount(current => ({
      ...current,
      permit: next,
      payments: [
      {
        id: `pay-${today.getTime().toString(36)}`,
        date: toDateOnly(today),
        description: next.name,
        amount: plan.price,
        method: options.method ?? 'Visa •••• 4242',
      },
      ...current.payments,
      ],
    }));
    return next;
  }, [updateAccount]);

  const addVehicle = useCallback((vehicle: Omit<Vehicle, 'id'>) => {
    const added: Vehicle = { ...vehicle, id: `veh-${Date.now().toString(36)}` };
    updateAccount(account => {
      const current = account.vehicles;
      const others = vehicle.primary ? current.map(item => ({ ...item, primary: false })) : current;
      return { ...account, vehicles: [...others, { ...added, primary: vehicle.primary || current.length === 0 }] };
    });
  }, [updateAccount]);

  const removeVehicle = useCallback((id: string) => {
    updateAccount(account => {
      const remaining = account.vehicles.filter(item => item.id !== id);
      if (remaining.length > 0 && !remaining.some(item => item.primary)) {
        remaining[0] = { ...remaining[0], primary: true };
      }
      return { ...account, vehicles: remaining };
    });
  }, [updateAccount]);

  const value = useMemo<Demo>(() => ({
    role,
    accountsReady,
    accounts,
    signIn,
    signUp,
    signInAs,
    signOut: () => {
      setRole(null);
      setCurrentEmail(null);
    },
    student,
    admin,
    reservations,
    createReservation,
    cancelReservation,
    usage,
    rules,
    updateRules: patch => setRules(current => ({ ...current, ...patch })),
    adminHolds,
    setAdminHold,
    spotStatus,
    permit,
    purchasePlan,
    payments,
    vehicles,
    addVehicle,
    removeVehicle,
  }), [role, accountsReady, accounts, signIn, signUp, signInAs, student, reservations, createReservation, cancelReservation, usage, rules, adminHolds, setAdminHold,
    spotStatus, permit, purchasePlan, payments, vehicles, addVehicle, removeVehicle]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): Demo {
  const context = useContext(DemoContext);
  if (!context) throw new Error('DemoProvider is missing');
  return context;
}
