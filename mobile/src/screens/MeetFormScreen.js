import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { api } from '../api';
import { showConfirm } from '../confirm';
import { useAuth } from '../AuthContext';
import DateField from '../DateField';
import { Btn, ErrorText, Field } from '../components';
import { can, canEditMeet } from '../permissions';
import { styles } from '../styles';

// Used for both adding a meet (no meetId in params) and editing one (meetId in params).
// Parents and admins can create a meet. A parent can change the meets they created; admins can change any.
// Only admins delete meets.
export default function MeetFormScreen({ route, navigation }) {
  const meetId = route.params?.meetId;
  const isEdit = meetId != null;
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [existing, setExisting] = useState(null); // the meet being edited, once loaded
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Changing a meet depends on who created it, so wait until it has loaded
  const canUse = isEdit ? existing !== null && canEditMeet(existing, user) : can.createMeets(user);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Edit meet' : 'New meet' });
  }, [navigation, isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const meet = await api.getMeet(meetId);
        setExisting(meet);
        setName(meet.name);
        setDate(meet.date);
        setLocation(meet.location || '');
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [isEdit, meetId]);

  const save = async () => {
    setError('');
    if (!name.trim()) return setError('Meet name is required');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError('Choose the meet date');

    setBusy(true);
    try {
      const dto = { name: name.trim(), date, location: location.trim() };
      if (isEdit) {
        await api.updateMeet(meetId, dto);
      } else {
        await api.createMeet(dto);
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    showConfirm(
      'Delete meet',
      `Delete ${name}? Its gymnast entries and scores will be deleted too. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteMeet(meetId);
              navigation.navigate('Meets');
            } catch (e) {
              setError(e.message);
            }
          },
        },
      ]
    );
  };

  // Still loading an existing meet: show nothing rather than a "not allowed" message
  if (isEdit && existing === null && !error) {
    return <ScrollView style={styles.screen} contentContainerStyle={styles.container} />;
  }

  if (!canUse) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <Text style={styles.muted}>
          {isEdit
            ? 'Only the parent who created this meet, or an admin, can change it.'
            : 'Only parents and admins can create meets.'}
        </Text>
        {meetId ? <Text style={styles.muted}>{name}</Text> : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Field label="Meet name" value={name} onChangeText={setName} />
      <DateField label="Date" value={date} onChange={setDate} />
      <Field
        label="Location (optional)"
        value={location}
        onChangeText={setLocation}
        placeholder="Venue name or address"
        autoCapitalize="words"
      />
      <ErrorText>{error}</ErrorText>
      <Btn title={isEdit ? 'Save changes' : 'Create meet'} onPress={save} disabled={busy} />
      {isEdit && can.manageMeets(user) ? <Btn variant="danger" title="Delete meet" onPress={confirmDelete} /> : null}
    </ScrollView>
  );
}
