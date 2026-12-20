# MCP (Model Context Protocol) Learning Plan — "This App as an MCP Server"

Independent of rag.learn.md, langchain.learn.md, and tool-calling.learn.md — different
feature, own files, no shared code. Do this AFTER server/tool-calling.learn.md — it's a
deliberate contrast to that track, not a replacement, and the contrast is the lesson.
Paste this whole file as the first message of the session where you want to start this.

```
I want to learn MCP (Model Context Protocol) by exposing some of this app's
read-only capabilities as a real MCP server — separate from
server/tool-calling.learn.md, server/rag.learn.md, and server/langchain.learn.md.
Do not open, import, or modify those tracks' files.

WHY THIS, AND WHY AFTER TOOL-CALLING, NOT INSTEAD OF IT:
server/tool-calling.learn.md taught the raw mechanics: hand-write the loop
against Claude's specific Messages API shape (tool_use/tool_result blocks).
That works, but only for code I wrote that knows Anthropic's exact API. Show
me that limitation concretely first: if I wanted Claude Desktop, Claude Code
itself, or some other vendor's agent to use the SAME tools, I'd have to
rewrite the integration for each one. MCP exists to standardize "here are my
tools, here's how to call them" so any compliant client can use them
unchanged. That contrast — hand-rolled loop vs. standardized protocol — is the
actual lesson, not the specific tools being exposed.

THE FEATURE: an MCP server exposing the SAME kind of read-only capabilities as
the tool-calling track (list wrapper templates, check a session's status, list
generation modes) — but through the MCP SDK's primitives (tools, maybe
resources) instead of a hand-written API loop, connectable from real MCP
clients like Claude Code.

Confirm this is still the right vehicle before building.

HOW I WANT TO BE TAUGHT (same pattern as the other tracks):
- Problem -> solution narration per phase, before writing the code.
- FAQ-style comment blocks above every new MCP concept (tools vs. resources,
  transports, etc.) — why it exists, what breaks without it, a "what if the
  client disconnects / what's the fallback" Q&A where relevant.
- Phase-wise commits, one concern per commit — and get Phase 1's bare server
  actually connected to a real client (Claude Code) before adding any tools,
  so there's a concrete "it's alive" milestone early.
- Explicitly contrast each new MCP primitive against the equivalent hand-
  rolled piece from the tool-calling track.

GROUNDING / CONSTRAINTS:
- New, independent top-level directory: mcp-server/ at the repo root, sibling
  to client/, server/, and python-style-assistant/ — its own package.json,
  since an MCP server is typically its own process/entry point (stdio or
  HTTP/SSE transport), not something mounted inside the Express app.
- New dependency: @modelcontextprotocol/sdk, in mcp-server/'s own
  package.json — flag before installing.
- Tools wrap the SAME underlying read-only internal functions the
  tool-calling track wraps (session status, wrapper template catalog,
  generation-mode list) — either by importing/calling those same service
  functions if mcp-server/ runs in-process with the Node app, or by calling
  the Node app's existing HTTP endpoints if it runs as a fully separate
  process. Decide and justify which when we get there — don't default to
  duplicating the logic.
- READ-ONLY ONLY, same safety boundary as the tool-calling track — no write/
  mutate/generate tools in this track.
- Do NOT touch the legacy CRUD demo, or anything inside the RAG/LangChain/
  LangGraph/tool-calling tracks' files.

PROPOSED PHASES (confirm/adjust before starting):
  Phase 0 — Why a protocol, not just more hand-rolled tool-calling: concretely
            show the "rewrite per client/vendor" problem the tool-calling
            track's approach has, to motivate MCP before writing any of it.
  Phase 1 — Bare server: a minimal MCP server with zero tools, stdio
            transport, connected to a real MCP client (Claude Code itself) to
            prove the wiring works. Problem: nothing to build on top of
            without a running, connectable server first.
  Phase 2 — Tools primitive: register the same 2-3 read-only tools from the
            tool-calling track using MCP's tool definition format (name,
            description, input schema, handler). Contrast this registration
            call directly against that track's hand-written tool_use loop.
  Phase 3 — Resources primitive: expose one read-only thing (e.g. the wrapper
            template catalog) as an MCP "resource" instead of a "tool" —
            teaches the tools-vs-resources distinction MCP makes that raw
            tool-calling doesn't have.
  Phase 4 — Transport: add an HTTP/SSE transport option alongside stdio.
            Problem: stdio only works for a local subprocess; a production
            MCP server often needs to be reachable over a network.
  Phase 5 — Closing the loop: have the Node app (or the tool-calling track's
            service) act as an MCP CLIENT consuming this server's tools,
            instead of calling the underlying functions in-process — shows
            both sides of the protocol.
  Phase 6 — Production concerns: auth for a network-reachable server, per-
            client tool allowlisting, logging/observability, versioning tool
            schemas as they change.

Start by confirming the feature choice and Phase 0's framing with me, then proceed
phase by phase.
```
