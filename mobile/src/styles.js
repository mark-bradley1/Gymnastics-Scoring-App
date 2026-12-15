import { StyleSheet } from 'react-native';

// Design tokens. Change colors here to restyle the whole app.
export const colors = {
  primary: '#4F46E5',
  primarySoft: '#EEF2FF',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#047857',
  successSoft: '#D1FAE5',
  warn: '#92400E',
  warnSoft: '#FEF3C7',
  bg: '#F4F5FA',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  text: '#111827',
  textSecondary: '#374151',
  muted: '#6B7280',
  placeholder: '#9CA3AF',
  chip: '#F3F4F6',
};

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

// Nunito is a rounded font that feels warmer than the phone's default. Loaded in App.js.
export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
};

export const shadow = {
  shadowColor: '#1F2937',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 10,
  elevation: 2,
};

// Shared header look for the navigation stack
export const headerOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.primary,
  headerTitleStyle: { color: colors.text, fontWeight: '700', fontSize: 17 },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.bg },
};

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: colors.bg },

  // Typography
  title: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.4, marginBottom: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 20, marginBottom: 10 },
  text: { fontSize: 15, color: colors.text, lineHeight: 21 },
  bold: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, fontSize: 14, marginBottom: 2, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 6 },
  eyebrow: { fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },

  // Feedback
  error: {
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    padding: 12,
    borderRadius: radius.md,
    marginVertical: 8,
    fontSize: 14,
    lineHeight: 20,
    overflow: 'hidden',
  },

  // Surfaces
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 10 },

  // Inputs
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
    color: colors.text,
  },
  inputFocused: { borderColor: colors.primary, borderWidth: 2 },

  // Chips and pills
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  pill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  pillText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  badgeWarn: {
    backgroundColor: colors.warnSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  badgeWarnText: { color: colors.warn, fontSize: 12, fontWeight: '600' },
  badgeOk: {
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  badgeOkText: { color: colors.success, fontSize: 12, fontWeight: '700' },

  // Header
  headerButton: { color: colors.primary, fontSize: 16, fontWeight: '600', paddingHorizontal: 8 },

  // Home screen
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 4,
    ...shadow,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 4 },
  tileRow: { flexDirection: 'row', marginTop: 12 },
  tile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    minHeight: 120,
    justifyContent: 'space-between',
    marginRight: 6,
    ...shadow,
  },
  tileLast: { marginRight: 0, marginLeft: 6 },
  tileIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  tileSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.primary, fontWeight: '700', fontSize: 16 },

  // Empty states
  emptyBox: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 12 },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 4, lineHeight: 20 },
});
