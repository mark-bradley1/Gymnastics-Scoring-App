import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Btn } from './components';
import { formatMeetDate, parseIsoDate } from './format';
import { colors, styles } from './styles';

// A Date as "YYYY-MM-DD"
function toIso(date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

const webInputStyle = {
  fontSize: 16,
  padding: 12,
  borderRadius: 12,
  border: `1px solid ${colors.border}`,
  marginBottom: 14,
  width: '100%',
  boxSizing: 'border-box',
  color: colors.text,
  backgroundColor: colors.surface,
  fontFamily: 'inherit',
};

// Calendar date picker. On iPhone and Android it opens the phone's calendar.
// On the web it uses the browser's own date picker. The value is "YYYY-MM-DD" or empty.
export default function DateField({ label, value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);

  if (Platform.OS === 'web') {
    return (
      <View>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        <input
          type="date"
          value={value || ''}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          style={webInputStyle}
        />
      </View>
    );
  }

  const onPicked = (event, picked) => {
    // Android closes the calendar on its own. On iPhone it stays open until Done is tapped.
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && picked) onChange(toIso(picked));
  };

  return (
    <View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={() => setOpen(!open)}
        disabled={disabled}
        style={[styles.input, { justifyContent: 'center' }]}
      >
        <Text style={{ fontSize: 16, color: value ? colors.text : colors.placeholder }}>
          {value ? formatMeetDate(value) : 'Choose a date'}
        </Text>
      </Pressable>

      {open ? (
        <View>
          <DateTimePicker
            value={value ? parseIsoDate(value) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={onPicked}
          />
          {Platform.OS === 'ios' ? <Btn variant="secondary" title="Done" onPress={() => setOpen(false)} /> : null}
        </View>
      ) : null}
    </View>
  );
}
