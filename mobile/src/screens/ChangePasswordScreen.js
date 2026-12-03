import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { api, setCredentials } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, ErrorText, Field } from '../components';
import { saveCredentials } from '../session';
import { styles } from '../styles';

// Lets the signed-in person change their own password. The current password is required.
export default function ChangePasswordScreen({ navigation }) {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const save = async () => {
    setError('');
    if (!currentPassword) return setError('Enter your current password');
    if (newPassword.length < 8) return setError('The new password must be at least 8 characters');
    if (newPassword !== confirmPassword) return setError('The new passwords do not match');
    if (newPassword === currentPassword) return setError('Choose a password that is different from the current one');

    setBusy(true);
    try {
      await api.changeMyPassword(currentPassword, newPassword);
      // The app signs in with the saved password, so save the new one before anything else runs
      const creds = { email: user.email, password: newPassword };
      setCredentials(creds);
      await saveCredentials(creds);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setDone(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <Text style={styles.text}>Your password was changed. Use the new password next time you sign in.</Text>
        <Btn title="Done" onPress={() => navigation.goBack()} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Field
        label="Current password"
        value={currentPassword}
        onChangeText={setCurrentPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <Field
        label="New password (at least 8 characters)"
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <Field
        label="Confirm new password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <ErrorText>{error}</ErrorText>
      <Btn title={busy ? 'Saving...' : 'Change password'} onPress={save} disabled={busy} />
    </ScrollView>
  );
}
