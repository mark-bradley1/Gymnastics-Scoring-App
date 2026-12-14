import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { showConfirm } from '../confirm';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Btn, Chip, ErrorText, Field } from '../components';
import { EVENT_LABELS, eventsForGender, formatScore } from '../events';
import { FollowButton, FollowedDivider, FollowedHeading, splitFollowed, useFollows } from '../follows';
import { gymShortLabel } from '../format';
import { formatLevel } from '../options';
import { colors, styles } from '../styles';

export default function EnterScoreScreen({ route, navigation }) {
  const { meetId, meetName } = route.params;
  const [entries, setEntries] = useState([]);
  const [gymnastId, setGymnastId] = useState(null);
  const [scores, setScores] = useState([]); // selected gymnast's scores in this meet
  const [event, setEvent] = useState(null);
  const [value, setValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { followedIds, toggleFollow } = useFollows();

  useLayoutEffect(() => {
    navigation.setOptions({ title: `Scores · ${meetName}` });
  }, [navigation, meetName]);

  const loadEntries = useCallback(async () => {
    try {
      setEntries(await api.getMeetEntries(meetId));
    } catch (e) {
      setError(e.message);
    }
  }, [meetId]);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  const selected = entries.find((entry) => entry.gymnast.id === gymnastId)?.gymnast || null;

  const clearForm = () => {
    setEvent(null);
    setValue('');
    setEditingId(null);
  };

  const loadScores = useCallback(
    async (id) => {
      if (!id) {
        setScores([]);
        return;
      }
      try {
        const all = await api.getGymnastScores(id);
        setScores(all.filter((score) => score.meet.id === meetId));
      } catch (e) {
        setError(e.message);
      }
    },
    [meetId]
  );

  // Switching gymnast clears the form and loads that gymnast's scores
  useEffect(() => {
    clearForm();
    setMessage('');
    setError('');
    loadScores(gymnastId);
  }, [gymnastId, loadScores]);

  // Choosing an event that already has a score fills in the value so it can be updated
  const chooseEvent = (ev) => {
    setMessage('');
    setError('');
    setEvent(ev);
    const existing = scores.find((score) => score.event === ev);
    if (existing) {
      setEditingId(existing.id);
      setValue(String(existing.value));
    } else {
      setEditingId(null);
      setValue('');
    }
  };

  const editScore = (score) => chooseEvent(score.event);

  const save = async () => {
    setError('');
    setMessage('');
    if (!selected) return setError('Choose a gymnast');
    if (!event) return setError('Choose an event');

    const number = Number(value);
    if (value.trim() === '' || Number.isNaN(number) || number < 0 || number > 10) {
      return setError('Score must be a number from 0 to 10');
    }

    const dto = { value: number, event, gymnastId: selected.id, meetId };
    try {
      if (editingId) {
        await api.updateScore(editingId, dto);
      } else {
        await api.createScore(dto);
      }
      setMessage(`Saved ${EVENT_LABELS[event]} for ${selected.name}`);
      clearForm();
      loadScores(selected.id);
    } catch (e) {
      setError(e.message);
    }
  };

  const confirmDelete = (score) => {
    showConfirm('Delete score', `Delete the ${EVENT_LABELS[score.event]} score?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteScore(score.id);
            clearForm();
            loadScores(selected.id);
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  const scoredEvents = new Set(scores.map((score) => score.event));
  const eventOptions = selected ? eventsForGender(selected.gender) : [];

  // One row per gymnast in the meet: name, level, and gym. Followed gymnasts are listed first.
  const { followed, others } = splitFollowed(entries, followedIds, (entry) => entry.gymnast);
  const renderEntry = (entry) => {
    const gymnast = entry.gymnast;
    const chosen = gymnastId === gymnast.id;
    return (
      <Pressable
        key={entry.id}
        onPress={() => setGymnastId(gymnast.id)}
        style={[styles.card, chosen ? { borderWidth: 2, borderColor: colors.primary } : null]}
      >
        <View style={styles.row}>
          <Text style={styles.bold}>{gymnast.name}</Text>
          <FollowButton following={followedIds.includes(gymnast.id)} onPress={() => toggleFollow(gymnast.id)} />
        </View>
        <Text style={styles.muted}>
          {formatLevel(gymnast.level)} · {gymShortLabel(gymnast.gym)}
        </Text>
      </Pressable>
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {entries.length === 0 ? (
        <Text style={styles.muted}>Add gymnasts to this meet first.</Text>
      ) : null}

      <Text style={styles.sectionTitle}>Gymnast</Text>
      <FollowedHeading show={followed.length > 0} />
      {followed.map(renderEntry)}
      <FollowedDivider show={followed.length > 0 && others.length > 0} />
      {others.map(renderEntry)}

      {selected ? (
        <View>
          <Text style={styles.sectionTitle}>Event</Text>
          <View style={styles.chipRow}>
            {eventOptions.map((ev) => (
              <Chip
                key={ev}
                label={`${EVENT_LABELS[ev]}${scoredEvents.has(ev) ? ' ✓' : ''}`}
                selected={event === ev}
                onPress={() => chooseEvent(ev)}
              />
            ))}
          </View>

          <Field
            label={editingId ? 'Score (editing existing score)' : 'Score (0 to 10)'}
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            placeholder="e.g. 9.250"
          />
          <ErrorText>{error}</ErrorText>
          {message ? <Text style={styles.badgeOkText}>{message}</Text> : null}
          <Btn title={editingId ? 'Update score' : 'Save score'} onPress={save} />

          <Text style={styles.sectionTitle}>Scores for {selected.name}</Text>
          {scores.length === 0 ? <Text style={styles.muted}>No scores yet for this meet.</Text> : null}
          {scores.map((score) => (
            <View key={score.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.bold}>{EVENT_LABELS[score.event]}</Text>
                <Text style={styles.bold}>{formatScore(score.value)}</Text>
              </View>
              <Text style={styles.muted}>
                Entered by {score.enteredBy ? score.enteredBy.displayName : 'Unknown'}
              </Text>
              <View style={[styles.row, { marginTop: 6 }]}>
                <Text style={{ color: '#4f46e5' }} onPress={() => editScore(score)}>Edit</Text>
                <Text style={{ color: '#dc2626' }} onPress={() => confirmDelete(score)}>Delete</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}
