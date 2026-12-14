import { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { showConfirm } from '../confirm';
import { Btn, ErrorText, Field } from '../components';
import { EVENT_LABELS, formatScore } from '../events';
import { formatMeetDates, gymFullLabel } from '../format';
import { useFollows } from '../follows';
import { formatLevel } from '../options';
import { can, isLinkedTo } from '../permissions';
import { styles } from '../styles';

export default function GymnastDetailScreen({ route, navigation }) {
  const { gymnastId } = route.params;
  const { user } = useAuth();
  const [gymnast, setGymnast] = useState(null);
  const [scores, setScores] = useState([]);
  const [error, setError] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const { followedIds, toggleFollow } = useFollows();
  const following = followedIds.includes(gymnastId);

  const load = useCallback(async () => {
    try {
      const [g, s] = await Promise.all([api.getGymnast(gymnastId), api.getGymnastScores(gymnastId)]);
      setGymnast(g);
      setScores(s);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [gymnastId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const isOwnerOrAdmin =
    Boolean(gymnast) && can.manageGymnasts(user) && (isLinkedTo(gymnast, user) || user?.role === 'ADMIN');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: gymnast ? gymnast.name : 'Gymnast',
      headerRight: isOwnerOrAdmin
        ? () => (
            <Pressable onPress={() => navigation.navigate('GymnastForm', { gymnastId })}>
              <Text style={styles.headerButton}>Edit</Text>
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, gymnast, isOwnerOrAdmin, gymnastId]);

  const confirmDelete = () => {
    showConfirm('Delete gymnast', `Delete ${gymnast.name}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteGymnast(gymnastId);
            navigation.goBack();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  const addParent = async () => {
    setError('');
    if (!parentEmail.trim()) return setError("Enter the other parent's email");
    try {
      setGymnast(await api.addGymnastParent(gymnastId, parentEmail.trim()));
      setParentEmail('');
    } catch (e) {
      setError(e.message);
    }
  };

  const removeParent = (parent) => {
    showConfirm('Remove parent', `Remove ${parent.displayName} from ${gymnast.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            setGymnast(await api.removeGymnastParent(gymnastId, parent.id));
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  // Group the season's scores by meet, in the order the backend returns them (by meet date)
  const byMeet = [];
  for (const score of scores) {
    let group = byMeet.find((m) => m.meet.id === score.meet.id);
    if (!group) {
      group = { meet: score.meet, scores: [] };
      byMeet.push(group);
    }
    group.scores.push(score);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {gymnast ? (
        <View style={styles.card}>
          <Text style={styles.title}>{gymnast.name}</Text>
          <Text style={styles.text}>Level: {formatLevel(gymnast.level)}</Text>
          <Text style={styles.text}>Gender: {gymnast.gender}</Text>
          <Text style={styles.text}>Birth date: {gymnast.birthDate || 'Not set'}</Text>
          <Text style={styles.text}>Age: {gymnast.age ?? 'Not set'}</Text>
          <Text style={styles.text}>Gym: {gymFullLabel(gymnast.gym)}</Text>
          <Text style={styles.text}>
            Parents: {(gymnast.parents || []).map((parent) => parent.displayName).join(', ') || 'None'}
          </Text>
          {isOwnerOrAdmin ? (
            <View style={{ marginTop: 10 }}>
              {(gymnast.parents || []).map((parent) => (
                <View key={parent.id} style={[styles.row, { marginBottom: 6 }]}>
                  <Text style={styles.text}>
                    {parent.displayName}
                    {user && parent.id === user.id ? ' (you)' : ''}
                  </Text>
                  {(gymnast.parents || []).length > 1 ? (
                    <Text style={{ color: '#dc2626' }} onPress={() => removeParent(parent)}>
                      Remove
                    </Text>
                  ) : null}
                </View>
              ))}
              <Field
                label="Add another parent (their email)"
                value={parentEmail}
                onChangeText={setParentEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Btn variant="secondary" title="Add parent" onPress={addParent} />
            </View>
          ) : null}
          {isOwnerOrAdmin ? (
            <Btn variant="danger" title="Delete gymnast" onPress={confirmDelete} />
          ) : null}
        </View>
      ) : null}

      {gymnast ? (
        <Btn
          variant="secondary"
          title={following ? 'Following' : 'Follow'}
          icon={following ? 'star' : 'star-outline'}
          onPress={() => toggleFollow(gymnastId)}
        />
      ) : null}

      <ErrorText>{error}</ErrorText>

      <Text style={styles.sectionTitle}>Season scores</Text>
      {byMeet.length === 0 ? <Text style={styles.muted}>No scores yet.</Text> : null}

      {byMeet.map(({ meet, scores: meetScores }) => (
        <View key={meet.id} style={styles.card}>
          <Text style={styles.bold}>{meet.name}</Text>
          <Text style={styles.muted}>{formatMeetDates(meet)}</Text>
          {meetScores.map((score) => (
            <View key={score.id} style={{ marginTop: 8 }}>
              <View style={styles.row}>
                <Text style={styles.text}>{EVENT_LABELS[score.event] || score.event}</Text>
                <Text style={styles.bold}>{formatScore(score.value)}</Text>
              </View>
              <Text style={styles.muted}>
                Entered by {score.enteredBy ? score.enteredBy.displayName : 'Unknown'}
              </Text>
              {score.enteredOutsideOwnership ? (
                <View style={styles.badgeWarn}>
                  <Text style={styles.badgeWarnText}>Entered by a parent other than this gymnast's parent</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
