# Story 1: Understand the inherited Natively system

## Status

Ready for implementation / investigation.

## Story

As the EZadvantage product owner and development team, we need to understand how the inherited Natively desktop app is structured and how the main runtime flows work, so that future product work can safely convert it into a small-business competitive-advantage copilot without breaking core desktop, audio, AI, or persistence behavior.

## Why this comes first

EZadvantage has just switched from a simple web scaffold to a large Electron app. Before changing features or prompts, we need a shared map of:

- how the app boots,
- how renderer and main process communicate,
- how sessions start/stop,
- how microphone/system audio becomes transcript,
- how transcript becomes AI output,
- how local database and RAG are used,
- where inherited interview/stealth language lives,
- what validation commands currently pass/fail.

## Acceptance criteria

- [x] A first-pass system map exists in `docs/architecture/system-map.md`.
- [ ] The team can explain the app's major directories and responsibilities.
- [ ] The team can trace the startup path from Electron `app.whenReady()` to renderer window creation.
- [ ] The team can trace the session start path from renderer action to `AppState.startMeeting()` to audio/STT startup.
- [ ] The team can trace transcript flow from audio capture through STT, `IntelligenceManager`, renderer IPC, and RAG live indexing.
- [ ] The team can trace session stop/persistence flow through `AppState.endMeeting()`, `MeetingPersistence`, SQLite, and RAG post-processing.
- [ ] The team has a list of high-risk inherited features that need product/legal/UX decisions before conversion.
- [ ] The team has a list of first product-conversion seams for EZadvantage.
- [ ] Current validation commands and inherited known failures are documented.

## Investigation tasks

### 1. Repo structure and build system

- Inspect `package.json` scripts and dependencies.
- Map major directories:
  - `src/`
  - `electron/`
  - `electron/audio/`
  - `electron/services/`
  - `electron/rag/`
  - `electron/db/`
  - `native-module/`
  - `scripts/`
  - `tests/`
- Identify commands needed for development, build, typecheck, test, and packaging.

### 2. Electron lifecycle

- Read `electron/main.ts` startup section.
- Identify what happens before and after `app.whenReady()`.
- Map when credentials, telemetry, settings, IPC handlers, global shortcuts, and windows are initialized.
- Identify OS-specific behavior, especially macOS permissions, dock/tray/stealth behavior, and audio capture requirements.

### 3. Renderer lifecycle

- Read `src/main.tsx` and `src/App.tsx`.
- Identify the major renderer states/pages/window modes.
- Identify how `window.electronAPI` is used by renderer components.
- Map which UI sections are inherited interview/coding assistant flows versus reusable shell/settings components.

### 4. IPC contract

- Read `electron/preload.ts` and `electron/ipcHandlers.ts`.
- Group IPC methods/events into categories:
  - windows/visibility/dimensions,
  - screenshots,
  - sessions/meetings,
  - transcript/audio status,
  - model/provider settings,
  - RAG/knowledge,
  - modes/dynamic actions,
  - telemetry/diagnostics.
- Identify any IPC methods that will need renaming or deprecation as EZadvantage evolves.

### 5. Audio and STT pipeline

- Read `electron/audio/SystemAudioCapture.ts` and `electron/audio/MicrophoneCapture.ts`.
- Read STT provider classes in `electron/audio/*STT.ts`.
- Trace `AppState.createSTTProvider()`.
- Trace `AppState.setupSystemAudioPipeline()`.
- Trace how final transcript segments are sent to `IntelligenceManager` and `RAGManager`.
- Document OS permission and device-selection failure modes.

### 6. Intelligence layer

- Read:
  - `electron/IntelligenceManager.ts`
  - `electron/IntelligenceEngine.ts`
  - `electron/SessionTracker.ts`
  - `electron/MeetingPersistence.ts`
  - `electron/LLMHelper.ts`
  - `electron/ProcessingHelper.ts`
- Identify each inherited mode and its purpose.
- Identify where prompts are defined.
- Identify how model/provider selection works.
- Identify which prompts and modes should become small-business competitive advantage workflows.

### 7. Local database and RAG

- Read `electron/db/DatabaseManager.ts` migrations.
- Read `electron/rag/RAGManager.ts`, `EmbeddingPipeline.ts`, `VectorStore.ts`, and `LiveRAGIndexer.ts`.
- Identify database file name and location.
- Identify key tables and lifecycle of meetings/transcripts/chunks/embeddings.
- Decide whether and when to rename/migrate `natively.db`.

### 8. Product conversion risks

Create a follow-up issue list for:

- branding and asset cleanup,
- inherited Natively terminology,
- interview/coding modes,
- stealth/undetectable features,
- database naming/migration,
- privacy defaults and telemetry,
- model/provider onboarding,
- typecheck failures in inherited Electron tests,
- large inherited binary/model assets and possible Git LFS cleanup.

## Current first-pass findings

- The app is not a web SaaS; it is an Electron desktop app.
- `electron/main.ts` and its `AppState` class are the central orchestration point.
- `src/App.tsx` is the renderer's main UI shell.
- `electron/preload.ts` and `electron/ipcHandlers.ts` are the main bridge between renderer and backend.
- Session start/stop uses inherited meeting terminology.
- The app captures both system audio and microphone audio, then sends chunks to configurable STT providers.
- Final transcripts can feed both AI context and local RAG indexing.
- Local persistence uses SQLite, currently named `natively.db`.
- `npm run build` passes.
- `npm run typecheck:electron` currently fails in inherited Electron test files and needs separate cleanup.

## Definition of done

This story is done when the team can confidently answer:

1. What happens when the app starts?
2. What happens when the user starts a session?
3. What happens when audio is captured?
4. What happens when transcript text arrives?
5. What happens when the AI responds?
6. What happens when the session ends?
7. Where should the first EZadvantage product changes be made?
8. Which inherited features should be kept, changed, or removed?

## Related documentation

- `docs/architecture/system-map.md`
- `docs/UPSTREAM_NATIVELY_README.md`
- `NOTICE.md`
