import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadow, styles } from './styles';

export function Btn({ title, onPress, variant = 'primary', disabled = false, icon }) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isSecondary = variant === 'secondary';

  const background = isDanger ? colors.danger : isPrimary ? colors.primary : colors.surface;
  const foreground = isSecondary ? colors.textSecondary : '#FFFFFF';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: background,
          paddingVertical: 14,
          paddingHorizontal: 16,
          borderRadius: radius.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 12,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        isSecondary && { borderWidth: 1, borderColor: colors.border },
        (isPrimary || isDanger) && shadow,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={foreground} style={{ marginRight: 8 }} /> : null}
      <Text style={{ color: foreground, fontWeight: '700', fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

// Text input with a highlighted border while typing
export function Field({ label, onFocus, onBlur, ...inputProps }) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, focused && styles.inputFocused, inputProps.editable === false && { opacity: 0.6 }]}
        placeholderTextColor={colors.placeholder}
        onFocus={(e) => {
          setFocused(true);
          onFocus && onFocus(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur && onBlur(e);
        }}
        {...inputProps}
      />
    </View>
  );
}

// Dropdown that opens a bottom sheet. options: [{ value, label }]
export function Select({ label, value, options, onChange, placeholder = 'Choose...', disabled = false }) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value);

  return (
    <View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        style={[styles.input, selectStyles.box, disabled && { opacity: 0.6 }]}
      >
        <Text style={current ? styles.text : selectStyles.placeholder}>
          {current ? current.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={selectStyles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={selectStyles.sheet} onPress={() => {}}>
            <View style={selectStyles.handle} />
            <Text style={styles.sectionTitle}>{label || 'Choose'}</Text>
            <FlatList
              data={options}
              keyExtractor={(option) => String(option.value)}
              renderItem={({ item }) => {
                const selected = item.value === value;
                return (
                  <Pressable
                    style={[selectStyles.option, selected && { backgroundColor: colors.primarySoft }]}
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                  >
                    <Text style={selected ? styles.bold : styles.text}>{item.label}</Text>
                    {selected ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
                  </Pressable>
                );
              }}
            />
            <Btn variant="secondary" title="Cancel" onPress={() => setOpen(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const selectStyles = StyleSheet.create({
  box: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  placeholder: { color: colors.placeholder, fontSize: 16 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17,24,39,0.45)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 28,
    maxHeight: '65%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 8,
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={selected ? styles.chipTextActive : styles.chipText}>{label}</Text>
    </Pressable>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return <Text style={styles.error}>{children}</Text>;
}

// Warm card at the top of a main page: an icon, a friendly sentence, and a few counts
export function PageIntro({ icon, tint, background, message, stats = [] }) {
  return (
    <View style={[introStyles.card, { backgroundColor: background }]}>
      <View style={introStyles.row}>
        <View style={introStyles.icon}>
          <Ionicons name={icon} size={22} color={tint} />
        </View>
        <Text style={introStyles.message}>{message}</Text>
      </View>
      {stats.length > 0 ? (
        <View style={introStyles.statRow}>
          {stats.map((stat) => (
            <View key={stat} style={introStyles.stat}>
              <Text style={[introStyles.statText, { color: tint }]}>{stat}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const introStyles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: 16, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  message: { flex: 1, fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  stat: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: 5,
    paddingHorizontal: 12,
    marginRight: 8,
    marginTop: 4,
  },
  statText: { fontFamily: fonts.bold, fontSize: 13 },
});

// Friendly placeholder for lists with no items
export function EmptyState({ icon = 'sparkles-outline', title, message, actionTitle, onAction }) {
  return (
    <View style={styles.emptyBox}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={26} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyText}>{message}</Text> : null}
      {actionTitle && onAction ? (
        <View style={{ marginTop: 16, alignSelf: 'stretch' }}>
          <Btn title={actionTitle} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
