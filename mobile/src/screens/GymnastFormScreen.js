import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, ErrorText, Field, Select } from '../components';
import { ageFromIsoDate, gymFullLabel, normalizeIsoDateInput, todayIso } from '../format';
import { GENDER_OPTIONS, LEVEL_OPTIONS } from '../options';
import { can, isLinkedTo } from '../permissions';
import { styles } from '../styles';

// Used for adding a gymnast (no gymnastId in params) and editing one (gymnastId in params).
// Only a parent linked to the gymnast, or an admin, can edit an existing gymnast.
export default function GymnastFormScreen({ route, navigation }) {
  const gymnastId = route.params?.gymnastId;
  const isEdit = gymnastId != null;
  const { user } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [level, setLevel] = useState(null);
  const [gender, setGender] = useState(null);
  const [gymId, setGymId] = useState(null);
  const [gyms, setGyms] = useState([]);
  const [parents, setParents] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Parents and admins can add gymnasts; changing one needs to be its parent or an admin
  const canEdit =
    can.manageGymnasts(user) && (!isEdit || isLinkedTo({ parents }, user) || user?.role === 'ADMIN');

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Edit gymnast' : 'New gymnast' });
  }, [navigation, isEdit]);

  useEffect(() => {
    (async () => {
      try {
        const gymList = await api.getGyms();
        setGyms(gymList);

        if (isEdit) {
          const g = await api.getGymnast(gymnastId);
          setFirstName(g.firstName);
          setLastName(g.lastName);
          setBirthDate(g.birthDate || '');
          setLevel(g.level);
          setGender(g.gender);
          setGymId(g.gym ? g.gym.id : null);
          setParents(g.parents || []);
        }
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [isEdit, gymnastId]);

  const save = async () => {
    setError('');
    if (!firstName.trim() || !lastName.trim()) return setError('Enter the gymnast\'s first and last name');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return setError('Birth date must look like 2016-03-14');
    const age = ageFromIsoDate(birthDate);
    if (age === null || age < 0 || birthDate > todayIso()) {
      return setError('Enter a real birth date that is in the past');
    }
    if (!level) return setError('Choose a level');
    if (!gender) return setError('Choose a gender');
    if (!gymId) return setError('Choose a gym (add gyms under the Gyms screen)');

    setBusy(true);
    try {
      const dto = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        level,
        gender,
        gymId,
      };
      if (isEdit) {
        await api.updateGymnast(gymnastId, dto);
      } else {
        await api.createGymnast(dto);
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const gymOptions = gyms.map((g) => ({ value: g.id, label: gymFullLabel(g) }));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {!canEdit ? (
        <Text style={styles.muted}>
          {can.manageGymnasts(user)
            ? "Only this gymnast's parent or an admin can make changes."
            : 'Only parents and admins can add or change gymnasts.'}
        </Text>
      ) : null}

      <Field label="First name" value={firstName} onChangeText={setFirstName} autoCapitalize="words" editable={canEdit} />
      <Field label="Last name" value={lastName} onChangeText={setLastName} autoCapitalize="words" editable={canEdit} />
      <Field
        label="Birth date"
        value={birthDate}
        onChangeText={setBirthDate}
        onBlur={() => setBirthDate(normalizeIsoDateInput(birthDate))}
        placeholder="2016-03-14 or 20160314"
        keyboardType="number-pad"
        editable={canEdit}
      />
      {ageFromIsoDate(birthDate) !== null ? (
        <Text style={styles.muted}>Age today: {ageFromIsoDate(birthDate)}</Text>
      ) : null}
      <Select
        label="Level"
        value={level}
        options={LEVEL_OPTIONS}
        onChange={setLevel}
        placeholder="Choose a level"
        disabled={!canEdit}
      />
      <Select
        label="Gender"
        value={gender}
        options={GENDER_OPTIONS}
        onChange={setGender}
        placeholder="Choose a gender"
        disabled={!canEdit}
      />
      <Select
        label="Gym"
        value={gymId}
        options={gymOptions}
        onChange={setGymId}
        placeholder={gyms.length ? 'Choose a gym' : 'No gyms yet. Ask an admin to add one.'}
        disabled={!canEdit}
      />

      <ErrorText>{error}</ErrorText>
      {canEdit ? (
        <Btn title={isEdit ? 'Save changes' : 'Create gymnast'} onPress={save} disabled={busy} />
      ) : null}
    </ScrollView>
  );
}
