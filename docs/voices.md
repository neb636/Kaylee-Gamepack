# Voices

Every spoken line is recorded ahead of time with text-to-speech and played from a file: Sparkle on ElevenLabs, everyone
else on OpenAI. **Sparkle gives the
instructions** (in Thailand from a corner: `activities/hub/Guide.tsx`, `trip/legs/Guide.tsx`); other characters say
their own story and reaction lines in their own voices, so a child who can't read knows who's talking. Other characters stay on OpenAI unless the user
moves them; ElevenLabs also makes the sound effects (`sfx` skill).

- **`lines.ts`** in each country holds every phrase that can be spoken, tagged by speaker, in play order with a comment
  above each line saying when it plays (the table read is only as good as that order and those comments).
  `node scripts/world-voice-lines.mjs` writes `voice-lines.json` from it. Only `src/shell/voice-lines.json` is written
  by hand.
- **`cast.json`** beside it gives each speaker an OpenAI `voice`, acting `instructions` (age, personality, accent,
  pace) and `pitch` in semitones (small animals +2..+4). An ElevenLabs speaker has `"provider": "elevenlabs"`, the
  voice id as `voice`, and optional `model` (default `eleven_v3`) and `settings`; no instructions, since the voice carries
  the acting. Sparkle's is `src/sdk/cast.json`.
- In code: `say({ text: 'Yum!', voice: 'koko' })`. The character's mouth moves with its clip.
- **No "!" in an ElevenLabs speaker's lines (Sparkle's plain strings).** ElevenLabs reads every exclamation mark as
  shouting: the clips come out too energetic and grating. End her lines with "." or "?" ("Tap the balloon.", "Wow, look
  at that."); she still sounds warm. Other speakers can keep "!".
- **Short:** under ~3 seconds a line. Her name only where rule 5 allows; gesture words through `onDevice` (rule 2).
  Kaylee speaks Thai: no "in Thai" or "that means" explainers.
- **Don't nag.** A stuck hint goes through `spendHint(line)` (`src/sdk/hints.ts`): shown first (glow, finger,
  Sparkle's bubble), then said at most twice per visit, 25 s apart from any other hint. `kit/Guide` does this.
  Hubs and free-play toys (maps, the house, the globe) never speak an idle hint: they glow. A welcome line plays once
  per visit (`useSayOnMount(line, { once: true })`, `firstTime(key)`).

**Recording.** Push: the PR preview's `voices` job records every line without a clip (the `OPENAI_API_KEY` and
`ELEVENLABS_API_KEY` repository secrets), commits the clips to your branch and re-runs CI; `git pull` to get them. If that job fails, say so at the top
of the PR: unrecorded lines play silent on her iPad. Locally (needs the keys in `.env`, or the main checkout's, and ffmpeg):
`node scripts/generate-voice.mjs`; `node scripts/voice-audition.mjs <speaker> <voice> <voice>...` compares voices.
Generation trims silence, matches loudness and transcribes each clip to flag wrong words.

**Hearing it.** The dialogue lab (`#/world/dialogue/<place>/<group>`) shows a script with each voice and plays it.
The table read (`table-read` skill) stitches a group's lines into one mp3 with a script sheet for the user.
