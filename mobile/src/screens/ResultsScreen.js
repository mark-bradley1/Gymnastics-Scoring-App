import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, ErrorText, Field } from '../components';
import { EVENT_LABELS, eventsForGender, formatScore } from '../events';
import { ordinal } from '../format';
import { formatLevel } from '../options';
import { can } from '../permissions';
import { colors, styles } from '../styles';

const ALL_AROUND = 'ALL_AROUND';

// Place fields for one gymnast. Typing a number sets that place. A blank field goes back to the
// place calculated from scores.
function PlaceEditor({ meetId, gymnast, onChanged, onClose }) {
  const events = eventsForGender(gymnast.gender);

  // What each field shows when the editor opens: the place typed in before, or blank
  const saved = {
    [ALL_AROUND]: gymnast.enteredAllAroundPlace != null ? String(gymnast.enteredAllAroundPlace) : '',
  };
  for (const event of events) {
    const place = gymnast.enteredEventPlaces?.[event];
    saved[event] = place != null ? String(place) : '';
  }

  const [drafts, setDrafts] = useState(saved);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const setDraft = (key, text) => setDrafts((current) => ({ ...current, [key]: text.replace(/\D/g, '') }));

  const save = async () => {
    setError('');
    const changes = Object.keys(saved)
      .filter((key) => drafts[key] !== saved[key])
      .map((key) => ({ key, place: drafts[key] === '' ? null : Number(drafts[key]) }));

    if (changes.some((change) => change.place !== null && change.place < 1)) {
      return setError('Places start at 1');
    }
    if (changes.length === 0) return onClose();

    setSaving(true);
    try {
      for (const { key, place } of changes) {
        await api.setMeetPlace(meetId, {
          gymnastId: gymnast.gymnastId,
          event: key === ALL_AROUND ? null : key,
          place,
        });
      }
      onChanged();
      onClose();
    } catch (e) {
      // Some places may have saved before the error, so refresh the list and keep the editor open
      onChanged();
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ marginTop: 8 }}>
      <Text style={styles.muted}>Type a place to set it. Clear a field to use the calculated place.</Text>
      <Field
        label="All-around place"
        value={drafts[ALL_AROUND]}
        onChangeText={(text) => setDraft(ALL_AROUND, text)}
        keyboardType="number-pad"
        placeholder="Not set"
      />
      {events.map((event) => (
        <Field
          key={event}
          label={EVENT_LABELS[event] || event}
          value={drafts[event]}
          onChangeText={(text) => setDraft(event, text)}
          keyboardType="number-pad"
          placeholder="Not set"
        />
      ))}
      <ErrorText>{error}</ErrorText>
      <Btn title={saving ? 'Saving...' : 'Save places'} onPress={save} disabled={saving} />
      <Btn variant="secondary" title="Cancel" onPress={onClose} />
    </View>
  );
}

// Rankings are shown per group. Gymnasts are only ranked against others in their group.
// A place typed in by hand is shown instead of the place calculated from scores.
export default function ResultsScreen({ route }) {
  const { meetId, meetName } = route.params;
  const { user } = useAuth();
  const canEnter = can.enterScores(user);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    try {
      setResults(await api.getMeetResults(meetId));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [meetId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>{results?.meetName || meetName}</Text>
      <ErrorText>{error}</ErrorText>

      {results && results.groups.length === 0 ? (
        <Text style={styles.muted}>No gymnasts entered yet.</Text>
      ) : null}

      {results?.groups.map((group) => (
        <View key={group.group} style={styles.card}>
          <Text style={styles.sectionTitle}>{formatLevel(group.group)}</Text>

          {group.gymnasts.map((g, index) => (
            <View
              key={g.gymnastId}
              style={{ paddingVertical: 8, borderTopWidth: index === 0 ? 0 : 1, borderColor: colors.border }}
            >
              <View style={styles.row}>
                <Text style={styles.bold}>
                  {g.allAroundRank != null ? `${ordinal(g.allAroundRank)} ` : '- '}
                  {g.gymnastName}
                  {g.enteredAllAroundPlace != null ? ' (entered)' : ''}
                </Text>
                <Text style={styles.bold}>{g.eventsScored ? formatScore(g.total) : 'No scores'}</Text>
              </View>

              {g.eventsScored ? (
                <Text style={styles.muted}>
                  Average {formatScore(g.average)} over {g.eventsScored} event{g.eventsScored === 1 ? '' : 's'}
                </Text>
              ) : null}

              {eventsForGender(g.gender).map((event) => {
                const score = g.eventScores[event];
                const place = g.eventRanks[event];
                const entered = g.enteredEventPlaces[event] != null;
                return (
                  <View key={event} style={styles.row}>
                    <Text style={styles.text}>{EVENT_LABELS[event] || event}</Text>
                    <Text style={styles.text}>
                      {score != null ? formatScore(score) : '-'}
                      {place != null ? `  (${ordinal(place)}${entered ? ', entered' : ''})` : ''}
                    </Text>
                  </View>
                );
              })}

              {canEnter ? (
                editingId === g.gymnastId ? (
                  <PlaceEditor
                    meetId={meetId}
                    gymnast={g}
                    onChanged={load}
                    onClose={() => setEditingId(null)}
                  />
                ) : (
                  <Pressable onPress={() => setEditingId(g.gymnastId)}>
                    <Text style={[styles.bold, { color: colors.primary, marginTop: 6 }]}>Enter places</Text>
                  </Pressable>
                )
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
