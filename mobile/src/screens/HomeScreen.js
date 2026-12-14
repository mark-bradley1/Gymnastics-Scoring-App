import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Btn, EmptyState, ErrorText } from '../components';
import { formatMeetDates, greeting, gymShortLabel, isUpcoming, meetLastDay, todayLabel } from '../format';
import { splitFollowed, useFollows } from '../follows';
import { formatLevel } from '../options';
import { can, isLinkedTo, ROLE_LABELS } from '../permissions';
import { colors, styles } from '../styles';

// Start screen after sign-in: a summary plus shortcuts to the rest of the app
export default function HomeScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const [meets, setMeets] = useState([]);
  const [gymnasts, setGymnasts] = useState([]);
  const { followedIds } = useFollows();
  const [gyms, setGyms] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [m, g, gy] = await Promise.all([api.getMeets(), api.getGymnasts(), api.getGyms()]);
      setMeets(m);
      setGymnasts(g);
      setGyms(gy);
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

  const firstName = user ? user.firstName : 'there';
  // Your gymnasts, with followed ones first
  const { followed, others } = splitFollowed(
    user ? gymnasts.filter((g) => isLinkedTo(g, user)) : [],
    followedIds
  );
  const myGymnasts = [...followed, ...others];
  const upcoming = meets.filter((m) => isUpcoming(meetLastDay(m))).sort((a, b) => a.date.localeCompare(b.date));
  const nextMeets = upcoming.slice(0, 3);

  const showMeetActions = can.manageMeets(user);
  const showGymnastSection = can.manageGymnasts(user);

  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

  const summary = [plural(upcoming.length, 'upcoming meet')];
  if (showGymnastSection) summary.push(`${plural(myGymnasts.length, 'gymnast')} on your account`);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroSub}>{todayLabel()}</Text>
        <Text style={styles.heroTitle}>
          {greeting()}, {firstName}
        </Text>
        <Text style={styles.heroSub}>{summary.join(' · ')}</Text>
        {user ? (
          <View style={[styles.pill, { alignSelf: 'flex-start', marginTop: 10, backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Text style={[styles.pillText, { color: '#FFFFFF' }]}>{ROLE_LABELS[user.role]} account</Text>
          </View>
        ) : null}
      </View>

      <ErrorText>{error}</ErrorText>

      <View style={styles.tileRow}>
        <Tile
          icon="trophy-outline"
          tint={colors.primary}
          background={colors.primarySoft}
          title="Meets"
          subtitle={plural(meets.length, 'total')}
          onPress={() => navigation.navigate('Meets')}
        />
        <Tile
          icon="people-outline"
          tint="#0E7490"
          background="#CFFAFE"
          title="Gymnasts"
          subtitle={plural(gymnasts.length, 'total')}
          onPress={() => navigation.navigate('Gymnasts')}
          last
        />
      </View>
      <View style={styles.tileRow}>
        <Tile
          icon="business-outline"
          tint="#B45309"
          background={colors.warnSoft}
          title="Gyms"
          subtitle={plural(gyms.length, 'gym')}
          onPress={() => navigation.navigate('Gyms')}
        />
        {showMeetActions ? (
          <Tile
            icon="add-circle-outline"
            tint={colors.success}
            background={colors.successSoft}
            title="New meet"
            subtitle="Create one"
            onPress={() => navigation.navigate('MeetForm')}
            last
          />
        ) : null}
      </View>

      <Text style={styles.sectionTitle}>Upcoming meets</Text>
      {nextMeets.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No upcoming meets"
          message={showMeetActions ? 'Create a meet to start tracking scores.' : 'Meets will appear here once an admin adds them.'}
          actionTitle={showMeetActions ? 'Create a meet' : undefined}
          onAction={showMeetActions ? () => navigation.navigate('MeetForm') : undefined}
        />
      ) : (
        nextMeets.map((meet) => (
          <Pressable
            key={meet.id}
            style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
            onPress={() => navigation.navigate('MeetDetail', { meetId: meet.id, meetName: meet.name })}
          >
            <View style={styles.row}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.bold}>{meet.name}</Text>
                <Text style={styles.muted}>{formatMeetDates(meet)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </View>
          </Pressable>
        ))
      )}
      {upcoming.length > nextMeets.length ? (
        <Pressable onPress={() => navigation.navigate('Meets')}>
          <Text style={[styles.bold, { color: colors.primary }]}>See all meets</Text>
        </Pressable>
      ) : null}

      {showGymnastSection ? (
        <>
          <Text style={styles.sectionTitle}>Your gymnasts</Text>
          {myGymnasts.length === 0 ? (
            <EmptyState
              icon="ribbon-outline"
              title="No gymnasts yet"
              message="Add your gymnast to enter scores and follow the season."
              actionTitle="Add a gymnast"
              onAction={() => navigation.navigate('GymnastForm')}
            />
          ) : (
            myGymnasts.map((gymnast) => (
              <Pressable
                key={gymnast.id}
                style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
                onPress={() => navigation.navigate('GymnastDetail', { gymnastId: gymnast.id })}
              >
                <View style={styles.row}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <View style={[styles.avatar, { marginRight: 12 }]}>
                      <Text style={styles.avatarText}>{initials(gymnast.name)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bold}>{gymnast.name}</Text>
                      <Text style={styles.muted}>{gymShortLabel(gymnast.gym)}</Text>
                    </View>
                  </View>
                  <View style={styles.pill}>
                    <Text style={styles.pillText}>{formatLevel(gymnast.level)}</Text>
                  </View>
                </View>
              </Pressable>
            ))
          )}
        </>
      ) : null}

      <View style={{ marginTop: 24 }}>
        {can.manageAccounts(user) ? (
          <Btn variant="secondary" title="Manage accounts" icon="people-circle-outline" onPress={() => navigation.navigate('Accounts')} />
        ) : null}
        <Btn
          variant="secondary"
          title="Change password"
          icon="key-outline"
          onPress={() => navigation.navigate('ChangePassword')}
        />
        <Btn variant="secondary" title="Sign out" icon="log-out-outline" onPress={signOut} />
      </View>
    </ScrollView>
  );
}

function Tile({ icon, tint, background, title, subtitle, onPress, last }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tile, last && styles.tileLast, { opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={[styles.tileIcon, { backgroundColor: background }]}>
        <Ionicons name={icon} size={22} color={tint} />
      </View>
      <View>
        <Text style={styles.tileTitle}>{title}</Text>
        <Text style={styles.tileSub}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join('');
}
