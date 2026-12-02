import { useCallback, useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { EmptyState, ErrorText } from '../components';
import { gymShortLabel } from '../format';
import { formatLevel } from '../options';
import { can, isLinkedTo } from '../permissions';
import { styles } from '../styles';

export default function GymnastsScreen({ navigation }) {
  const { user } = useAuth();
  const canAdd = can.manageGymnasts(user);
  const [gymnasts, setGymnasts] = useState([]);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Gymnasts',
      headerRight: canAdd
        ? () => (
            <Pressable onPress={() => navigation.navigate('GymnastForm')}>
              <Text style={styles.headerButton}>+ Add</Text>
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, canAdd]);

  const load = useCallback(async () => {
    try {
      setGymnasts(await api.getGymnasts());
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
      data={gymnasts}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={<ErrorText>{error}</ErrorText>}
      renderItem={({ item }) => {
        const isMine = isLinkedTo(item, user);
        return (
          <Pressable style={styles.card} onPress={() => navigation.navigate('GymnastDetail', { gymnastId: item.id })}>
            <View style={styles.row}>
              <Text style={styles.bold}>{item.name}</Text>
              {isMine ? <Text style={styles.badgeOkText}>Mine</Text> : null}
            </View>
            <Text style={styles.muted}>
              {formatLevel(item.level)} · {item.gender} · {gymShortLabel(item.gym)}
            </Text>
            <Text style={styles.muted}>
              Parents: {(item.parents || []).map((parent) => parent.displayName).join(', ') || 'None'}
            </Text>
          </Pressable>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          icon="people-outline"
          title="No gymnasts yet"
          message={canAdd ? 'Add a gymnast and choose their gym and level.' : 'Gymnasts will appear here once a parent adds them.'}
          actionTitle={canAdd ? 'Add a gymnast' : undefined}
          onAction={canAdd ? () => navigation.navigate('GymnastForm') : undefined}
        />
      }
    />
  );
}
