# VibeChord MCP Specification

[![CI](https://github.com/paxneo-llc/vibechord-mcp-spec/actions/workflows/ci.yml/badge.svg)](https://github.com/paxneo-llc/vibechord-mcp-spec/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Public **Model Context Protocol (MCP)** tool schemas, workflow examples, and payload validation utilities for **[VibeChord](https://paxneo.net/vibechord)** — Paxneo LLC's copyright-safe generative music and AI vocal synthesis studio for commercial video advertising.

> **Scope:** This repository publishes the open MCP interface contract (`schemas/vibechord-mcp-tools.json`) and client-side validation utilities so autonomous video pipelines and AI agents can interoperate with VibeChord cleanly. Core DSP engines, native Swift synthesis modules, and proprietary vocal rendering pipelines remain closed-source inside Paxneo LLC's commercial product.

## Architecture Overview

```mermaid
flowchart LR
  Agent["AI Orchestrator / Video Pipeline"] -->|MCP JSON-RPC| Spec["VibeChord MCP Interface"]
  Spec --> Theory["Chord, Scale & Rhyme Planner"]
  Spec --> Diff["Diffusion Music & Vocal Worker (ACE-Step 1.5 / CUDA)"]
  Diff --> Export["Royalty-Free Commercial M4A (-14 LUFS)"]
  Export --> Ads["9:16 Reels / Social Video Compositor"]
```

## Published MCP Tools

| Tool Name | Purpose |
|---|---|
| `create_song` | Create a structured song blueprint (title, key, BPM, mood, sections, chord progressions). |
| `update_song` | Update tempo, key signature, arrangement sections, or lyrics for an existing song ID. |
| `set_section_melody` | Attach note-level melody events (MIDI pitch, beat offset, duration) to a song section. |
| `get_scale_notes` | Query diatonic scale tones and chord degrees for harmonic alignment. |
| `suggest_rhymes` | Request multilingual (`en`, `vi`, `es`) phonetic/tonal rhyme candidates for lyric hooks. |
| `export_demo_m4a` | Render a normalized commercial `.m4a` instrumental mix with loudness metadata. |
| `sing_song` | Trigger diffusion-based AI singing synthesis (ACE-Step 1.5 GPU worker) from song blueprint + lyrics. |
| `play_ai_vocal` | Audition or inspect generated AI vocal stems before final mixdown. |

## Quickstart & Validation

Requires Node.js 20+ (zero external dependencies):

```bash
npm test
```

Validate an agent workflow payload programmatically:

```js
import { loadToolRegistry, validateToolCall } from './examples/client.mjs';

const registry = loadToolRegistry();
const result = validateToolCall(registry, 'create_song', {
  title: 'Morning Espresso Hook',
  bpm: 118,
  key: 'C major',
  durationSeconds: 15,
  commercialRights: 'royalty-free-original'
});

console.log(result); // { valid: true, errors: [] }
```

## Related Links

- Product overview: [https://paxneo.net/vibechord](https://paxneo.net/vibechord)
- Closed-loop AI architecture: [paxneo-llc/paxneo-ai-architecture](https://github.com/paxneo-llc/paxneo-ai-architecture)
- Company: [Paxneo LLC](https://paxneo.net) (Wyoming, USA)
