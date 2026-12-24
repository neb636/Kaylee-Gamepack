// Ordinary browser tests fast-forward speech and skip clip downloads. Only the local
// audio QA browser opts into real playback, before any modules load.
declare global {
  interface Window {
    __kayleeAudioQA?: boolean
  }
}
export const skipRecordedAudio = () =>
  typeof navigator !== 'undefined' && navigator.webdriver && !globalThis.window?.__kayleeAudioQA
