import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, styles } from './styles';

// What the privacy notice says. Keep this in step with what the app really does.
export const PRIVACY_POINTS = [
  'Stored: names and email for each account, plus each gymnast\'s name, birth date, level, gender, gym, meets, and scores.',
  'Who can see it: any signed-in account can view gymnasts, scores, and results.',
  'Why: birth dates are used to work out each gymnast\'s age.',
  'Passwords are stored scrambled (hashed) on the server.',
  'A linked parent can delete a gymnast profile. To remove an account, contact the app administrator.',
];

// Checkbox that must be ticked before an account is created, shown with the notice it agrees to
export default function PrivacyConsent({ checked, onChange, label }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>Privacy notice</Text>
      {PRIVACY_POINTS.map((point) => (
        <Text key={point} style={styles.muted}>
          {'\u2022'} {point}
        </Text>
      ))}
      <Pressable onPress={() => onChange(!checked)} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
        <Ionicons
          name={checked ? 'checkbox' : 'square-outline'}
          size={24}
          color={checked ? colors.primary : colors.placeholder}
        />
        <Text style={[styles.text, { marginLeft: 8, flex: 1 }]}>{label}</Text>
      </Pressable>
    </View>
  );
}
