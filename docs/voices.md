# Voices

Every spoken line is recorded ahead of time with text-to-speech (OpenAI, or ElevenLabs for a speaker the user moved
there) and played from a file. **Sparkle gives the
instructions** (in Thailand from a corner: `activities/hub/Guide.tsx`, `trip/legs/Guide.tsx`); other characters say
their own story and reaction lines in their own voices, so a child who can't read knows who's talking. ElevenLabs also
makes the sound effects (`sfx` skill).

- **`lines.ts`** in each country holds every phrase that can be spoken, tagged by speaker, in play order with a comment
  above each line saying when it plays (the table read is only as good as that order and those comments).
  `node scripts/world-voice-lines.mjs` writes `voice-lines.json` from it. Only `src/shell/voice-lines.json` is written
  by hand.
- **`cast.json`** beside it gives each speaker an OpenAI `voice`, acting `instructions` (age, personality, accent,
  pace), `pitch` in semitones (small animals +2..+4, ffmpeg after recording) and `speed` (1 normal, 1.1 a touch quicker;
  sent to the provider, so the voice doesn't rise). The dialogue lab lists every lever each provider has, set or held
  still, on a character's page and under each provider in the Voices tab (`labs/dialogue/levers.ts`). Sparkle's is `src/sdk/cast.json`. An optional `name` is what
  the lab and the table read call them (renaming records nothing).
- **ElevenLabs speakers** (the user picks who; Pa Kluea, Bo Kluea's salt aunty, is the first) say `"provider":
  "elevenlabs"`, an ElevenLabs voice id as `voice`, `"model": "eleven_v3"` and `settings` (its voice_settings). A cloned
  voice can sound like someone else on another model: use the one it was liked on (Dad's clone is on `eleven_v4`). Their
  `instructions` are notes for people, not sent: the designed voice carries the acting. `src/sdk/voice-request.ts`
  builds every request for both providers; the recorder sends it and the dialogue lab shows it.
- In code: `say({ text: 'Yum!', voice: 'koko' })`. The character's mouth moves with its clip.
- **Calm Sparkle:** no "!" in her lines ("." or "?"); a "!" makes her sound over-excited, and `verify` fails on one.
  Other characters keep theirs. She also plays at 82% volume (`VOLUME` in `src/sdk/speech.ts`, no re-recording;
  try a level with `?sparkleVolume=0.6`).
- **Short:** under ~3 seconds a line. Her name only where rule 5 allows; gesture words through `onDevice` (rule 2).
  Kaylee speaks Thai: no "in Thai" or "that means" explainers.
- **Don't nag.** A stuck hint goes through `spendHint(line)` (`src/sdk/hints.ts`): shown first (glow, finger,
  Sparkle's bubble), then said at most twice per visit, 25 s apart from any other hint. `kit/Guide` does this.
  Hubs and free-play toys (maps, the house, the globe) never speak an idle hint: they glow. A welcome line plays once
  per visit (`useSayOnMount(line, { once: true })`, `firstTime(key)`).

**Recording.** Push: the PR preview's `voices` job records every line without a clip (the `OPENAI_API_KEY` repository
secret), commits the clips to your branch and re-runs CI; `git pull` to get them. If that job fails, say so at the top
of the PR: unrecorded lines play silent on her iPad. ElevenLabs speakers need the `ELEVENLABS_API_KEY` secret too
(until it's added, record their changed lines locally and commit the clips). Locally (needs the key in `.env` and ffmpeg):
`node scripts/generate-voice.mjs` (`--only=world,china` to try a voice change on a few folders first); `node scripts/voice-audition.mjs <speaker> <voice> <voice>...` compares voices.
Generation trims silence, matches loudness and transcribes each clip to flag wrong words.

**Hearing it.** The dialogue lab browses by scene (`#/world/dialogue/<place>/<group>`: a game's script in play order)
or by character (`#/world/dialogue/<place>/@<speaker>`: their provider, voice, model, settings, direction, pitch,
volume, the exact request, and every line they say in every country), and plays any of it. Its Voices tab is the catalog: every OpenAI voice and every voice in your ElevenLabs
collection saying one sentence with no direction, who uses each, and a cast.json entry to copy
(`node scripts/voice-catalog.mjs` refreshes it after you add voices to the collection; the clips never go on her iPad).
The table read (`table-read` skill) stitches a group's lines into one mp3 with a script sheet for the user.

**Inside DimSum (+ → Dialogue).** The dialogue lab also writes and records (`labs/dialogue/studio.ts`, the extension in
`.dimsum/extensions/lab/`): a line's pencil edits its words in lines.ts (one plain string or `<speaker>('…')`;
`onDevice`, templates and lines built in code go to the agent), a character's **Edit levers** writes name, pitch, speed
and direction into cast.json, and lines whose words changed since this branch left main say "changed since table read"
(they go in the next table read). **Plan** runs the free `voice.plan` task (`generate-voice.mjs --plan`: which lines,
why, about how much) and **Record** runs `voice.record`: the lab asks for a missing key in DimSum's Settings ▸ Secrets,
DimSum asks you before every run, and the run shows in a drawer under the lab with Cancel. A re-recorded line then plays
**Before** and **After**, and the drawer's **Ask agent to undo it** puts a recording's files back through the agent
(DimSum can't undo a task run). An Edit made while the lab's agent works waits for its turn to end. The same tasks (and `sfx.plan` / `sfx.make`) are in `.dimsum/tasks.json` for agents.
