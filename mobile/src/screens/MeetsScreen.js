import { useCallback, useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, EmptyState, ErrorText, PageIntro } from '../components';
import { formatMeetDates, isUpcoming, meetLastDay } from '../format';
import { can } from '../permissions';
import { colors, styles } from '../styles';

export default function MeetsScreen({ navigation }) {
  const { user } = useAuth();
  const canCreate = can.createMeets(user);
  const [meets, setMeets] = useState([]);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: 'Meets' });
  }, [navigation]);

  const load = useCallback(async () => {
    try {
      setMeets(await api.getMeets());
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

  // Upcoming meets first (soonest first), then a line, then past meets (most recent first)
  const upcomingMeets = meets
    .filter((m) => isUpcoming(meetLastDay(m)))
    .sort((a, b) => a.date.localeCompare(b.date));
  const pastMeets = meets
    .filter((m) => !isUpcoming(meetLastDay(m)))
    .sort((a, b) => b.date.localeCompare(a.date));
  const sorted = [...upcomingMeets, ...pastMeets];

  const intro = canCreate
    ? "Here's the season at a glance. See what's coming up, look back at past meets, or add a new one."
    : "Here's the season at a glance. See what's coming up and look back at past meets.";

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.container}
      data={sorted}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <>
          <ErrorText>{error}</ErrorText>
          <PageIntro
            icon="trophy-outline"
            tint={colors.primary}
            background={colors.primarySoft}
            message={intro}
            stats={[`${upcomingMeets.length} coming up`, `${pastMeets.length} past`]}
          />
          {canCreate ? (
            <Btn title="Create meet" icon="add-circle-outline" onPress={() => navigation.navigate('MeetForm')} />
          ) : null}
        </>
      }
      renderItem={({ item, index }) => {
        const upcoming = isUpcoming(meetLastDay(item));
        // Line between the upcoming meets and the past meets
        const showLine = index === upcomingMeets.length && upcomingMeets.length > 0 && pastMeets.length > 0;
        return (
          <>
            {showLine ? <View style={styles.divider} /> : null}
            <Pressable
              style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
              onPress={() => navigation.navigate('MeetDetail', { meetId: item.id, meetName: item.name })}
            >
              <View style={styles.row}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.bold}>{item.name}</Text>
                  <Text style={styles.muted}>{formatMeetDates(item)}</Text>
                  {item.location ? <Text style={styles.muted}>{item.location}</Text> : null}
                </View>
                <View style={[styles.pill, !upcoming && { backgroundColor: colors.chip }]}>
                  <Text style={[styles.pillText, !upcoming && { color: colors.muted }]}>
                    {upcoming ? 'Upcoming' : 'Past'}
                  </Text>
                </View>
              </View>
            </Pressable>
          </>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          icon="trophy-outline"
          title="No meets yet"
          message={canCreate ? 'Create a meet, then add gymnasts to it.' : 'Meets will appear here once a parent or admin adds them.'}
          actionTitle={canCreate ? 'Create a meet' : undefined}
          onAction={canCreate ? () => navigation.navigate('MeetForm') : undefined}
        />
      }
    />
  );
}
