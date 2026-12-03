import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { api } from '../api';
import { showConfirm } from '../confirm';
import { useAuth } from '../AuthContext';
import { Btn, ErrorText, Field } from '../components';
import { normalizeIsoDateInput } from '../format';
import { can } from '../permissions';
import { styles } from '../styles';

// Used for both adding a meet (no meetId in params) and editing one (meetId in params).
// Only admins can create, change, or delete meets.
export default function MeetFormScreen({ route, navigation }) {
  const meetId = route.params?.meetId;
  const isEdit = meetId != null;
  const { user } = useAuth();
  const canManage = can.manageMeets(user);

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Edit meet' : 'New meet' });
  }, [navigation, isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const meet = await api.getMeet(meetId);
        setName(meet.name);
        setDate(meet.date);
        setEndDate(meet.endDate || '');
        setLocation(meet.location || '');
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [isEdit, meetId]);

  const save = async () => {
    setError('');
    if (!name.trim()) return setError('Meet name is required');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError('Date must look like 2026-12-31');
    if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return setError('End date must look like 2026-12-31');
    if (endDate && endDate < date) return setError('The end date can\'t be before the start date');

    setBusy(true);
    try {
      const dto = { name: name.trim(), date, endDate: endDate || null, location: location.trim() };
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

  if (!canManage) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <Text style={styles.muted}>Only admins can create or change meets.</Text>
        {meetId ? <Text style={styles.muted}>{name}</Text> : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Field label="Meet name" value={name} onChangeText={setName} />
      <Field
        label="Start date"
        value={date}
        onChangeText={setDate}
        onBlur={() => setDate(normalizeIsoDateInput(date))}
        placeholder="2026-12-31 or 20261231"
        keyboardType="number-pad"
      />
      <Field
        label="End date (optional, for multi-day meets)"
        value={endDate}
        onChangeText={setEndDate}
        onBlur={() => setEndDate(normalizeIsoDateInput(endDate))}
        placeholder="Leave empty for a single day"
        keyboardType="number-pad"
      />
      <Field
        label="Location (optional)"
        value={location}
        onChangeText={setLocation}
        placeholder="Venue name or address"
        autoCapitalize="words"
      />
      <ErrorText>{error}</ErrorText>
      <Btn title={isEdit ? 'Save changes' : 'Create meet'} onPress={save} disabled={busy} />
      {isEdit ? <Btn variant="danger" title="Delete meet" onPress={confirmDelete} /> : null}
    </ScrollView>
  );
}
