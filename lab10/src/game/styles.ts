import { Platform, StyleSheet } from 'react-native';

const paper = '#f3ead4';
const muted = '#d0c3a6';
const line = '#495849';
const serif = Platform.select({ android: 'serif', default: 'Georgia' });

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#171e19',
  },
  content: {
    width: '100%',
    maxWidth: 570,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 14,
  },
  header: {
    gap: 3,
    paddingBottom: 9,
  },
  title: {
    fontFamily: serif,
    fontSize: 43,
    letterSpacing: -1,
    color: paper,
  },
  chapterNumber: {
    color: '#b8cba7',
    fontSize: 14,
    fontWeight: '700',
  },
  story: {
    gap: 11,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#61705a',
    backgroundColor: '#303c2f',
  },
  chapterTitle: {
    color: paper,
    fontFamily: serif,
    fontSize: 31,
  },
  body: {
    color: muted,
    fontSize: 16,
    lineHeight: 23,
  },
  card: {
    gap: 11,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: '#232d24',
  },
  sectionTitle: {
    color: paper,
    fontFamily: serif,
    fontSize: 23,
  },
  stats: {
    flexDirection: 'row',
    gap: 7,
  },
  stat: {
    flex: 1,
    gap: 3,
    minWidth: 0,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#303d30',
  },
  statValue: {
    color: paper,
    fontSize: 19,
    fontWeight: '700',
  },
  label: {
    color: muted,
    fontSize: 12,
  },
  weapon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  weaponImage: {
    width: 75,
    height: 75,
    borderRadius: 8,
    backgroundColor: '#333b2d',
  },
  weaponDetails: {
    flex: 1,
    gap: 5,
  },
  weaponName: {
    color: paper,
    fontSize: 16,
    fontWeight: '700',
  },
  status: {
    color: '#d8e6c6',
    fontSize: 14,
    lineHeight: 20,
  },
  saveActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  half: {
    flex: 1,
    minWidth: 115,
  },
  button: {
    minHeight: 45,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#687a65',
    backgroundColor: '#29382c',
  },
  primaryButton: {
    borderColor: '#e5c181',
    backgroundColor: '#e5c181',
  },
  buttonText: {
    color: paper,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  primaryText: {
    color: '#282419',
  },
  dimmed: {
    opacity: 0.65,
  },
});