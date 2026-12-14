import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from './api';
import { colors, styles } from './styles';

const STAR = '#D97706';

// The gymnast ids this user follows. Reloads each time the screen is shown.
export function useFollows() {
  const [followedIds, setFollowedIds] = useState([]);

  const reload = useCallback(async () => {
    try {
      setFollowedIds(await api.getFollowedGymnastIds());
    } catch (e) {
      // Lists still work without follows, so leave the current list as it is
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  // Updates the star right away, then saves. If saving fails, the list is reloaded from the server.
  const toggleFollow = useCallback(
    async (gymnastId) => {
      const following = followedIds.includes(gymnastId);
      setFollowedIds((ids) => (following ? ids.filter((id) => id !== gymnastId) : [...ids, gymnastId]));
      try {
        if (following) {
          await api.unfollowGymnast(gymnastId);
        } else {
          await api.followGymnast(gymnastId);
        }
      } catch (e) {
        reload();
      }
    },
    [followedIds, reload]
  );

  return { followedIds, toggleFollow };
}

// Splits a list into followed and other gymnasts, keeping the original order within each part.
// getGymnast tells how to find the gymnast in each item, for lists of meet entries.
export function splitFollowed(items, followedIds, getGymnast = (item) => item) {
  const followed = new Set(followedIds);
  const isFollowed = (item) => followed.has(getGymnast(item).id);
  return {
    followed: items.filter(isFollowed),
    others: items.filter((item) => !isFollowed(item)),
  };
}

// "Followed" heading above the followed gymnasts
export function FollowedHeading({ show }) {
  if (!show) return null;
  return <Text style={[styles.label, { marginTop: 4 }]}>Followed</Text>;
}

// Line under the last followed gymnast, separating them from the rest
export function FollowedDivider({ show }) {
  if (!show) return null;
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />;
}

// Star to follow or unfollow a gymnast
export function FollowButton({ following, onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityLabel={following ? 'Unfollow' : 'Follow'} style={{ paddingLeft: 12 }}>
      <Ionicons name={following ? 'star' : 'star-outline'} size={22} color={following ? STAR : colors.placeholder} />
    </Pressable>
  );
}
