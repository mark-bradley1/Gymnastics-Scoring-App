import { useCallback, useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { ErrorText } from '../components';
import { can } from '../permissions';
import { styles } from '../styles';

// Lists gyms. Admins can add a gym with "+ Add" and tap a gym to change it.
// Everyone else sees the list read-only.
export default function GymsScreen({ navigation }) {
  const { user } = useAuth();
  const canManage = can.manageGyms(user);
  const [gyms, setGyms] = useState([]);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Gyms',
      headerRight: canManage
        ? () => (
            <Pressable onPress={() => navigation.navigate('GymForm')} hitSlop={8}>
              <Text style={styles.headerButton}>+ Add</Text>
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, canManage]);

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

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.container}
      data={gyms}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <>
          <ErrorText>{error}</ErrorText>
          {!canManage ? <Text style={styles.muted}>Only admins can add or change gyms.</Text> : null}
        </>
      }
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
          onPress={() => canManage && navigation.navigate('GymForm', { gymId: item.id })}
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
