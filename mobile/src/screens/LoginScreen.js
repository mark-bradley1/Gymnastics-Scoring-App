import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { Btn, ErrorText, Field } from '../components';
import PrivacyConsent from '../PrivacyConsent';
import { SIGNUP_ROLE_OPTIONS } from '../permissions';
import { colors, radius, shadow, styles } from '../styles';

export default function LoginScreen({ onSignIn }) {
  const [mode, setMode] = useState('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('PARENT');
  const [consent, setConsent] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const submit = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    if (isRegister && (!firstName.trim() || !lastName.trim())) {
      setError('Enter your first and last name');
      return;
    }
    if (isRegister && !consent) {
      setError('Agree to the privacy notice to create an account');
      return;
    }

    setBusy(true);
    try {
      if (isRegister) {
        await api.register({
          email: email.trim(),
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          role,
          privacyConsent: consent,
        });
      }
      await onSignIn({ email: email.trim(), password });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.container, { paddingTop: 72 }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <View
          style={[
            {
              width: 76,
              height: 76,
              borderRadius: 24,
              backgroundColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            },
            shadow,
          ]}
        >
          <Ionicons name="ribbon" size={38} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { marginTop: 16, textAlign: 'center' }]}>Gymnastics Scores</Text>
        <Text style={[styles.muted, { textAlign: 'center', fontSize: 15 }]}>
          Follow your gymnast all season long
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={[styles.bold, { fontSize: 18, marginBottom: 14 }]}>
          {isRegister ? 'Create your account' : 'Sign in'}
        </Text>

        {isRegister ? (
          <>
            <Field label="First name" value={firstName} onChangeText={setFirstName} autoCapitalize="words" />
            <Field label="Last name" value={lastName} onChangeText={setLastName} autoCapitalize="words" />

            <Text style={styles.label}>I am a</Text>
            {SIGNUP_ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setRole(option.value)}
                  style={{
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.primarySoft : colors.surface,
                    borderRadius: radius.md,
                    padding: 12,
                    marginBottom: 8,
                  }}
                >
                  <Text style={styles.bold}>{option.label}</Text>
                  <Text style={styles.muted}>{option.description}</Text>
                </Pressable>
              );
            })}
          </>
        ) : null}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
        <Field
          label={isRegister ? 'Password (at least 8 characters)' : 'Password'}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {isRegister ? <PrivacyConsent checked={consent} onChange={setConsent} label="I agree to the privacy notice" /> : null}

        <ErrorText>{error}</ErrorText>
        {busy ? <ActivityIndicator color={colors.primary} style={{ marginBottom: 12 }} /> : null}

        <Btn title={isRegister ? 'Create account' : 'Sign in'} onPress={submit} disabled={busy} />
      </View>

      <Btn
        variant="secondary"
        title={isRegister ? 'Already have an account? Sign in' : 'New here? Create an account'}
        onPress={() => {
          setError('');
          setMode(isRegister ? 'login' : 'register');
        }}
      />
    </ScrollView>
  );
}
