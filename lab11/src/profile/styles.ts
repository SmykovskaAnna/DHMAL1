import { Platform, StyleSheet } from 'react-native';

export const colors = {
  page: '#f4ebe1',
  card: '#fffaf4',
  ink: '#37251d',
  muted: '#73594b',
  border: '#dfcbbb',
  accent: '#6b4533',
  secondary: '#f0e2d5',
  input: '#fbf3eb',
};

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.page,
  },
  content: {
    width: '100%',
    maxWidth: 475,
    alignSelf: 'center',
    padding: 22,
    gap: 18,
  },
  title: {
    color: colors.ink,
    fontFamily: Platform.select({ android: 'serif', default: 'Georgia' }),
    fontSize: 36,
    lineHeight: 44,
  },
  card: {
    gap: 15,
    backgroundColor: colors.card,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarFrame: {
    alignSelf: 'center',
    justifyContent: 'center',
    width: 158,
    height: 158,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bd9880',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  defaultAvatar: {
    alignSelf: 'center',
    width: '77%',
    height: '72%',
  },
  field: {
    gap: 6,
  },
  label: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  input: {
    color: colors.ink,
    backgroundColor: colors.input,
    minHeight: 50,
    paddingHorizontal: 12,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  secondaryButton: {
    backgroundColor: colors.secondary,
    borderColor: colors.border,
  },
  buttonText: {
    color: colors.card,
    fontWeight: '700',
    fontSize: 15,
    textAlign: 'center',
  },
  secondaryText: {
    color: colors.accent,
  },
  dimmed: {
    opacity: 0.6,
  },
  cameraContent: {
    flex: 1,
    width: '100%',
    maxWidth: 475,
    alignSelf: 'center',
    padding: 18,
    gap: 9,
  },
  preview: {
    flex: 1,
    width: '100%',
    minHeight: 100,
    backgroundColor: colors.ink,
    borderRadius: 14,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  permission: {
    gap: 12,
    paddingVertical: 12,
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  status: {
    color: colors.accent,
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    color: '#9b362a',
    fontSize: 14,
    lineHeight: 20,
  },
});