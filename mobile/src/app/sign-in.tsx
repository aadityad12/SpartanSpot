import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, Screen, SegmentedControl } from '../components/kit';
import { Button, Emblem, Icon } from '../components/ui';
import { ADMIN_EMAIL, useDemo, type Role } from '../demo';
import { student as sampleStudent } from '../mock/people';
import { colors } from '../theme';

type Mode = 'signin' | 'signup';

const modes: { value: Mode; label: string }[] = [
  { value: 'signin', label: 'Sign in' },
  { value: 'signup', label: 'Sign up' },
];

const home: Record<Role, Href> = { student: '/', admin: '/admin' };

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function SignInScreen() {
  const { role, accountsReady, signIn, signUp, signInAs } = useDemo();
  const params = useLocalSearchParams<{ as?: string; next?: string }>();
  const requested = first(params.as);
  const next = first(params.next);
  const deepLinkRole: Role | null = requested === 'student' || requested === 'admin' ? requested : null;
  const navigated = useRef(false);

  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
<<<<<<< HEAD
  const [password, setPassword] = useState('');
  const [plate, setPlate] = useState('');
  const [submitting, setSubmitting] = useState(false);
=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
  const [error, setError] = useState<string | null>(null);

  // Demo deep link: ?as=student|admin signs in, then jumps to `next` (same-app paths only).
  useEffect(() => {
    if (deepLinkRole && role !== deepLinkRole) signInAs(deepLinkRole);
  }, [deepLinkRole, role, signInAs]);

  // Navigate only after the role is committed, so the tab guards don't bounce back here.
  useEffect(() => {
    if (!deepLinkRole || role !== deepLinkRole || navigated.current) return;
    navigated.current = true;
    const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? (next as Href) : home[deepLinkRole];
    router.replace(safeNext);
  }, [deepLinkRole, role, next]);

  const switchMode = (value: Mode) => {
    setMode(value);
    setError(null);
  };

<<<<<<< HEAD
  const submit = async () => {
    setSubmitting(true);
    const result = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(name, email, password, plate);
    setSubmitting(false);
=======
  const submit = () => {
    const result = mode === 'signin' ? signIn(email) : signUp(name, email);
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    router.replace(home[result.role]);
  };

<<<<<<< HEAD
  const canSubmit = accountsReady && !submitting && email.trim().length > 0
    && password.length >= 6 && (mode === 'signin' || (name.trim().length > 0 && plate.trim().length > 0));
=======
  const canSubmit = accountsReady && email.trim().length > 0 && (mode === 'signin' || name.trim().length > 0);
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Emblem size={44} color={colors.gold} />
        </View>
        <Text style={styles.wordmark}>
          Spartan<Text style={styles.wordmarkLight}>Spot</Text>
        </Text>
        <Text style={styles.tagline}>Find your spot. Skip the circling.</Text>
      </View>

      <Card style={styles.card}>
        <SegmentedControl options={modes} value={mode} onChange={switchMode} />

        {mode === 'signup' ? (
          <View style={styles.field}>
            <Text style={styles.label}>FULL NAME</Text>
            <TextInput
              accessibilityLabel="Full name"
              value={name}
              onChangeText={value => { setName(value); setError(null); }}
              placeholder="Sammy Spartan"
              placeholderTextColor={colors.muted}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              style={styles.input}
            />
          </View>
        ) : null}

<<<<<<< HEAD
        {mode === 'signup' ? (
          <View style={styles.field}>
            <Text style={styles.label}>LICENSE PLATE</Text>
            <TextInput
              accessibilityLabel="License plate"
              value={plate}
              onChangeText={value => { setPlate(value.toUpperCase()); setError(null); }}
              placeholder="5CMP686"
              placeholderTextColor={colors.muted}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="next"
              style={styles.input}
            />
          </View>
        ) : null}

=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
        <View style={styles.field}>
          <Text style={styles.label}>SJSU EMAIL</Text>
          <TextInput
            accessibilityLabel="SJSU email"
            value={email}
            onChangeText={value => { setEmail(value); setError(null); }}
            onSubmitEditing={() => { if (canSubmit) submit(); }}
            placeholder="first.last@sjsu.edu"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="go"
            style={styles.input}
          />
        </View>

<<<<<<< HEAD
        <View style={styles.field}>
          <Text style={styles.label}>PASSWORD</Text>
          <TextInput
            accessibilityLabel="Password"
            value={password}
            onChangeText={value => { setPassword(value); setError(null); }}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.muted}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={() => { if (canSubmit) void submit(); }}
            style={styles.input}
          />
        </View>

=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
        {error ? (
          <View accessibilityLiveRegion="polite" style={styles.error}>
            <Icon name="alert-circle" size={16} color={colors.red} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button
<<<<<<< HEAD
          title={submitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
=======
          title={mode === 'signin' ? 'Sign in' : 'Create account'}
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
          icon="arrow-right"
          onPress={submit}
          disabled={!canSubmit}
        />
      </Card>

      <View style={styles.hints}>
        <Text style={styles.hint}>Only @sjsu.edu email addresses can sign in.</Text>
        <Text style={styles.hint}>
<<<<<<< HEAD
          Demo student: <Text style={styles.hintStrong}>{sampleStudent.email}</Text> / <Text style={styles.hintStrong}>password123</Text>
        </Text>
        <Text style={styles.hint}>
          Parking Services: <Text style={styles.hintStrong}>{ADMIN_EMAIL}</Text> / <Text style={styles.hintStrong}>admin123</Text>
        </Text>
      </View>

      <Text style={styles.footer}>Accounts, passwords, and vehicles are checked by the parking database.</Text>
=======
          Sample student: <Text style={styles.hintStrong}>{sampleStudent.email}</Text>
        </Text>
        <Text style={styles.hint}>
          Parking Services: <Text style={styles.hintStrong}>{ADMIN_EMAIL}</Text>
        </Text>
      </View>

      <Text style={styles.footer}>Prototype · accounts are saved on this device only</Text>
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: 8, paddingTop: 24, paddingBottom: 12 },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: { fontSize: 32, fontWeight: '800', letterSpacing: -1, color: colors.primary },
  wordmarkLight: { fontWeight: '400', color: colors.gold },
  tagline: { fontSize: 15, color: colors.muted },
  card: { gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: colors.muted },
  input: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.background,
  },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  errorText: { flex: 1, fontSize: 13, color: colors.red },
  hints: { gap: 4, alignItems: 'center' },
  hint: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  hintStrong: { fontWeight: '700', color: colors.ink },
  footer: { textAlign: 'center', fontSize: 12, color: colors.muted, marginTop: 4 },
});
