# LangChain (Python) Learning Plan — "Conversational Style Assistant"

Independent of [rag.learn.md](rag.learn.md) — different feature, different language, different
files, no shared code. This track is now Python + FastAPI, not JS — see "WHY PYTHON" below.
Paste this whole file as the first message of the session where you want to start this.

```
I want to learn LangChain AND get real Python practice by building a second,
independent feature in this repo (ai-personlisation) as a Python microservice —
separate from the "Smart Template & Prompt Assistant" RAG feature in
server/rag.learn.md (JS/Node). Do NOT open, import, or modify anything from that
feature's files (once they exist) — this stays a standalone learning track.

WHY PYTHON, AND WHY A SEPARATE SERVICE RATHER THAN REWRITING THE APP:
This repo's server is Node/Express (CommonJS) and the client is React/TypeScript —
that doesn't change. Instead, this feature becomes a small, independent Python
service (FastAPI) that the existing Node server calls over HTTP, the same way the
Node server already calls external AI vendors (Hugging Face, Black Forest Labs).
This is a real, common production pattern: product backend in one language,
an AI/ML service in Python because that's where the ecosystem (LangChain itself,
most ML tooling, most tutorials/docs) is richest and most mature. Two things get
learned at once: Python as a language, and what it feels like to run a
polyglot system instead of one runtime doing everything.

WHY NOT REBUILD THE RAG FEATURE INSTEAD:
Keep the hand-rolled RAG track in JS, close to the Node app it integrates with —
it already teaches the retrieval mechanics by hand. LangChain moves to Python
specifically because LangChain's Python package is the original, most complete
version of the library (richer docs, more features than the JS port) — learning
it in its home language is the point.

THE FEATURE: "Conversational Style Assistant" (unchanged from the original plan)
A chat-style helper, separate from the main generation wizard, where the user
refines their request over several turns instead of one-shot:
  Turn 1: "I want something for my nephew's birthday, a mug"
  Turn 2: "actually make it more colorful, he likes dinosaurs"
  Turn 3: "no, switch it to a water bottle instead"
Each turn, the assistant responds using the full conversation so far (not just
the latest message), and at any point can hand off a final
{recommendedSku, enhancedPrompt} — same output shape the RAG feature produces,
but arrived at through multi-turn conversation instead of one retrieval call.

Confirm this is still the right vehicle before building — open to adjusting it,
but don't quietly swap in a tool-using agent or something else instead.

HOW I WANT TO BE TAUGHT AS WE BUILD (same pattern as the RAG track, plus Python
itself needs this treatment since I'm new to the language):
- Narrate every new concept — Python language features AND LangChain concepts —
  as a problem -> solution chain, phase by phase: state the concrete problem
  BEFORE writing the code that solves it, then connect it to what came before.
- Whenever a Python construct has a direct JS/Node analog (venv <-> node_modules,
  requirements.txt <-> package.json, pip <-> npm, Pydantic models <-> TypeScript
  types/zod, async def/await <-> JS async/await, decorators <-> nothing-quite-
  like-this-in-JS), say so explicitly — that mapping is the fastest way for me
  to get oriented.
- Above every non-trivial new concept in the code, add a comment block with the
  most commonly-asked questions about that concept/technique and their answers
  (FAQ style) — why it exists, what breaks without it, common follow-up
  confusions, and at least one "what if X fails / what's the fallback" Q&A.
- Keep this heavier commenting ONLY for this new teaching material — the rest
  of the repo keeps CLAUDE.md's "no comments for the obvious" rule.
- Phase-wise commits, one concern per commit, buildable at each step.
- As each LangChain abstraction is introduced, call out what it's doing under
  the hood / what you'd write by hand without it — same comparison discipline
  as the hand-rolled RAG track, just now in Python.

GROUNDING / CONSTRAINTS:
- New, independent top-level directory: python-style-assistant/ at the repo
  root, as a sibling to client/ and server/ (this repo already runs two
  independent packages side by side with no root workspace — this becomes a
  third). Its own venv, requirements.txt (or pyproject.toml — pick one and
  explain the tradeoff when we get there), own FastAPI app, own README.
- FastAPI service exposes an internal HTTP endpoint (e.g. POST /chat) — the
  BROWSER NEVER TALKS TO IT DIRECTLY. Add a new, separate Node route/controller/
  service (e.g. server/routes/styleAssistant.js) whose only job is to proxy
  requests to the Python service: forward the JSON body, apply the EXISTING
  session JWT auth middleware (middleware/authPersonlization.js) before
  forwarding, translate Python-service errors into the app's normal error
  shape, and enforce a timeout. This "gateway in front of an internal
  microservice" step is itself a concept worth its own phase and FAQ block —
  it's a new kind of problem (cross-process/cross-language failure modes:
  timeouts, the Python service being down, malformed responses) that nothing
  in the existing Node-only code has had to handle yet.
- Do not edit server/services/aiService.js, imageCompositeService.js,
  blackForestLabsService.js, or anything the RAG track creates.
- Python deps: langchain, langchain-anthropic (ChatAnthropic — same Claude
  vendor decision already made for the RAG track's generation step, so the
  comparison stays "same model, JS raw SDK vs. Python LangChain," not three
  different models), fastapi, uvicorn, pydantic.
- Conversation storage: a new ChatThread collection in the SAME MongoDB Atlas
  cluster the Node app already uses, accessed from Python via pymongo or motor
  (async) — not the existing Session model/collection (Session has known
  one-job-per-session constraints, per CLAUDE.md, that are irrelevant here and
  shouldn't be inherited).
- Structured output: use Pydantic models to validate the
  {recommendedSku, enhancedPrompt, isFinal} shape — this is the direct Python
  analog of the TypeScript types already used client-side.
- Dev-cost control: same bypass-mode idea as config.bypassAi — a mock mode in
  the Python service (env-var driven, same spirit as BYPASS_AI) that exercises
  the full chain/memory flow without a real Claude call.
- Client: new, separate feature folder/component (a chat panel) using the
  existing TanStack Query + axios httpClient patterns — but it calls the NODE
  proxy route, never the Python service's port directly.
- Do NOT touch the legacy CRUD demo (items/users/Product, Redux slices,
  AppContent.jsx).

PROPOSED PHASES (confirm/adjust before starting):
  Phase 0 — Python project setup: venv, requirements.txt, a bare FastAPI
            "hello world" with uvicorn. Problem: nothing runs yet without an
            environment — this is also where the npm-analogy FAQ block belongs.
  Phase 1 — Why memory at all: show the concrete failure of a stateless call
            (turn 2's "make it more colorful" means nothing without turn 1's
            context) to motivate conversational memory before writing any
            LangChain code.
  Phase 2 — Prompt templates: LangChain's PromptTemplate instead of ad-hoc
            string building. Problem: as the prompt grows (persona + history +
            instructions), hand-built strings get error-prone and hard to vary.
  Phase 3 — The model wrapper: wire up ChatAnthropic (langchain_anthropic).
            Problem: calling a vendor API directly ties your code to that
            vendor's request/response shape; a wrapper makes the model
            swappable and composable with the rest of LangChain.
  Phase 4 — Chains: compose prompt template + model + output parsing into a
            single runnable chain. Problem: without composition, each new step
            is another manual glue function.
  Phase 5 — Memory: add conversation memory so turn N sees turns 1..N-1, backed
            by the new ChatThread collection. Problem: chains alone are still
            stateless per call.
  Phase 6 — Structured output: Pydantic-validated
            {recommendedSku, enhancedPrompt, isFinal} across turns. Problem:
            free-text replies aren't usable by the UI as-is.
  Phase 7 — FastAPI endpoint: wire phases 1-6 behind POST /chat, including the
            bypass/mock path.
  Phase 8 — Node gateway: the proxy route/controller/service in the existing
            Node app, with auth, timeout, and error translation across the
            process boundary.
  Phase 9 — Client integration: chat UI panel + hooks, calling the Node proxy.
  Phase 10 — Production concerns: conversation length limits / summarizing old
             turns instead of resending full history, streaming responses,
             cost/latency tracking per turn, what happens when the Python
             service is unreachable, basic tests on both sides.

Start by confirming the feature choice and Phase 0's framing with me, then proceed
phase by phase — don't jump ahead to implementation before I've agreed each phase's
"problem" framing makes sense.
```

## Part 2 — LangGraph upgrade (do this only after Part 1 above is working)

Once Phases 0–10 are done and the chain+memory version of the Conversational Style
Assistant works end to end, come back and paste this second prompt to upgrade its
internal engine to LangGraph. Don't start this before Part 1 is confirmed working —
LangGraph's value only makes sense in contrast to the plain-chain version you'll
have just built.

```
Now I want to learn LangGraph by upgrading the Conversational Style Assistant's
internals (python-style-assistant/) from a plain LangChain chain+memory into a
LangGraph graph — same feature, same FastAPI endpoint, same Node proxy, new
orchestration engine underneath.

WHY THIS, WHY NOW:
The chain-based version can only do one thing per turn: take history in, produce
one response out. It has no way to express "this request is ambiguous, ask a
follow-up before finalizing" as a real branch, or "the model's output failed
Pydantic validation, try generating again" as a real loop — today those would
have to be hand-rolled if/retry logic bolted onto the chain, which is exactly
the kind of ad-hoc control flow LangGraph exists to replace with an explicit,
inspectable graph. Show me the chain version hitting this limitation concretely
before introducing any LangGraph code.

HOW I WANT TO BE TAUGHT (same as Part 1):
- Problem -> solution narration per phase, before writing the code.
- FAQ-style comment blocks above every new LangGraph concept (why it exists,
  what breaks without it, a "what if this node/edge fails" Q&A).
- Phase-wise commits.
- Explicitly contrast each new piece against the Part 1 chain version it's
  replacing — that comparison is the actual lesson.

GROUNDING / CONSTRAINTS:
- Same directory, python-style-assistant/ — this is an internal refactor of
  that service, not a new service. Add langgraph to its requirements.txt.
- The FastAPI endpoint's request/response shape to the Node proxy should stay
  compatible unless a phase explicitly decides otherwise (e.g. if you add a
  "need clarification" response type, that's a deliberate, called-out change
  to the Node gateway too, not an accidental break).
- Keep the Part 1 chain-based code around (e.g. behind a feature flag or in a
  clearly-separated module) until the graph version is confirmed working, so
  there's always a working fallback and a direct before/after to compare.
- Do not touch the RAG track (server/rag.learn.md) or the legacy CRUD demo.

PROPOSED PHASES (confirm/adjust before starting):
  Phase 11 — Why a graph: concretely hit the chain version's limitation (no
             real branch for "ask a clarifying question," no real retry loop
             for failed parsing) to motivate LangGraph before writing any of
             it.
  Phase 12 — State schema: define the shared, typed state (conversation
             history, latest parsed draft, retry count) that flows between
             graph nodes. Problem: nodes need a common place to read/write
             state instead of passing ad hoc arguments.
  Phase 13 — Nodes: turn the existing "call model" and "parse output" chain
             steps into graph node functions. Problem: steps need to become
             independently addressable/routable units, not one fused chain.
  Phase 14 — Conditional edges: route to an "ask_clarifying_question" node vs.
             a "finalize" node based on state. Problem: a chain can't express
             "different next step depending on the result" — a graph can.
  Phase 15 — Cycles/retry: loop back to the generation node (up to a retry
             limit) when structured-output parsing fails. Problem: chains have
             no way to say "try this step again"; graphs do, explicitly.
  Phase 16 — Persistence/checkpointing: use LangGraph's checkpointer so the
             graph's state survives between HTTP requests (each chat turn is
             a new FastAPI request, so state can't just live in memory).
  Phase 17 — (stretch) Human-in-the-loop: an interrupt point before finalizing
             so a manual "confirm" step can review the recommendation first.
             Problem: not every decision should be fully automated.
  Phase 18 — Swap the FastAPI endpoint over to the graph, confirm the Node
             gateway and client still work (or deliberately update them if the
             response shape changed), then remove/retire the Part 1 chain code.
  Phase 19 — Production concerns: hard limits on retries/cycles to prevent
             infinite loops, per-node observability (which node ran, why,
             how long), cost of multiple node calls per turn vs. one chain
             call, basic tests for each branch.

Start by confirming Phase 11's framing — show me the chain version failing in a
way only a graph fixes — before writing any LangGraph code.
```
