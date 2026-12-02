import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { ErrorText } from '../components';
import { EVENT_LABELS, formatScore } from '../events';
import { formatLevel } from '../options';
import { colors, styles } from '../styles';

// Rankings are shown per group. Gymnasts are only ranked against others in their group.
export default function ResultsScreen({ route }) {
  const { meetId, meetName } = route.params;
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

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
                  {g.allAroundRank != null ? `${g.allAroundRank}. ` : '- '}
                  {g.gymnastName}
                </Text>
                <Text style={styles.bold}>{g.eventsScored ? formatScore(g.total) : 'No scores'}</Text>
              </View>

              {g.eventsScored ? (
                <View>
                  <Text style={styles.muted}>
                    Average {formatScore(g.average)} over {g.eventsScored} event{g.eventsScored === 1 ? '' : 's'}
                  </Text>
                  {Object.entries(g.eventScores).map(([ev, val]) => (
                    <View key={ev} style={styles.row}>
                      <Text style={styles.text}>{EVENT_LABELS[ev] || ev}</Text>
                      <Text style={styles.text}>
                        {formatScore(val)} (#{g.eventRanks[ev]})
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
