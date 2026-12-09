# Sold und Stahl, mit Claude Code Game Studios

## Projekt: Sold und Stahl

Söldner-Strategiespiel als Web-App (PWA) für Desktop und Handy, live über GitHub
Pages aus `main`. Alle Texte im Spiel auf Deutsch.

- **Automatische Tagessitzungen** (geplante Läufe ohne Nutzer) folgen
  ausschließlich `AUTODEV.md`. Dort gelten dessen Regeln für Test, Versionierung,
  Commit und Push auf `main`; die Rückfrage- und Commit-Regeln der
  Collaboration-Protokolle unten gelten in diesen Läufen nicht.
- **Interaktive Sitzungen** nutzen das Studio unten wie vorgesehen.
- Vor jedem Push: `node dev/smoketest.js 18 40` muss mit
  `ERGEBNIS: keine Fehler gefunden` enden, und `sw.js` bekommt eine neue
  `CACHE`-Version (siehe `AUTODEV.md`).

---

# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 49 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Technology Stack

- **Engine**: Web (kein Framework)
- **Language**: JavaScript, HTML, CSS. `index.html` (Gerüst + CSS) lädt den Spielcode aus `js/` (klassische Skripte, Reihenfolge in `js/manifest.json`); Aufbau und Regeln: `AUTODEV.md`, Abschnitt „Code-Aufbau und Graphify“
- **Version Control**: Git, trunk-based, direkt auf `main` (GitHub Pages)
- **Build System**: keins, alle Dateien werden unverändert ausgeliefert (`dev/split.py` war die einmalige Aufteilung)
- **Asset Pipeline**: Porträts als WebP in `portraits/`, App-Icons im Wurzelordner
- **Test**: `node dev/smoketest.js 18 40` (Playwright, Desktop und Handy)

> **Note**: Engine-specialist agents exist for Godot, Unity, and Unreal with
> dedicated sub-specialists. Use the set matching your engine.

## Project Structure

@.claude/docs/directory-structure.md

## Engine Version Reference

<!-- ENGINE-REFERENCE-IMPORT: the line under this comment is engine-specific,
     and there is none until an engine is set. /setup-engine, the grow's record
     step and /project-settings (engine.name) write
     @docs/engine-reference/<engine>/VERSION.md here for the chosen engine. Skills
     that need the pinned version read that file on demand either way. -->
@docs/engine-reference/web/VERSION.md


## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

`.claude/docs/technical-preferences.md` is the **legacy fallback**, read on demand
when a key is absent from `project.yaml`. It is not imported here: before
`/setup-engine` runs it is almost entirely `[TO BE CONFIGURED]` placeholders, and
after it runs `project.yaml` holds the real values.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**User-driven collaboration, not autonomous execution.**
Every task follows: **Question -> Options -> Decision -> Draft -> Approval**

- Agents MUST ask "May I write this to [filepath]?" before using Write/Edit tools
  (exempt: `active.md` appends, agent memory, a subagent's new file at the path
  its orchestrating skill named; see `.claude/rules/agent-memory.md`)
- Agents MUST show drafts or summaries before requesting approval
- Multi-file changes require explicit approval for the full changeset
- No commits without user instruction
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

See `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` for full protocol and examples.

> **First session?** Say "make me a game" (`/prototype`), or run `/start` to begin
> the guided onboarding flow.

## Coding Standards

@.claude/docs/coding-standards.md

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)
