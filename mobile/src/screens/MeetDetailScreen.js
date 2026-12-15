import { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { showConfirm } from '../confirm';
import { openInMaps, showAppleMaps } from '../maps';
import { useAuth } from '../AuthContext';
import { HeaderRight } from '../HomeButton';
import { can, canEditMeet } from '../permissions';
import { Btn, ErrorText } from '../components';
import { formatMeetDates } from '../format';
import { FollowedDivider, FollowedHeading, splitFollowed, useFollows } from '../follows';
import { formatLevel } from '../options';
import { styles } from '../styles';

export default function MeetDetailScreen({ route, navigation }) {
  const { meetId } = route.params;
  const { user } = useAuth();
  const canManageEntries = can.manageMeetEntries(user);
  const [meet, setMeet] = useState(null);
  const [entries, setEntries] = useState([]);
  const [gymnasts, setGymnasts] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState('');
  // Parents can change the meets they created; admins can change any
  const canManageMeet = meet ? canEditMeet(meet, user) : false;
  const { followedIds } = useFollows();

  const meetName = meet ? meet.name : route.params.meetName || 'Meet';

  useLayoutEffect(() => {
    navigation.setOptions({
      title: meetName,
      headerRight: () => (
        <HeaderRight>
          {canManageMeet ? (
            <Pressable onPress={() => navigation.navigate('MeetForm', { meetId })}>
              <Text style={styles.headerButton}>Edit</Text>
            </Pressable>
          ) : null}
        </HeaderRight>
      ),
    });
  }, [navigation, meetName, meetId, canManageMeet]);

  const load = useCallback(async () => {
    try {
      const [m, e, g] = await Promise.all([
        api.getMeet(meetId),
        api.getMeetEntries(meetId),
        api.getGymnasts(),
      ]);
      setMeet(m);
      setEntries(e);
      setGymnasts(g);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [meetId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const enteredIds = new Set(entries.map((entry) => entry.gymnast.id));
  const available = gymnasts.filter((g) => !enteredIds.has(g.id));

  // Followed gymnasts are listed first in both lists
  const entrySplit = splitFollowed(entries, followedIds, (entry) => entry.gymnast);
  const availableSplit = splitFollowed(available, followedIds);
  const renderEntry = (entry) => (
    <View key={entry.id} style={styles.card}>
      <Text style={styles.bold}>{entry.gymnast.name}</Text>
      <Text style={styles.muted}>
        Group: {formatLevel(entry.gymnast.level)} · {entry.gymnast.gender}
      </Text>
      {canManageEntries ? (
        <Text style={{ color: '#dc2626', marginTop: 6 }} onPress={() => removeEntry(entry)}>
          Remove from meet
        </Text>
      ) : null}
    </View>
  );
  const renderAvailable = (g) => (
    <Btn
      key={g.id}
      variant="secondary"
      title={`${g.name} (${formatLevel(g.level)})`}
      onPress={() => addGymnast(g.id)}
    />
  );

  const addGymnast = async (gymnastId) => {
    try {
      await api.createMeetEntry(gymnastId, meetId);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const removeEntry = (entry) => {
    showConfirm('Remove from meet', `Remove ${entry.gymnast.name} from this meet? Existing scores are kept.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteMeetEntry(entry.id);
            load();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {meet ? <Text style={styles.muted}>{formatMeetDates(meet)}</Text> : null}
      {meet?.location ? (
        <View style={styles.card}>
          <Text style={styles.bold}>{meet.location}</Text>
          <View style={{ height: 10 }} />
          <Btn variant="secondary" title="Open in Google Maps" icon="map-outline" onPress={() => openInMaps('google', meet.location)} />
          {showAppleMaps ? (
            <Btn variant="secondary" title="Open in Apple Maps" icon="navigate-outline" onPress={() => openInMaps('apple', meet.location)} />
          ) : null}
        </View>
      ) : null}
      <Btn title="Enter scores" onPress={() => navigation.navigate('EnterScore', { meetId, meetName })} />
      <Btn variant="secondary" title="View results" onPress={() => navigation.navigate('Results', { meetId, meetName })} />

      <ErrorText>{error}</ErrorText>

      <View style={styles.row}>
        <Text style={styles.sectionTitle}>Gymnasts in this meet</Text>
        {canManageEntries ? (
          <Text style={styles.headerButton} onPress={() => setShowAdd(!showAdd)}>
            {showAdd ? 'Done' : 'Add'}
          </Text>
        ) : null}
      </View>

      {showAdd ? (
        <View>
          <Text style={styles.muted}>Tap a gymnast to add them to this meet</Text>
          {available.length === 0 ? <Text style={styles.muted}>Everyone is already entered.</Text> : null}
          <FollowedHeading show={availableSplit.followed.length > 0} />
          {availableSplit.followed.map(renderAvailable)}
          <FollowedDivider show={availableSplit.followed.length > 0 && availableSplit.others.length > 0} />
          {availableSplit.others.map(renderAvailable)}
        </View>
      ) : null}

      {entries.length === 0 ? <Text style={styles.muted}>No gymnasts entered yet.</Text> : null}
      <FollowedHeading show={entrySplit.followed.length > 0} />
      {entrySplit.followed.map(renderEntry)}
      <FollowedDivider show={entrySplit.followed.length > 0 && entrySplit.others.length > 0} />
      {entrySplit.others.map(renderEntry)}
    </ScrollView>
  );
}
