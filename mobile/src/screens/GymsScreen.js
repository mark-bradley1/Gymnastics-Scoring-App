import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { showConfirm } from '../confirm';
import { Btn, ErrorText, Field } from '../components';
import { can } from '../permissions';
import { colors, styles } from '../styles';

// Lists gyms. Admins can tap a gym to edit it or use the form to add one.
// Everyone else sees the list read-only.
export default function GymsScreen() {
  const { user } = useAuth();
  const canManage = can.manageGyms(user);
  const [gyms, setGyms] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [abbreviation, setAbbreviation] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setGyms(await api.getGyms());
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

  const clearForm = () => {
    setEditingId(null);
    setName('');
    setAbbreviation('');
  };

  const startEdit = (gym) => {
    if (!canManage) return;
    setError('');
    setEditingId(gym.id);
    setName(gym.name);
    setAbbreviation(gym.abbreviation || '');
  };

  const save = async () => {
    setError('');
    if (!name.trim()) return setError('Gym name is required');
    const dto = { name: name.trim(), abbreviation: abbreviation.trim() };
    try {
      if (editingId) {
        await api.updateGym(editingId, dto);
      } else {
        await api.createGym(dto);
      }
      clearForm();
      load();
    } catch (e) {
      setError(e.message);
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
            await api.deleteGym(editingId);
            clearForm();
            load();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  const formHeader = canManage ? (
    <View>
      <Text style={styles.sectionTitle}>{editingId ? 'Edit gym' : 'Add a gym'}</Text>
      <Field label="Gym name" value={name} onChangeText={setName} />
      <Field
        label="Abbreviation (optional)"
        value={abbreviation}
        onChangeText={setAbbreviation}
        placeholder="e.g. SLGC"
        maxLength={20}
        autoCapitalize="characters"
      />
      <ErrorText>{error}</ErrorText>
      <Btn title={editingId ? 'Save changes' : 'Add gym'} onPress={save} />
      {editingId ? (
        <>
          <Btn variant="danger" title="Delete gym" onPress={confirmDelete} />
          <Btn variant="secondary" title="Cancel" onPress={clearForm} />
        </>
      ) : null}
      <Text style={styles.sectionTitle}>Gyms (tap to edit)</Text>
    </View>
  ) : (
    <View>
      <ErrorText>{error}</ErrorText>
      <Text style={styles.muted}>Only admins can add or change gyms.</Text>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.container}
      data={gyms}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={formHeader}
      renderItem={({ item }) => (
        <Pressable
          style={[styles.card, editingId === item.id && { borderColor: colors.primary, borderWidth: 2 }]}
          onPress={() => startEdit(item)}
          disabled={!canManage}
        >
          <Text style={styles.bold}>{item.name}</Text>
          {item.abbreviation ? <Text style={styles.muted}>{item.abbreviation}</Text> : null}
        </Pressable>
      )}
      ListEmptyComponent={<Text style={styles.muted}>No gyms yet.</Text>}
    />
  );
}
