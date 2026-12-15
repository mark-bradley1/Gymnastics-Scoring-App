import { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { HeaderRight } from '../HomeButton';
import { EmptyState, ErrorText, PageIntro } from '../components';
import { gymFullLabel } from '../format';
import { FollowButton, FollowedDivider, FollowedHeading, splitFollowed, useFollows } from '../follows';
import { formatLevel } from '../options';
import { can, isLinkedTo } from '../permissions';
import { colors, styles } from '../styles';

export default function GymnastsScreen({ navigation }) {
  const { user } = useAuth();
  const canAdd = can.manageGymnasts(user);
  const [gymnasts, setGymnasts] = useState([]);
  const [error, setError] = useState('');
  const { followedIds, toggleFollow } = useFollows();

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Gymnasts',
      headerRight: () => (
        <HeaderRight>
          {canAdd ? (
            <Pressable onPress={() => navigation.navigate('GymnastForm')}>
              <Text style={styles.headerButton}>+ Add</Text>
            </Pressable>
          ) : null}
        </HeaderRight>
      ),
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

  const renderGymnast = (item) => {
    const isMine = isLinkedTo(item, user);
    return (
      <Pressable
        key={item.id}
        style={styles.card}
        onPress={() => navigation.navigate('GymnastDetail', { gymnastId: item.id })}
      >
        <View style={styles.row}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.bold}>{item.name}</Text>
            {isMine ? <Text style={[styles.badgeOkText, { marginLeft: 8 }]}>Mine</Text> : null}
          </View>
          <FollowButton following={followedIds.includes(item.id)} onPress={() => toggleFollow(item.id)} />
        </View>
        <Text style={styles.muted}>
          {formatLevel(item.level)} · {item.gender}
        </Text>
        <Text style={styles.muted}>{item.gym ? gymFullLabel(item.gym) : 'No gym'}</Text>
        <Text style={styles.muted}>
          Parents: {(item.parents || []).map((parent) => parent.displayName).join(', ') || 'None'}
        </Text>
      </Pressable>
    );
  };

  const { followed, others } = splitFollowed(gymnasts, followedIds);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ErrorText>{error}</ErrorText>
      <PageIntro
        icon="people-outline"
        tint={colors.primary}
        background={colors.primarySoft}
        message={
          canAdd
            ? "Everyone on the roster, in one place. Star the gymnasts you're cheering for and they'll stay at the top. Add a new gymnast anytime."
            : "Everyone on the roster, in one place. Star the gymnasts you're cheering for and they'll stay at the top."
        }
        stats={[`${gymnasts.length} ${gymnasts.length === 1 ? 'gymnast' : 'gymnasts'}`]}
      />

      {gymnasts.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No gymnasts yet"
          message={canAdd ? 'Add a gymnast and choose their gym and level.' : 'Gymnasts will appear here once a parent adds them.'}
          actionTitle={canAdd ? 'Add a gymnast' : undefined}
          onAction={canAdd ? () => navigation.navigate('GymnastForm') : undefined}
        />
      ) : null}

      <FollowedHeading show={followed.length > 0} />
      {followed.map(renderGymnast)}
      <FollowedDivider show={followed.length > 0 && others.length > 0} />
      {others.map(renderGymnast)}
    </ScrollView>
  );
}
