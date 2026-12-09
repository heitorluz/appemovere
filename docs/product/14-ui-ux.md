# UI and UX

> Part of the Emovere product specification. Status: draft. Emovere is a self-knowledge journal that complements, and never replaces, professional care. It is not a medical device.

## Principles

- **Calm and non-judgmental.** Mood colors avoid "green = good, red = bad"; a neutral, warm palette; no streaks, achievements or confetti.
- **Logging in seconds.** In the default mode there are three questions, and one is enough; everything else is optional.
- **The person names it; the app does not label.** Emotion words are chosen from a simple scale.
- **Help one tap away on every screen,** including before unlock (public resources only) and offline.
- **Insight as an "evidence card":** sentence + mini chart + n + period + "pode ser coincidência" ("it may be a coincidence") + actions (take it to the session, this doesn't make sense, I don't want to track this, close).
- **"Por que estou vendo isso?" ("Why am I seeing this?") with a calendar:** it shows the days that were used, not just the numbers.
- **Visible origin:** excerpts used by the AI are highlighted in the original text (Phase 2).
- **Visible privacy:** lock, optional PIN, quick exit and generic notifications.
- **Trauma-informed design** (Chayn): safety, agency, equity, privacy, accountability, plurality, shared power and hope.
- WCAG 2.2 AA accessibility; large fonts; short sentences; reduced motion; dark mode.
- **Mobile patterns:** a bottom bar with 4 tabs (Início, Diário, Revisão, Sessão — Home, Journal, Review, Session) and a help button fixed at the top; large touch targets; the system font; gentle haptics only to confirm a log.
- A check-in widget on the phone's home screen: only in a future phase, and always with generic text.

## Official visual direction: "Linho e anil"

The official visual direction is **"Linho e anil"** ("Linen and indigo"). Two alternatives were compared on the same five screens and are kept for reference: "Lavanda" ("Lavender": one question at a time, answered by tapping the number) and "Caderno" ("Notebook": paper and graphite).

- **Prototype:** a private prototype exists (fictional data only). Version 1.1 (2026-12-09) fills the gaps of version 1 and holds the 34 screens listed under [Phase 1 screens](#phase-1-screens); version 1 is kept for reference. Screens will be ported as the specs are implemented. Where version 1.1 differs from this specification, the difference is listed in [Open questions](18-open-questions.md#prototype-v11-2026-12-09) and the specification still applies until the maintainer decides.
- **Palette:**

| Role | Color | Use |
|---|---|---|
| Background | `#F3F0EB` | Screen background (linen) |
| Surface | `#FCFBF9` | Cards and tab bar |
| Surface 2 | `#EAE5DE` | Soft highlights, such as the universal help line |
| Border | `#DDD6CC` | Borders and dividers |
| Text | `#2A2724` | Main text |
| Text 2 | `#4E4943` | Secondary text |
| Caption | `#645E57` | Captions and inactive tabs (5.6:1 contrast on the background) |
| Indigo | `#34518A` | Actions, selection and focus (white text: 7.8:1) |
| Soft indigo | `#E1E6F1` | Active tab and selected items |
| Amber | `#B06A28` | Charts: days **with** the factor (4.1:1 contrast on the surface and 3.4:1 on the bar track) |
| Light amber | `#D9934A` | Only in the brand symbol, which is decorative |
| Dark amber | `#8A4A12` | Amber text and the delete action |

- **Dark mode:** background `#1C1B19`, surface `#262422`, text `#EDE8E1`, light indigo `#A9BCEB`.
- **Typography:** the system font, which follows the text size chosen on the phone; headings 28–32 px, body 16–18 px, captions 13–15 px.
- **Shape:** cards with 16–20 px corners; pill buttons 52–56 px tall; touch targets of at least 44 px.
- **Patterns:** "Preciso de ajuda" ("I need help") at the top right of every screen; a bottom bar with 4 tabs (icon + text); Settings at the top of Home; the check-in shows the three 0–10 sliders on the same screen, with a hollow marker while a question is unanswered; "Registrado" ("Saved") with no chart; the evidence card shows bars and the average.
- **Detailed check-in, step by step** (maintainer's decision, 2026-12-09): the questions open one at a time, in this order: where, with whom, the emotion word, hours of sleep (Detailed mode) and a note. Answering or skipping one opens the next. Everything is optional, and "Registrar" ("Save") always stays at the end. The earlier version, with every question open at once, stays only in prototype version 1.
- **Insights are called "Comparações" ("Comparisons") on screen.** The Review tab lists them with "Pode ser coincidência. Toque para ver." ("It may be a coincidence. Tap to see.") and the line "No máximo 2 comparações a cada 28 dias" ("At most 2 comparisons every 28 days").
- **Emotion word — feelings wheel:** in the Detailed check-in and in the thought capture, the person picks one of 6 core feelings (Feliz, Surpreso, Tranquilo, Triste, Bravo, Medo — Happy, Surprised, Calm, Sad, Angry, Fear) and, if they want, the closest word among 12 (the two rings of a Portuguese-language feelings wheel). Both steps are optional: the person can skip the emotion or stop at the core feeling. The person chooses, and the words never enter the pattern calculation (ADR-023, SP-07). The final list belongs to the clinical co-author (see [Open questions](18-open-questions.md)). An alternative (a mood × energy grid) is kept for reference in the prototype.
- **Chart amber:** charts use `#B06A28` for the evidence card and for the "Por que estou vendo isso?" calendar; `#D9934A` is not used in charts. **Fact** (calculated contrast): `#D9934A` has about 2.5:1 contrast on the surface, below the 3:1 that WCAG requires for graphics; `#B06A28` has about 4.1:1.

## Phase 1 screens

The numbers follow prototype version 1.1. "New" marks the screens that version 1.1 added.

0. **Onboarding (4 screens):** what the app is; what it is not, and "padrões levam tempo" ("patterns take time": comparisons only after at least 8 weeks, and they may never appear; history and the session summary work from day one); what to do in a crisis (CVV 188 and SAMU 192, "este app não monitora você" — "this app does not monitor you"); where the data lives (only on this phone, encrypted, outside the phone's backup; export to change phones), and reminders only if the person wants them (proposed times: 8:00 and 21:00).
1. **Unlock:** biometrics or PIN, plus the help button. **1b (new): unlock with PIN** — 4 digits, "Usar biometria" ("Use biometrics") and "Esqueci o PIN" ("I forgot my PIN"), which explains that without the PIN or biometrics the encrypted entries do not open. What happens next is an open question.
2. **Home:** "Como você está agora?" ("How are you right now?"). Regular mode: mood, anxiety and energy, all starting at 5; "Mais detalhes (opcional)" ("More details, optional"), "Agora não" ("Not now") and "Registrar" ("Save"); a shortcut to the evening log. Variations: **2b** "Registrado" ("Saved"), with no chart; **2c (new)** Light mode, with one question (mood) and a link to change the tracking mode; **2d (new)** paused, with the end date, "Retomar agora" ("Resume now") and "Escrever no diário mesmo assim" ("Write in the journal anyway"); and dark mode.
3. **Detailed check-in, step by step:** where, with whom, the emotion word on the feelings wheel, hours of sleep and a note (see the pattern above).
4. **Evening log (optional):** "O que teve hoje?" ("What happened today?") — one tap per factor from the closed list, or "nada hoje" ("nothing today"; not in the prototype yet), with the note that a pattern may never appear.
5. **Journal and thought capture:** the journal list by day (**5a**); thought capture with situation, thought, emotion and what the person did, all optional, with "levar para a sessão" ("take to the session") (**5b**); **5c (new)** write in the journal, also with "levar para a sessão"; journal text never enters the pattern calculation; **5d (new)** view an entry, with "Editar" ("Edit") and "Apagar" ("Delete"), which asks for confirmation because it cannot be undone.
6. **Review:** comparisons every 28 days, or "Ainda não há registros suficientes para comparar" ("There are not enough entries to compare yet"); a chart of the last 14 days on the 0–10 scale with the middle of the scale marked, a monthly calendar (a day with entries opens them read-only), and the universal help line. **6b** evidence card with the four actions; **6c** "Por que estou vendo isso?" ("Why am I seeing this?"), with the 8-week calendar, how the comparison was made, and what it does not show; **6d (new)** Review with hidden numbers: the sentence without averages or charts, and a link to show the numbers again in Settings.
7. **For the session:** **7a** period (2 weeks, 4 weeks or chosen dates) and the agenda, where the person marks what goes into the report and adds topics; **7b** report preview, with "Remover" ("Remove") on each section and "Desfazer" ("Undo"), then "Gerar PDF" or "Gerar Markdown"; after that, the phone's share sheet and "Apagar o arquivo" ("Delete the file"). The preview sections are: topics to talk about, marked entries, comparisons, and the period averages (0–10).
8. **Help:** **8a** before unlock, public resources only: SAMU 192 and UPA or emergency room, CVV 188 (call) and CVV chat (limited hours), with the date the contacts were last reviewed; **8b** after unlock, also the support plan (trusted people with one-tap calling, what helps, warning signs); "Este app não monitora você e não aciona ninguém em seu nome" ("This app does not monitor you and does not contact anyone on your behalf"). **8c (new)** edit the support plan.
9. **"Como buscar acompanhamento"** ("How to find professional support"): SUS (UBS as the entry point, and CAPS), university psychology clinics, CVV and emergency services, with the date of the last review.
10. **Settings:** tracking mode (Light, Regular, Detailed) and the evening log; hide numbers; pause for 7 days; theme ("Automático", "Fundo de linho" or "Menos luz à noite" — "Automatic", "Linen background" or "Less light at night"); reminder times, with a preview of the notification; biometric unlock, own PIN and screenshots; export, import and delete; support plan, how to find care, consents and "Relatar efeito indesejado" ("Report an unwanted effect"). Sub-screens, all new: **10a** export; **10b** import (add to the current entries, or replace them all); **10c** delete all data (lists what is deleted, offers an export first, and asks the person to type "EXCLUIR"); **10d** consents (what was accepted and when, and how to withdraw); **10e** report an unwanted effect.
11. **New: how the reminder arrives** — the notification says only "Emovere"; never at night and never because an entry is missing.

## Reference apps and patterns (what to reuse and what to avoid)

| Reference | What to reuse | Caution |
|---|---|---|
| How We Feel — Mood Meter | Two axes (energy × pleasantness), 144 words; the person chooses the word and the context | The red quadrant can feel like an alarm |
| Apple — State of Mind (iOS 17+) | Continuous scale from very unpleasant to very pleasant; blue/orange colors (no red/green); "what's influencing you" | — |
| Daylio | Two-tap logging; color-coded history | Achievements and gamification: do not use |
| Bearable | "Days with × without the factor" comparison; heat-map calendar | Speaks of "% effect" — avoid effect or cause language |
| Ponderwell | One-tap "Prep Sheet" for the session; no account, no cloud, no AI | English only |
| Chayn | Trauma-informed design principles; a large exit bar on every page | — |
| JMIR Mental Health (2024) | Safety plan components in apps: support people, strategies, warning signs | — |
| Galleries and kits | Screensdesign (Daylio, Bearable), Dribbble, Craftwork (Happyer), Gumroad (Lumio); Mindfree case study | Kits with a chatbot or gamification (e.g. Mindify): do not use those parts |

## How to build

- **Expo** (current SDK: 58) + Expo Router + TypeScript: reuses the maintainer's existing React skills.
- Components: **React Native Reusables** (the React Native equivalent of shadcn/ui, built on NativeWind, the Tailwind of React Native) or Tamagui/gluestack-ui.
- Charts: a native charting library (e.g. Victory Native), with labels and a screen-reader description.
- Device features: expo-local-authentication (biometrics), expo-secure-store (key), expo-sqlite with SQLCipher (encrypted database) and expo-notifications (local reminders).
- Backup: `android.allowBackup` turned off in the Expo configuration; on iOS, backup exclusion applied to the database files (may require native code).
- Keyboard: suggestions and learning turned off in journal fields (may require native code on Android).
- UI tests: Maestro for E2E flows on both systems; React Native Testing Library for components.
- Prototype: the Phase 1 screens exist in a private prototype (version 1.1, 2026-12-09) that follows the official direction above; screens will be ported as the specs are implemented. Third-party kits are only a starting point.
