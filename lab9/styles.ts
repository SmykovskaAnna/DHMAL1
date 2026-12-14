import { Platform, StyleSheet } from 'react-native';

const paper = '#f4efe4';
const ink = '#201f1a';
const muted = '#605b4e';
const line = '#d9cebb';
const teal = '#194a45';
const serif = Platform.select({ android: 'serif', default: 'Georgia' });

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: paper,
  },
  content: {
    width: '100%',
    maxWidth: 970,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingBottom: 34,
  },
  navigation: {
    alignItems: 'flex-start',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: line,
  },
  back: {
    minHeight: 48,
    justifyContent: 'center',
    paddingRight: 12,
  },
  backText: {
    color: teal,
    fontSize: 14,
    fontWeight: '700',
  },
  entrance: {
    marginTop: 26,
    gap: 22,
  },
  entranceCopy: {
    gap: 16,
  },
  entranceArt: {
    width: '100%',
  },
  compactEntranceArt: {
    maxWidth: 306,
    alignSelf: 'center',
  },
  wideLayout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 34,
  },
  wideColumn: {
    flex: 1,
    minWidth: 0,
    width: 'auto',
  },
  heroHeading: {
    color: ink,
    fontFamily: serif,
    fontSize: 49,
    lineHeight: 52,
    letterSpacing: -1.7,
  },
  lockScreen: {
    gap: 16,
    paddingTop: 20,
  },
  compactLockScreen: {
    gap: 12,
    paddingTop: 14,
  },
  pageTitle: {
    gap: 5,
  },
  heading: {
    color: ink,
    fontFamily: serif,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.8,
  },
  body: {
    color: muted,
    fontSize: 16,
    lineHeight: 23,
  },
  lockLayout: {
    gap: 15,
  },
  doorFrame: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 456,
    padding: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#77644c',
    backgroundColor: '#25231f',
  },
  compactDoor: {
    width: '100%',
    maxWidth: 274,
    alignSelf: 'center',
  },
  door: {
    width: '100%',
    aspectRatio: 1000 / 1014,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#25231f',
  },
  doorImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  panelMark: {
    position: 'absolute',
    borderColor: '#eaddbbad',
    borderWidth: 1.5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  activePanel: {
    borderWidth: 2,
    borderColor: '#d8ffdf',
  },
  panelFill: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: '#98dfb864',
  },
  lock: {
    padding: 16,
    gap: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: '#fffaf0',
  },
  compactLock: {
    gap: 9,
    padding: 12,
  },
  lockTitle: {
    color: ink,
    fontFamily: serif,
    fontSize: 23,
    fontWeight: '700',
  },
  progress: {
    flexDirection: 'row',
    gap: 8,
  },
  step: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  mark: {
    width: '100%',
    height: 39,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ded3c0',
    backgroundColor: '#f5eee0',
  },
  markSymbol: {
    color: '#655b48',
    fontSize: 22,
    lineHeight: 26,
  },
  markLabel: {
    color: muted,
    fontSize: 12,
    fontWeight: '600',
  },
  activeMark: {
    borderColor: '#8eb8a9',
    backgroundColor: '#dbece2',
  },
  activeMarkText: {
    color: teal,
  },
  status: {
    color: muted,
    fontSize: 14,
    lineHeight: 20,
  },
  readyStatus: {
    color: teal,
    fontWeight: '700',
  },
  button: {
    minHeight: 52,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 17,
    borderRadius: 9,
    backgroundColor: teal,
  },
  buttonText: {
    color: '#fffaf0',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonArrow: {
    color: '#d8eddf',
    fontSize: 22,
  },
  seal: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: '#f5eee0',
    borderWidth: 1,
    borderColor: '#cbbc9f',
  },
  sealText: {
    color: '#5d4c37',
    fontSize: 15,
    fontWeight: '700',
  },
  activeSeal: {
    borderColor: teal,
    backgroundColor: teal,
  },
  activeSealText: {
    color: '#fffaf0',
  },
  pressed: {
    opacity: 0.8,
  },
  error: {
    color: '#9b392a',
    fontWeight: '600',
  },
  successPanel: {
    minHeight: 205,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
    borderRadius: 14,
    backgroundColor: teal,
  },
  successGlyph: {
    width: 49,
    height: 49,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#a5cabc',
    color: '#e6f4ea',
    fontSize: 24,
    lineHeight: 46,
    textAlign: 'center',
  },
  successTitle: {
    color: '#fffaf0',
    fontFamily: serif,
    fontSize: 29,
    textAlign: 'center',
  },
  chamber: {
    marginTop: 26,
    minHeight: 270,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 13,
    padding: 20,
    borderRadius: 14,
    backgroundColor: teal,
  },
  chamberBody: {
    color: '#e0eadf',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
