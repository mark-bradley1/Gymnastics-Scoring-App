import { useCallback, useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, ErrorText } from '../components';
import { can } from '../permissions';
import { styles } from '../styles';

// Lists gyms. Tap a gym to see its gymnasts. Parents and admins can add a gym.
export default function GymsScreen({ navigation }) {
  const { user } = useAuth();
  const canCreate = can.createGyms(user);
  const [gyms, setGyms] = useState([]);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: 'Gyms' });
  }, [navigation]);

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

  const intro = canCreate ? 'View gyms and their gymnasts, or add a new gym.' : 'View gyms and their gymnasts.';

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.container}
      data={gyms}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <>
          <ErrorText>{error}</ErrorText>
          <Text style={styles.muted}>{intro}</Text>
          <Text style={[styles.muted, { marginBottom: 10 }]}>
            {gyms.length} {gyms.length === 1 ? 'gym' : 'gyms'}
          </Text>
          {canCreate ? (
            <Btn title="Add gym" icon="add-circle-outline" onPress={() => navigation.navigate('GymForm')} />
          ) : null}
        </>
      }
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
          onPress={() => navigation.navigate('GymDetail', { gymId: item.id })}
        >
          <Text style={styles.bold}>{item.name}</Text>
          {item.abbreviation ? <Text style={styles.muted}>{item.abbreviation}</Text> : null}
        </Pressable>
      )}
      ListEmptyComponent={<Text style={styles.muted}>No gyms yet.</Text>}
    />
  );
}
