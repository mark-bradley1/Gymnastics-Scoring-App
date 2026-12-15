import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { showConfirm } from '../confirm';
import { Btn, ErrorText, Field } from '../components';
import { can, canEditGym } from '../permissions';
import { styles } from '../styles';

// Used for adding a gym (no gymId in params) and editing one (gymId in params).
// Parents and admins can add a gym. A parent can change the gyms they added; admins can change any.
// Only admins delete gyms.
export default function GymFormScreen({ route, navigation }) {
  const gymId = route.params?.gymId;
  const isEdit = gymId != null;
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [abbreviation, setAbbreviation] = useState('');
  const [existing, setExisting] = useState(null); // the gym being edited, once loaded
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Changing a gym depends on who added it, so wait until it has loaded
  const canUse = isEdit ? existing !== null && canEditGym(existing, user) : can.createGyms(user);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Edit gym' : 'New gym' });
  }, [navigation, isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const gym = (await api.getGyms()).find((g) => g.id === gymId);
        if (gym) {
          setExisting(gym);
          setName(gym.name);
          setAbbreviation(gym.abbreviation || '');
        } else {
          setError('This gym could not be found');
        }
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [isEdit, gymId]);

  const save = async () => {
    setError('');
    if (!name.trim()) return setError('Gym name is required');
    const dto = { name: name.trim(), abbreviation: abbreviation.trim() };

    setBusy(true);
    try {
      if (isEdit) {
        await api.updateGym(gymId, dto);
      } else {
        await api.createGym(dto);
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    showConfirm('Delete gym', `Delete ${name}? Gyms with gymnasts cannot be deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteGym(gymId);
            navigation.navigate('Gyms');
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  // Still loading an existing gym: show nothing rather than a "not allowed" message
  if (isEdit && existing === null && !error) {
    return <ScrollView style={styles.screen} contentContainerStyle={styles.container} />;
  }

  if (!canUse) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <Text style={styles.muted}>
          {isEdit
            ? 'Only the parent who added this gym, or an admin, can change it.'
            : 'Only parents and admins can add gyms.'}
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Field label="Gym name" value={name} onChangeText={setName} autoCapitalize="words" />
      <Field
        label="Abbreviation (optional)"
        value={abbreviation}
        onChangeText={setAbbreviation}
        placeholder="e.g. SLGC"
        maxLength={20}
        autoCapitalize="characters"
      />
      <ErrorText>{error}</ErrorText>
      <Btn title={isEdit ? 'Save changes' : 'Add gym'} onPress={save} disabled={busy} />
      {isEdit && can.manageGyms(user) ? <Btn variant="danger" title="Delete gym" onPress={confirmDelete} /> : null}
    </ScrollView>
  );
}
