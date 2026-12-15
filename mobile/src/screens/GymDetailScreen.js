import { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, ErrorText } from '../components';
import { FollowButton, FollowedDivider, FollowedHeading, splitFollowed, useFollows } from '../follows';
import { formatLevel } from '../options';
import { can } from '../permissions';
import { styles } from '../styles';

// One gym and the gymnasts in it. Admins can edit the gym from here.
export default function GymDetailScreen({ route, navigation }) {
  const gymId = route.params.gymId;
  const { user } = useAuth();
  const canManage = can.manageGyms(user);
  const [gym, setGym] = useState(null);
  const [gymnasts, setGymnasts] = useState([]);
  const [error, setError] = useState('');
  const { followedIds, toggleFollow } = useFollows();

  useLayoutEffect(() => {
    navigation.setOptions({ title: gym ? gym.name : 'Gym' });
  }, [navigation, gym]);

  const load = useCallback(async () => {
    try {
      const [gyms, all] = await Promise.all([api.getGyms(), api.getGymnasts()]);
      setGym(gyms.find((g) => g.id === gymId) || null);
      setGymnasts(all.filter((g) => g.gym && g.gym.id === gymId).sort((a, b) => a.name.localeCompare(b.name)));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [gymId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const renderGymnast = (item) => (
    <Pressable
      key={item.id}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
      onPress={() => navigation.navigate('GymnastDetail', { gymnastId: item.id })}
    >
      <View style={styles.row}>
        <Text style={[styles.bold, { flex: 1 }]}>{item.name}</Text>
        <FollowButton following={followedIds.includes(item.id)} onPress={() => toggleFollow(item.id)} />
      </View>
      <Text style={styles.muted}>
        {formatLevel(item.level)} · {item.gender}
      </Text>
    </Pressable>
  );

  // Followed gymnasts first, the same as the other lists
  const { followed, others } = splitFollowed(gymnasts, followedIds);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ErrorText>{error}</ErrorText>

      {gym ? (
        <>
          <View style={styles.card}>
            <Text style={styles.bold}>{gym.name}</Text>
            {gym.abbreviation ? <Text style={styles.muted}>{gym.abbreviation}</Text> : null}
          </View>

          {canManage ? (
            <Btn variant="secondary" title="Edit gym" icon="create-outline" onPress={() => navigation.navigate('GymForm', { gymId })} />
          ) : null}

          <Text style={styles.sectionTitle}>Gymnasts in this gym</Text>
          {gymnasts.length === 0 ? <Text style={styles.muted}>No gymnasts are in this gym yet.</Text> : null}
          <FollowedHeading show={followed.length > 0} />
          {followed.map(renderGymnast)}
          <FollowedDivider show={followed.length > 0 && others.length > 0} />
          {others.map(renderGymnast)}
        </>
      ) : null}
    </ScrollView>
  );
}
