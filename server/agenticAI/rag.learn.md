# RAG Learning Plan — "Smart Template & Prompt Assistant"

Paste this whole file as the first message of the next session to resume.

```
I want to learn how production-grade RAG (Retrieval-Augmented Generation) actually
integrates into a real app, by building one inside this repo (ai-personlisation).
This is a learning exercise first, a feature second — optimize the walkthrough for
understanding, not speed.

THE FEATURE: "Smart Template & Prompt Assistant"
A user types a free-text description of what they want (e.g. "something fun for my
nephew's birthday mug, he's into dinosaurs"). The system:
  1. Retrieves the best-matching wrapper SKU(s) from the 25 templates already
     registered in server/services/imageCompositeService.js's
     WRAPPER_OVERLAY_REGIONS (note the existing TODO there about this flat object
     not scaling — that's the seam we're growing into a real retrieval system).
  2. Retrieves relevant prompt-style guidance for that product type from a small
     curated corpus we'll write.
  3. Has an LLM synthesize a recommended SKU + a ready-to-edit enhanced prompt,
     which the user can accept/edit before it flows into the existing
     aiService.generatePrompt / generateImageToImagePrompt pipeline.

Confirm this is still the right vehicle before building — I'm open to adjusting it,
but don't silently switch to a generic FAQ-bot or unrelated demo.

HOW I WANT TO BE TAUGHT AS WE BUILD (this matters more than finishing fast):
- Narrate every new concept as a problem -> solution chain, phase by phase: state
  the concrete problem the next piece of code solves BEFORE writing it, then show
  how it connects to what came before. ("Right now we have X, which breaks when Y
  happens — that's why we introduce Z.")
- Above every non-trivial new concept in the code, add a comment block with the
  most commonly-asked questions about that concept/technique and their answers
  (FAQ style) — not a description of what the code does, but why it exists, what
  breaks without it, and common follow-up confusions (include at least one
  "what if X fails / what's the fallback" Q&A per concept).
- Keep this heavier commenting ONLY for the new RAG teaching material — don't
  retroactively over-comment the rest of the repo; it otherwise follows
  CLAUDE.md's "no comments for the obvious" rule.
- Phase-wise commits, one concern per commit, buildable at each step (per
  CLAUDE.md's existing convention) — I want to be able to check out any commit
  and see a working, if partial, system.

GROUNDING / CONSTRAINTS (so you don't have to rediscover these):
- Server: Express, routes -> controllers -> services -> repositories (see
  server/routes/wrapperTemplates.js -> controllers/wrapperTemplateController.js
  for the lightest example of this layering). CommonJS, not ESM.
- DB: MongoDB Atlas (mongoose ^8 + native driver ^6) — already in use, already on
  Atlas free tier, so Atlas Vector Search ($vectorSearch aggregation stage) is the
  natural vector store rather than standing up a separate Pinecone/Weaviate/etc.
  Flag clearly if/when this needs a dedicated Atlas Search index creation (that's
  a console action, not just code — tell me before assuming it's done).
- Embeddings: @huggingface/inference is already a server dependency
  (server/services/aiService.js shows the existing HfInference/InferenceClient
  usage pattern) — use its feature-extraction endpoint for embeddings unless
  there's a strong reason to add a new vendor. Don't add LangChain or another
  heavy framework; build the pipeline by hand so each stage (chunk, embed,
  store, retrieve, augment, generate) is visible and explainable, not hidden
  inside a library abstraction.
- Generation step: use the Claude API (decided already — better structured-
  output reliability, and a good second real vendor-integration pattern to
  learn alongside the existing HF client, mirroring how BFL was added as a
  second vendor for multi-ref compositing). Embeddings still go through the
  already-integrated @huggingface/inference feature-extraction endpoint —
  this is a generation-only decision.
- Async/ingestion: if embedding the corpus becomes slow enough to need a job
  queue, reuse the existing BullMQ pattern (server/queues/aiQueue.js) rather than
  inventing a new async mechanism.
- Dev-cost control: follow the config.bypassAi pattern (server/config/index.js) —
  add an equivalent bypass/mock path for the embedding + generation calls so the
  full pipeline is exercisable without burning API credits, defaulting to false.
- Client: TanStack Query hooks per resource (see
  client/src/features/AI_Personalization/hooks/ + api/), feature-based folder
  structure, TypeScript. New UI for this lives alongside the existing wizard,
  not as a bolted-on separate page, and should follow the GENERATION_MODES
  single-source-of-truth pattern (client/.../config/generationModes.ts) if it
  ends up looking like a new "mode."
- Do NOT touch the legacy CRUD demo (items/users/Product, Redux slices,
  AppContent.jsx) — unrelated, explicitly out of scope per CLAUDE.md.

PROPOSED PHASES (confirm/adjust before starting):
  Phase 0 — Why RAG at all: show the failure mode of "just ask an LLM" for SKU
            matching (hallucinated/invalid SKUs, no grounding in the real 25
            templates) to motivate retrieval before generation.
  Phase 1 — The corpus: write the small structured + unstructured dataset
            (template metadata as structured text, a short prompt-style-guide
            corpus) that gets embedded. Problem this solves: nothing to
            retrieve yet.
  Phase 2 — Chunking + embeddings: turn corpus entries into vectors. Problem:
            raw text isn't comparable/searchable; embeddings make "semantic
            closeness" a computable thing.
  Phase 3 — Vector store: persist embeddings in Atlas Vector Search. Problem:
            recomputing embeddings per query doesn't scale.
  Phase 4 — Retrieval: $vectorSearch query against the store for a live user
            query. Problem: need the top-k relevant chunks, not everything.
  Phase 5 — Augmentation: build the context-stuffed prompt from retrieved
            chunks. Problem: raw retrieved text isn't yet something an LLM can
            act on correctly/safely.
  Phase 6 — Generation: call the LLM with the augmented prompt, parse its
            output into {recommendedSku, enhancedPrompt, rationale}. Problem:
            need a structured, UI-usable result, not free text.
  Phase 7 — API layer: wire phases 2-6 into routes/controllers/services
            following the existing layering, plus the bypass/mock path.
  Phase 8 — Client integration: hook + UI component in the wizard flow.
  Phase 9 — Production concerns: re-ranking, caching repeated queries,
            evaluating retrieval quality, latency/cost tracking, what happens
            when retrieval returns nothing relevant (fallback), basic tests.

Start by confirming the feature choice and Phase 0's framing with me, then proceed
phase by phase — don't jump ahead to implementation before I've agreed each phase's
"problem" framing makes sense.
```
