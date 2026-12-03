import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, Chip, ErrorText, Field } from '../components';
import PrivacyConsent from '../PrivacyConsent';
import { ROLE_OPTIONS } from '../permissions';
import { colors, styles } from '../styles';

const EMPTY_FORM = { firstName: '', lastName: '', email: '', password: '', role: 'PARENT', privacyConsent: false };

// Admin only: see every account, change its role, and create new accounts directly.
export default function AccountsScreen() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [resetId, setResetId] = useState(null); // account whose password is being reset
  const [resetPassword, setResetPassword] = useState('');

  const load = useCallback(async () => {
    try {
      setAccounts(await api.getUsers());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const changeRole = async (account, role) => {
    if (account.role === role) return;
    setError('');
    setMessage('');
    try {
      const updated = await api.setUserRole(account.id, role);
      setAccounts((list) => list.map((a) => (a.id === updated.id ? updated : a)));
    } catch (e) {
      setError(e.message);
    }
  };

  const openReset = (account) => {
    setError('');
    setMessage('');
    setResetPassword('');
    setResetId(account.id);
  };

  const closeReset = () => {
    setResetId(null);
    setResetPassword('');
  };

  // Sets a temporary password for another account. Their saved sign-in stops working,
  // so they need to sign in again with the temporary password.
  const resetAccountPassword = async (account) => {
    setError('');
    setMessage('');
    if (resetPassword.length < 8) return setError('The temporary password must be at least 8 characters');
    try {
      await api.resetUserPassword(account.id, resetPassword);
      setMessage(`Password reset for ${account.displayName}. Share the temporary password with them.`);
      closeReset();
    } catch (e) {
      setError(e.message);
    }
  };

  const setField = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  const createAccount = async () => {
    setError('');
    setMessage('');
    if (!form.firstName.trim() || !form.lastName.trim()) return setError('Enter the first and last name');
    if (!form.email.trim()) return setError('Enter an email');
    if (form.password.length < 8) return setError('The temporary password must be at least 8 characters');
    if (!form.privacyConsent) return setError('The person must agree to the privacy notice first');

    setBusy(true);
    try {
      const created = await api.createAccount({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        privacyConsent: form.privacyConsent,
      });
      setMessage(`Created ${created.displayName}. Share the temporary password with them.`);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.container}
      data={accounts}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <View>
          <Text style={styles.muted}>
            Admins can do everything. Parents manage their gymnasts, meet entries, and scores. Supporters can only
            add, change, and delete scores.
          </Text>

          <Btn
            variant="secondary"
            title={showForm ? 'Close' : 'Add an account'}
            icon="person-add-outline"
            onPress={() => {
              setShowForm(!showForm);
              setError('');
              setMessage('');
            }}
          />

          <ErrorText>{error}</ErrorText>
          {message ? <Text style={[styles.muted, { color: colors.success, marginBottom: 8 }]}>{message}</Text> : null}

          {showForm ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>New account</Text>
              <Field label="First name" value={form.firstName} onChangeText={setField('firstName')} autoCapitalize="words" />
              <Field label="Last name" value={form.lastName} onChangeText={setField('lastName')} autoCapitalize="words" />
              <Field
                label="Email"
                value={form.email}
                onChangeText={setField('email')}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Field
                label="Temporary password (at least 8 characters)"
                value={form.password}
                onChangeText={setField('password')}
              />
              <Text style={styles.label}>Role</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                {ROLE_OPTIONS.map((option) => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    selected={form.role === option.value}
                    onPress={() => setForm((current) => ({ ...current, role: option.value }))}
                  />
                ))}
              </View>
              <PrivacyConsent
                checked={form.privacyConsent}
                onChange={(value) => setForm((current) => ({ ...current, privacyConsent: value }))}
                label="The person has agreed to the privacy notice"
              />
              <Btn title="Create account" onPress={createAccount} disabled={busy} />
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>All accounts</Text>
        </View>
      }
      renderItem={({ item }) => {
        const isMe = Boolean(user) && item.id === user.id;
        return (
          <View style={styles.card}>
            <Text style={styles.bold}>
              {item.displayName}
              {isMe ? ' (you)' : ''}
            </Text>
            <Text style={styles.muted}>{item.email}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
              {ROLE_OPTIONS.map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  selected={item.role === option.value}
                  onPress={() => !isMe && changeRole(item, option.value)}
                />
              ))}
            </View>
            {isMe ? null : resetId === item.id ? (
              <View style={{ marginTop: 10 }}>
                <Field
                  label="New temporary password (at least 8 characters)"
                  value={resetPassword}
                  onChangeText={setResetPassword}
                  secureTextEntry
                  autoCapitalize="none"
                />
                <Btn title="Save temporary password" onPress={() => resetAccountPassword(item)} />
                <Btn variant="secondary" title="Cancel" onPress={closeReset} />
              </View>
            ) : (
              <Btn
                variant="secondary"
                title="Reset password"
                icon="key-outline"
                onPress={() => openReset(item)}
              />
            )}
          </View>
        );
      }}
    />
  );
}
