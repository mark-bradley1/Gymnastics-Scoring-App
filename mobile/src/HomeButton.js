import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './styles';

// Home icon for the header of signed-in screens. Goes back to the Home screen.
export function HomeButton() {
  const navigation = useNavigation();
  return (
    <Pressable
      onPress={() => navigation.navigate('Home')}
      hitSlop={8}
      accessibilityLabel="Go to Home"
      style={{ paddingHorizontal: 8 }}
    >
      <Ionicons name="home-outline" size={22} color={colors.primary} />
    </Pressable>
  );
}

// Right side of a screen's header: the screen's own buttons (such as "Edit"), then the Home button
export function HeaderRight({ children }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {children}
      <HomeButton />
    </View>
  );
}
