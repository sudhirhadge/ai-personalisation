# Multi-Agent Orchestration Learning Plan — "Supervisor Agent" (capstone)

DEPENDENCY WARNING: this track is a capstone. Do NOT start it until:
  1. server/langchain.learn.md Part 2 (LangGraph) is working, AND
  2. at least one of server/tool-calling.learn.md or server/mcp.learn.md is working.
The supervisor needs real specialists to route to — there's nothing to orchestrate
without them. If asked to start this before those exist, say so instead of building
placeholder stand-ins for the missing tracks.

Independent of every other track's files — this one treats them as black-box services
to call, never as code to import or modify.
Paste this whole file as the first message of the session where you want to start this
(after the dependency above is actually satisfied).

```
I want to learn multi-agent orchestration — the capstone of this repo's agentic-
AI learning plan — by building a supervisor that routes requests between the
specialist features already built:
  - server/rag.learn.md's retrieval feature (template/prompt matching)
  - server/langchain.learn.md's Conversational Style Assistant, now running on
    the LangGraph engine from Part 2
  - server/tool-calling.learn.md's (or server/mcp.learn.md's) read-only
    catalog/session tools
Confirm which of these are actually built and working before we start — do not
assume any of them exist; check.

WHY THIS, WHY NOW:
A single agent/prompt trying to handle "what SKUs do you have," "make my mug
more colorful," and "is my generation done yet" all at once mixes concerns and
degrades quality — each of those is better served by the specialist that
already exists for it. A supervisor's job is to classify intent and delegate,
not to re-solve problems the specialists already solve. Show me that mixing
concerns in one prompt is worse, concretely, before building the supervisor.

THE FEATURE: "Supervisor Agent"
One entry point that:
  1. Classifies what the user actually wants (factual/status question vs.
     creative styling request vs. template-matching request).
  2. Delegates to the right specialist by calling ITS EXISTING endpoint —
     never by reimplementing what it does.
  3. Aggregates whatever comes back into one coherent response.
  4. Asks a clarifying question or retries delegation if intent is ambiguous
     or a specialist call fails.

HOW I WANT TO BE TAUGHT (same pattern as every other track):
- Problem -> solution narration per phase, before writing the code.
- FAQ-style comment blocks above every new concept — why it exists, what
  breaks without it, a "what if this sub-agent call fails / what's the
  fallback" Q&A for each delegation point.
- Phase-wise commits, one concern per commit.
- Explicitly name, at each phase, which earlier track's concept is being
  reused (e.g. "this delegation retry uses the same cycle/retry idea from
  LangGraph Phase 15") rather than re-deriving it from scratch.

GROUNDING / CONSTRAINTS:
- COMPOSITION ONLY. This track calls other tracks' already-stable HTTP
  endpoints as if they were tools/sub-agents — it must never import, copy, or
  modify their internal code. If a specialist's endpoint doesn't support
  something the supervisor needs, that's a signal to add a new, versioned
  endpoint to that specialist (a deliberate, called-out change), not to
  reach into its internals.
- New, independent location for the supervisor itself — either a new module
  inside python-style-assistant/ (reusing its LangGraph setup) or a wholly
  new service; decide and justify which when we actually get here, based on
  how the dependency tracks ended up structured.
- The supervisor is itself a LangGraph graph (reusing concepts from
  server/langchain.learn.md Part 2): a classification node, conditional
  edges per specialist, and a retry/clarify cycle on ambiguous intent or
  failed delegation — don't invent a different orchestration mechanism when
  LangGraph already covers this.
- Do NOT touch the legacy CRUD demo.

PROPOSED PHASES (confirm/adjust before starting, AFTER confirming the
dependency tracks above actually exist and work):
  Phase 0 — Why a supervisor: concretely show one undifferentiated prompt
            struggling to handle a factual question, a creative request, and
            a status check equally well, to motivate splitting into
            specialists + a router.
  Phase 1 — Specialist adapters: thin wrapper functions that call each
            specialist's existing HTTP endpoint and normalize its response
            shape. Problem: the supervisor shouldn't need to know HOW each
            specialist works internally, only its contract.
  Phase 2 — Classification node: the supervisor graph's first node, deciding
            which specialist a request belongs to.
  Phase 3 — Conditional routing: edges from the classification node to each
            specialist adapter, reusing LangGraph's conditional-edge concept
            from server/langchain.learn.md Part 2.
  Phase 4 — Aggregation node: combine whatever a delegated specialist
            returned into one coherent response shape for the client.
  Phase 5 — Fallback/clarification cycle: loop back to ask a clarifying
            question on ambiguous intent, or retry/report gracefully when a
            specialist call times out or errors — reusing the retry/cycle
            concept from LangGraph Phase 15, now applied across a network
            call instead of a single model call.
  Phase 6 — API + client integration: one new endpoint/UI entry point that
            fronts all the specialist tracks.
  Phase 7 — Production concerns: latency across multiple service hops
            (supervisor -> specialist -> that specialist's own tools), cost
            of the classification call itself, observability across the
            whole call chain, graceful degradation when one specialist
            service is down.

Start by confirming which dependency tracks actually exist and work, then
confirm Phase 0's framing, then proceed phase by phase.
```
