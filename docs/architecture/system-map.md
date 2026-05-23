# EZadvantage System Map

Last updated: 2026-05-23

EZadvantage currently starts from the upstream Natively desktop assistant codebase. This document maps how the inherited app works before we reshape it into a small-business competitive-advantage copilot.

## Executive summary

EZadvantage is an Electron desktop app with a Vite/React renderer, a TypeScript Electron main process, native audio/screen-capture helpers, local SQLite storage, RAG/vector search, and multiple LLM/STT provider integrations.

At a high level:

1. The React renderer shows launcher, overlay, settings, meeting, and assistant UI.
2. The Electron main process owns app lifecycle, windows, global shortcuts, permissions, IPC handlers, audio capture, screenshots, credentials, local database, RAG, and LLM orchestration.
3. When a session starts, the app switches from launcher to overlay, starts microphone/system-audio capture asynchronously, streams audio chunks into a selected speech-to-text provider, sends transcript segments to the intelligence layer, and optionally indexes transcript chunks for RAG.
4. The intelligence layer formats context and routes requests to LLM providers, then broadcasts suggestions/results back to renderer windows over IPC.
5. When a session ends, capture stops immediately, STT is given a short drain window, transcript/usage data is persisted, summary/RAG post-processing runs in the background, and the UI returns to launcher mode.

## Stack

- Desktop runtime: Electron 33
- Frontend: React 19, Vite 5, TypeScript, Tailwind CSS
- Main process: TypeScript compiled to `dist-electron`
- Native module: Rust/N-API module in `native-module/` for lower-level OS integration
- Local data: `better-sqlite3` with `sqlite-vec` for vector search where available
- LLM/STT integrations: Gemini, OpenAI, Anthropic/Claude, Groq, Deepgram, Soniox, ElevenLabs, Google Speech-to-Text, local Whisper, Ollama/local embeddings
- Packaging: electron-builder for macOS, Windows, Linux
- License: AGPL-3.0 inherited from upstream Natively

## Major directories

- `src/` — React renderer app and UI components.
- `src/App.tsx` — top-level renderer state machine and route/window-mode rendering.
- `src/_pages/` — inherited UI pages such as queue, solution/debug views, settings-style flows.
- `electron/` — Electron main process and backend services.
- `electron/main.ts` — primary app lifecycle and `AppState` singleton. This is the central orchestration file.
- `electron/ipcHandlers.ts` — IPC bridge from renderer calls to `AppState` and backend services.
- `electron/preload.ts` — exposes safe `window.electronAPI` methods to the renderer.
- `electron/WindowHelper.ts` and related helpers — launcher/overlay/settings/model-selector/cropper window management.
- `electron/audio/` — microphone/system-audio capture and STT provider classes.
- `electron/services/` — credentials, settings, modes, keybinds, Ollama lifecycle, telemetry, calendar, screen context, dynamic actions, etc.
- `electron/rag/` — embeddings, semantic chunking, live indexing, vector retrieval, RAG manager.
- `electron/db/DatabaseManager.ts` — SQLite schema/migrations and meeting/transcript persistence.
- `native-module/` — Rust native module used by audio/window/OS features.
- `scripts/` — build, model download, native build, packaging support.
- `tests/` — Playwright/e2e fixtures and inherited test utilities.
- `docs/` — project documentation and upstream README preservation.

## Runtime lifecycle

### Startup

Primary file: `electron/main.ts`

1. Electron waits for `app.whenReady()`.
2. macOS dock/stealth behavior is initialized based on settings.
3. Telemetry service is pointed at Electron `userData`.
4. `CredentialsManager` initializes and loads stored credentials.
5. `AppState.getInstance()` builds the main app singleton.
6. `ProcessingHelper` creates an `LLMHelper` and later loads stored credentials into it.
7. `RAGManager`, `KnowledgeOrchestrator` where available, keybinds, theme, Ollama bootstrap, auto-updater, and IPC handlers are initialized.
8. Main windows are created and global shortcuts are registered.

### Renderer boot

Primary files:

- `src/main.tsx`
- `src/App.tsx`
- `electron/preload.ts`

The renderer runs in the browser-like Electron renderer process. It talks to the backend through `window.electronAPI`, which is exposed by the preload script. The renderer listens for IPC events such as transcript updates, session resets, model changes, screenshot events, solution updates, and meeting/audio status banners.

### Session start

Primary method: `AppState.startMeeting()` in `electron/main.ts`

1. Waits for any previous background teardown to finish.
2. Resets audio recovery counters.
3. Checks microphone access; on macOS also checks screen-recording status for system audio.
4. Resets overlay position and switches window mode from launcher to overlay.
5. Marks the meeting/session active and broadcasts state to renderer windows.
6. Binds active mode/dynamic-action context.
7. Emits local telemetry without transcript content.
8. Broadcasts `session-reset` so overlay UI clears stale state.
9. Asynchronously initializes audio after the IPC response returns, so the UI switch is fast.
10. If provided, applies selected input/output audio devices.
11. Sets up system and microphone capture.
12. Starts STT providers for system/interviewer channel and mic/user channel.
13. Starts live RAG indexing for provisional live-session context.
14. Starts a default-output watcher so capture follows output-device changes.

### Audio and transcription flow

Primary files:

- `electron/main.ts`
- `electron/audio/SystemAudioCapture.ts`
- `electron/audio/MicrophoneCapture.ts`
- `electron/audio/*STT.ts`

Flow:

1. `SystemAudioCapture` captures computer/output audio, subject to OS support and permissions.
2. `MicrophoneCapture` captures the user's microphone.
3. `AppState.createSTTProvider()` selects the configured STT backend.
4. Audio chunks are written to STT instances.
5. STT emits transcript segments with `{ text, isFinal, confidence }`.
6. `AppState` converts these to transcript payloads with speaker labels and timestamps.
7. Transcript payloads go to:
   - `IntelligenceManager.handleTranscript()` for AI context and suggestions.
   - `RAGManager.feedLiveTranscript()` for final segments when live RAG is active.
   - renderer windows via `native-audio-transcript` IPC.

Important inherited concept: speakers are still named `interviewer` and `user`. EZadvantage should rename these into business-appropriate concepts such as `counterparty/customer` and `owner/operator`.

### Intelligence flow

Primary files:

- `electron/IntelligenceManager.ts`
- `electron/IntelligenceEngine.ts`
- `electron/SessionTracker.ts`
- `electron/MeetingPersistence.ts`
- `electron/LLMHelper.ts`
- `electron/ProcessingHelper.ts`

`IntelligenceManager` is a facade that delegates to:

- `SessionTracker` — transcript arrays, context windows, meeting metadata, usage logs.
- `IntelligenceEngine` — LLM mode routing and AI event emission.
- `MeetingPersistence` — save/recovery/summary work when a session ends.

The inherited app has meeting/interview-oriented modes such as assist, what-to-say, follow-up, recap, clarify, manual answer, code hint, brainstorm, and dynamic actions. For EZadvantage, these should be remapped into small-business workflows such as customer-call coaching, competitor response, offer/pricing improvement, objection handling, reputation insight, and weekly action planning.

### RAG and memory flow

Primary files:

- `electron/rag/RAGManager.ts`
- `electron/rag/EmbeddingPipeline.ts`
- `electron/rag/VectorStore.ts`
- `electron/rag/LiveRAGIndexer.ts`
- `electron/db/DatabaseManager.ts`

RAG stores meeting/session knowledge locally. The pipeline can use cloud embeddings or local/Ollama fallback depending on credentials and availability. During an active session, final transcript chunks can be live-indexed under a provisional meeting id. When a session ends, persisted meeting data is processed into durable chunks and embeddings.

### Persistence

Primary file: `electron/db/DatabaseManager.ts`

The local SQLite database is currently named `natively.db` under Electron `userData`. It stores meetings, transcripts, AI interactions, chunks, embeddings/vector metadata, settings-adjacent data, and custom notes. This should eventually be renamed/migrated for EZadvantage, but only with a deliberate data migration plan.

### Session stop

Primary method: `AppState.endMeeting()` in `electron/main.ts`

1. Emits local telemetry.
2. Disables overlay mouse passthrough if active.
3. Immediately marks meeting inactive and broadcasts state so UI updates quickly.
4. Switches from overlay back to launcher.
5. Stops system and microphone capture.
6. Finalizes STT streams and allows a short drain window for trailing final transcript segments.
7. In background, stops STT, persists transcript/summary/usage, stops live RAG indexing, processes completed meeting for RAG, and cleans provisional live-session chunks.

## IPC map

The renderer should not directly access Node/Electron internals. Instead:

- Renderer calls `window.electronAPI.*` from `electron/preload.ts`.
- Preload relays invocations/listeners to `ipcRenderer`.
- Main process registers handlers in `electron/ipcHandlers.ts` and additional setup blocks in `electron/main.ts`.
- Main process sends events back through `BrowserWindow.webContents.send(...)`.

Common event categories:

- window mode / dimensions / visibility
- screenshot capture and processing
- model/provider settings
- meeting/session start-stop
- transcript streaming
- STT/audio status
- RAG/knowledge-mode state
- modes and dynamic actions
- telemetry/diagnostics

## Build and validation commands

From repo root:

```bash
npm install --legacy-peer-deps
npm run build
npm run build:electron
npm run typecheck:electron
npm run test
npm run app:dev
```

Known current validation state:

- `npm run build` passed after the Natively import.
- `npm run typecheck:electron` currently fails in inherited Electron test files under `electron/test/`, including long-running/stress/fuzzing tests. This is inherited technical debt and should be tracked separately from product rebranding work.

## Key product-conversion seams

These are the best places to reshape Natively into EZadvantage:

1. Product language and branding
   - `package.json`, `README.md`, assets/icons, permission strings, UI text, setup copy.
2. Role language
   - Replace `interviewer`/`user` with business-appropriate roles.
3. Modes
   - `electron/services/ModesManager.ts`, `electron/IntelligenceEngine.ts`, mode prompts/config.
4. Prompting and LLM behavior
   - `electron/LLMHelper.ts`, `electron/rag/prompts.ts`, dynamic action services.
5. Persistence naming
   - `natively.db` and any persisted settings keys should be migrated deliberately.
6. Inherited stealth/interview features
   - Decide which features are useful for legitimate business copilot use and which should be removed or reframed.
7. Onboarding/settings
   - Make API-key, local model, audio permission, and privacy choices understandable to non-technical small-business owners.

## Open questions for Story 1

- Which flows are core to EZadvantage v0: live calls, screen context, competitor research notes, or weekly planning?
- Which inherited stealth/interview features should remain, be renamed, or be removed?
- Should first release prioritize local-only/private operation or cloud API ease of setup?
- What minimum provider set should be supported initially?
- Should EZadvantage keep meeting/session terminology or use business language such as calls, conversations, observations, and action plans?
