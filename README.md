# EZadvantage

EZadvantage is an open-source desktop competitive-advantage copilot for small businesses.

This repository starts from the open-source [Natively AI Assistant](https://github.com/Natively-AI-assistant/natively-cluely-ai-assistant) codebase and will be adapted from a meeting/interview assistant into a practical business advantage assistant.

## Upstream base

- Upstream project: `Natively-AI-assistant/natively-cluely-ai-assistant`
- Upstream commit imported: `c41e329`
- Upstream license: AGPL-3.0
- Upstream README copy: [`docs/UPSTREAM_NATIVELY_README.md`](docs/UPSTREAM_NATIVELY_README.md)

## Product direction

EZadvantage will help small-business owners understand and improve their competitive position through:

- customer-call and meeting context capture,
- competitor and market notes,
- local business memory,
- offer, pricing, and differentiation recommendations,
- weekly practical action plans.

The near-term work is to remove interview-specific positioning and reshape the app around small-business competitive advantage workflows.

## Development

```bash
npm install
npm run app:dev
```

Useful checks from the inherited Natively codebase:

```bash
npm run build
npm run typecheck:electron
npm test
```

Some native dependencies may require platform-specific setup because this is an Electron app with audio, SQLite, OCR, and packaging integrations.

## License

EZadvantage is distributed under AGPL-3.0 because it is based on the AGPL-3.0 Natively codebase. See [`LICENSE`](LICENSE).
