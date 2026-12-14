# Tool/Function-Calling Learning Plan — "Catalog & Session Tool Agent"

Independent of rag.learn.md and langchain.learn.md — different feature, own files, no shared
code. Hand-rolled against Claude's Messages API directly (no LangChain/LangGraph) — same
"learn it raw first" pattern as the RAG track, so you see the actual mechanics before any
framework (including MCP, see mcp.learn.md) wraps them.
Paste this whole file as the first message of the session where you want to start this.

```
I want to learn tool/function-calling — the core "agentic" primitive: a model
deciding WHEN and WHICH function to call, instead of me hard-coding every step —
by building a third, independent feature in this repo (ai-personlisation).
Separate from server/rag.learn.md and server/langchain.learn.md. Do not open,
import, or modify those tracks' files.

WHY HAND-ROLLED, NOT A FRAMEWORK:
Same reasoning as the RAG track: learn the raw mechanics against Claude's actual
Messages API (tool_use / tool_result content blocks) before any framework (not
LangChain, and not MCP — see server/mcp.learn.md, which is a deliberate later
contrast to this track) hides the loop. This is JS/Node, inside the existing
server — unlike the Python tracks, there's no new language to learn here, so the
focus stays entirely on the tool-calling mechanics themselves.

THE FEATURE: "Catalog & Session Tool Agent"
A natural-language query endpoint where Claude answers by calling real,
read-only internal functions instead of guessing:
  "What products support wrapper templates?"      -> calls a tool that lists them
  "Is session <id> done generating yet?"           -> calls a tool that checks it
  "What generation modes are available?"           -> calls a tool that lists them
The point isn't the specific questions — it's watching the model decide to call
a tool, seeing the tool actually execute server-side, and seeing the model use
the REAL result (not a hallucinated one) to answer.

Confirm this is still the right vehicle before building.

HOW I WANT TO BE TAUGHT (same pattern as the other tracks):
- Problem -> solution narration per phase, before writing the code.
- FAQ-style comment blocks above every new concept — why it exists, what
  breaks without it, a "what if this tool call fails / what's the fallback"
  Q&A for each.
- Phase-wise commits, one concern per commit.
- Call out explicitly, in Phase 0, what the model does WITHOUT tools (it
  guesses/hallucinates an answer) before giving it any — that failure is the
  whole motivation.

GROUNDING / CONSTRAINTS:
- New, independent files only, following the existing routes -> controllers ->
  services -> repositories layering: server/routes/toolAgent.js,
  server/controllers/toolAgentController.js, server/services/toolAgentService.js.
- New dependency: @anthropic-ai/sdk (direct Claude Messages API client) — flag
  this as a new dependency before installing, same as BFL/HF were flagged.
- Tools wrap EXISTING read-only functions by calling them, not duplicating
  their logic: session status via the existing sessionRepository, the wrapper
  template catalog via imageCompositeService.listRegions() (same data
  wrapperTemplateController already exposes publicly), the generation-mode
  list mirroring server/constants/aiJobs.js's AI_JOB_TYPES.
- READ-ONLY ONLY. This track must never let the model trigger a generation job,
  write to a session, or mutate anything — that's a deliberate safety boundary,
  not a limitation to "fix" later. If a future track wants a write-capable tool,
  that's a new, explicit decision, not an extension of this one.
- Validate/allowlist every tool argument before executing it (e.g. a sessionId
  must look like a real Mongo ObjectId before you query with it) — tool
  arguments come from the model's interpretation of user text, so treat them
  as untrusted input, same as any other request body.
- Bound the tool-calling loop with a max-iterations limit so a confused model
  can't loop indefinitely.
- Dev-cost control: same bypass-mode idea as config.bypassAi — a mock mode that
  returns a canned tool_use response so the full loop is exercisable without a
  real Claude call.
- Do NOT touch the legacy CRUD demo, or anything inside the RAG/LangChain/
  LangGraph tracks' files.

PROPOSED PHASES (confirm/adjust before starting):
  Phase 0 — Why tools at all: ask Claude "is session <id> done generating yet?"
            with NO tools available and show it has to guess/hallucinate —
            there's no way for it to know. This concrete failure motivates
            giving it a real, callable function.
  Phase 1 — Tool schemas: define 2-3 tool definitions (name, description, JSON
            input schema) for the read-only functions above. Problem: the
            model can't call something it has no described interface for.
  Phase 2 — Detecting a tool call: send the user message + tool defs to the
            Messages API, recognize a tool_use block in the response instead
            of a plain text answer. Problem: need to tell "the model wants to
            act" apart from "the model is just answering."
  Phase 3 — Executing + reporting back: run the actual tool function
            server-side with the model-chosen arguments, send a tool_result
            block back to Claude in a follow-up call, get the final answer.
            Problem: a tool "decision" isn't useful until it's actually
            executed and the model has seen the real result.
  Phase 4 — The loop: handle a turn needing more than one tool call (call tool
            A, see result, decide to call tool B, then answer), bounded by the
            max-iterations safety limit. Problem: one tool call isn't always
            enough to answer a real question.
  Phase 5 — Safety boundaries: argument validation/allowlisting, read-only
            enforcement, timeout/rate-limit on the loop. Problem: letting a
            model trigger server-side code is a new trust boundary that
            nothing else in this app has had to handle.
  Phase 6 — API layer: wire into routes/controllers/services, with the
            bypass/mock path.
  Phase 7 — (optional) Client integration: a small "ask about your session"
            UI, separate from the main wizard.
  Phase 8 — Production concerns: log every tool call with its arguments and
            result (auditability), cost of multi-call loops, and note
            explicitly what this sets up for later — this exact pattern is
            what server/mcp.learn.md standardizes, and what a multi-agent
            supervisor (server/multi-agent.learn.md) would call as a sub-agent.

Start by confirming the feature choice and Phase 0's framing with me, then proceed
phase by phase.
```
