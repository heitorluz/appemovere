# Open questions

> Part of the Emovere product specification. Status: draft. Emovere is a self-knowledge journal that complements, and never replaces, professional care. It is not a medical device.

## For the clinical co-author (Stage 0.2)

- Factor list and pairs; thresholds for the continuous factors.
- Text of the universal precaution (SP-23), of the help screen and of the "Como buscar acompanhamento" ("How to find professional support") page.
- Does thought reappraisal go into the product? When?
- List of terms for the journal safety net.
- Parameters: minimum effect, false-insight limit, "uso excessivo" ("excessive use"), "vários registros extras" ("several extra entries") and the stopping-rule thresholds.
- How to communicate uncertainty ("pode ser coincidência" — "it may be a coincidence") to people with intolerance of uncertainty, without feeding worry?
- Specification of the one-page session report.
- "Relevant change" (SP-08): what lets an insight come back before 56 days?
- From what share of weekend days does the card say a pattern "coincides" with weekends?
- Rumination check: answer options and the text of each.
- Excessive use: which signals count (check-ins per day? app opens?), besides the numbers.
- When the safety net blocks insights, what text does the review show next to the help offer?
- Emotion words (feelings wheel; see [UI and UX](14-ui-ux.md)): keep the 12 words for each feeling? The words are in the masculine form (Portuguese is gendered): use nouns, the "(a)" form, or a form-of-address preference in Settings? Should choosing "Sem esperança" ("Hopeless") or "Deprimido" ("Depressed") offer the help screen, like the journal safety net? What to do with words that appear twice ("Ansioso" — "Anxious" — under Feliz and Medo; "Confiante" — "Confident" — under Feliz and Tranquilo)? The origin and license of the wheel still need to be confirmed.

## Product

- Session report: when an agenda item points to a deleted entry, does the report show "registro removido" ("entry removed") or leave the item out? (The person already reviews and removes items before generating the report.)
- Phase 2: when the person deletes a journal entry, are the excerpts already copied into a thought record deleted too?

## Prototype v1.1 (2026-12-09)

Private prototype version 1.1 (see [UI and UX](14-ui-ux.md)) differs from this specification in the points below. Until the maintainer decides, the specification applies.

**For the maintainer** (the prototype does something the specification does not say, or says otherwise):

- **A second check-in on the same day:** the prototype asks for confirmation, shows the earlier entry next to the new one, and the new one **replaces** the earlier one. The specification allows extra entries (J1; [Clinical safety](07-clinical-safety.md), "Pace") and proposes the daily average for two entries on the same day ([Insights and AI](08-insights-and-ai.md)). Which one holds?
- **Entries from earlier days:** the prototype shows earlier check-ins read-only ("Registros de dias anteriores não podem ser alterados" — "Entries from earlier days cannot be changed"), while journal entries and thought captures can be edited and deleted. Is that the rule?
- **"Não quero acompanhar isso" ("I don't want to track this"):** in the prototype, the pair stops being compared until the person changes it in Settings. SP-08 says a muted insight does not reappear for at least 56 days. Which one holds?
- **"Nada hoje" ("nothing today"):** the prototype's evening log has no such option. The rule needs it, because only a "nada hoje" log counts as a day without the factor ([Insights and AI](08-insights-and-ai.md), `evening-factors`).
- **CSV export:** the prototype offers a spreadsheet (CSV) without encryption, next to the encrypted file. [Privacy](13-privacy.md) and ADR-012 speak only of an encrypted file. Does the CSV stay, with its warning?
- **Import:** the prototype offers "somar" ("add to the current entries") or "substituir tudo" ("replace everything"). The specification does not say how to merge.
- **"Relatar efeito indesejado" ("Report an unwanted effect"):** the prototype has free text, closed options (when it started; which part of the app), and an optional email for a reply, sent to the team. SP-18, `SafetyFeedback` and [Privacy](13-privacy.md) speak of closed options and anonymous, aggregated sending with consent. A reply email is personal data that leaves the phone. Which one holds?
- **Consents:** the prototype lists two (storing the entries, required; looking for comparisons, optional). The specification also asks consent for the help counter, unwanted-effect and rumination-check sending, and crash reports. The prototype does not show these yet.
- **Hidden numbers:** `UserProfile` gives them a return date; the prototype's setting has none.
- **Quick exit:** in the specification (`unlock-and-privacy`), not in the prototype.
- **Emotion words:** in the thought capture, the prototype lets the person pick several words and type their own ("Outra palavra" — "Another word"); the Detailed check-in takes one. In the prototype, "Surpreso" ("Surprised") has 11 words, not 12.

**For the clinical co-author and the team** (from the prototype's review notes):

- The texts of "Excluir todos os dados" ("Delete all data"), the consents and "Relatar efeito indesejado".
- What to do when the person forgets the PIN: how to start again without losing the support plan.
- Who reads the unwanted-effect reports, and how quickly a reply comes.
- The single question of Light mode (the prototype uses mood).
- Still placeholders in the prototype: the review date of the help contacts and of "Como buscar acompanhamento", the version and link of the terms of use and privacy policy, and the professional's name in the support plan example.

## Repository

- Licenses: separate licenses for code and content, to be decided after legal review (ADR-029).

## Technical

- Calculation definitions still to be decided (see [Insights and AI](08-insights-and-ai.md)).
- Phase 2: the server-side AI provider, if the server is kept; how many users will have on-device AI; Gemini Nano support for Portuguese.
- Billing: through the app stores (~15% for small developers) or, in Brazil, external payment?
