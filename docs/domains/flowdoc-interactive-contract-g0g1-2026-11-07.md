# Interactive layout G0/G1 contract and corpus lock

## Authority Boundary

Owner: Project Control; role: Planning Partner / Cross-Repo Boundary Reviewer.
This is the shared contract candidate authorized by the owner on 2026-11-07,
following `flowdoc-interactive-layout-foundation-plan-2026-11-07.md`.
It specifies future behavior, not current runtime or release readiness.
Core owns executable fixture/contract checks; frontend will consume this same
contract. Service has no change in this slice. Single-room execution IDs: N/A.

Scope: G0 corpus/limits/budgets and G1 identity/revision/coverage/print contract.
Forbidden: changing layout/shaping algorithms, the release checkout, the running
frontend, persisted schema, Service, DOCUMENT_MAP or system-map claims.
Risk: routine; size: medium. Proof: source-backed corpus, affected Core tests,
contract-negative tests, build, one final review. Document budget: this contract
and a bounded update to the existing plan. No synthetic Work records.

Core candidate worktree:
`C:/Users/nekot/Documents/GitHub/flowdoc-core-worktrees/interactive-contract-g0g1`
branch `codex/interactive-contract-g0g1`, base
`77b69bc974605284be8f67e741fb95609030aaba` (0.5.5).
Contract candidate commit: `ec6ce6c` (local only, not merged into release).
Types: `src/interactive/contracts.ts`; not exported by the public entrypoint.
Oracles/manifests: `contracts/interactive-*.{mjs,json}`.
These files specify and test the proposed protocol; they do not implement it.

## Actual definitions and restrictions

| Element | Current source / locked cases |
| --- | --- |
| Section definition and occurrence | `template/types.ts`, `data/prepareAssembly.ts`; repeated definition with distinct instanceKey, blank/authored, cover, portrait/landscape, 1–2,001 instances |
| Area and Format | `template/areas.ts`, `tests/template/areas.test.ts`; Area placement, ownerAreaId, mixed Format keys, empty Area, wrong owner, duplicate placement, nested Area rejection |
| Binding scopes | global, section, header, footer, local, group, item; row repeats from global/section/local, member repeat from group, cell repeats, duplicate and empty members |
| Table | merged cells, row/column spans, allowBreak, header repeat; group keepStart/labels; current restrictions from `mergedTable`, `cellContent`, `cellRepeats` tests remain required |
| Layout constraints | Format auto/fixed height, fixed text, ending Area at bottom, page bands/modes/columns, lines, images, URL/reference, contents and numbering |
| Page fields | current/total in page bands; body/Format placement rejected. A type union alone does not authorize a UI placement |
| Text | Thai words/unbroken/combining marks, mixed Latin/numbers/emoji, whitespace; 0, 1, 256, 1,024, 4,096, 16,384, 65,536 UTF-16 units; illegal controls/lone surrogate rejected |

The deterministic corpus is generated from Core's non-UAT grammar helpers.
`tests/interactive/corpus.ts` currently contains **93 cases**, plus one lock test.
The lock records input/expectation SHA-256 and complete validation/composition
result SHA-256, including issue codes/paths and provenance. Changing a helper
cannot silently change a baseline. This does not hash native page geometry.
UAT remains a separate regression, not the grammar or feature authority.

Limits are lane-specific: template/request Sections <=2,000; binding expansion
<=100,000 identities. Task streaming separately defaults to 256 KiB per record,
100,000 records, 10,000 images, 50,000 expanded nodes and 2,000 pages. Do not apply
streaming-only limits to every editor request. `validateValues` has no text-length
ceiling: 65,536 is a test point, not a product cap. Body unknown variables may be
ignored with warnings, while band unknown fields and prepared-data extras have
stricter rules. Future adapters must preserve these distinctions, not normalize
all errors to the same result. Unsupported nested tables/Area placement must be
rejected according to existing validation; do not infer support from JSON shape.

## Protocol v1

**Two drafts:** `definition` is only document structure/variable declarations;
`data` is the generation request. `Patch.kind` is exactly definition or data.
One transaction cannot mix them. Operations address registered target keys:
replace-text, set-value, insert, move, delete. Domain membership is checked by
Core against the target registry, not trusted from a client string.

**Three identities:** a definition target includes its Section/Area/Format/node
ancestry (node IDs are not globally unique); a value target addresses one input
location; a renderOccurrenceKey distinguishes multiple presentations of that
same value. Page fragments carry their own disposable fragmentKey and map back
to the value and render occurrence plus `[from,to)` offsets. Pages/row indices
and equal text must never define identity. Existing SourceEntry indices remain
provenance only. Moving an occurrence preserves its keys and changes its JSON
Pointer. Insert creates a session-unique key; delete removes mappings. Undo is
frontend-owned and must restore with explicit identity remapping; a newly reused
array position must never inherit the removed owner's selection. No identity
metadata is inserted into persisted template/data schema.

**Text and selection:** offsets are UTF-16, half-open ranges, measured against
the base revision. Operations must not split surrogate pairs; no implicit NFC
normalization. Grapheme/cluster mapping comes from the pinned text runtime.
Selection additionally identifies the render occurrence and before/after
affinity; it is remapped through every accepted transaction. Editing inside a
Thai word can change surrounding shaping; one character is not one glyph.
IME preedit remains host-local; commit enters history as one transaction.

**Atomic revision:** accepted patch increments revision exactly once. Same
transactionId and identical canonical payload returns the original reply,
even after later revisions; changed payload returns TRANSACTION_REUSE. New
transaction on a stale base returns STALE_REVISION. Invalid operations, gone
targets and wrong domain do not mutate either draft. A structurally valid
operation may produce an invalid document draft: acknowledge the raw draft,
advance revision, return precise issues and layoutability=invalid-draft. Keep
it editable; no invented exact geometry and no print. Repair creates a new
revision. Frontend retains its draft and unacknowledged log across worker loss;
reopened sessions get new session IDs and explicit binding/selection mapping.

**Version and resources:** open negotiates protocol, node model, required feature
capabilities and limits, then validates exact engine/runtime/font/image hashes.
Do not silently downgrade an unsupported feature or font and call it exact.
Manifest hash is SHA-256 of canonical JSON with resources sorted by kind/id;
reject duplicate kind/id pairs. Definition/data hashes use Core canonical JSON.
Resource change opens a new session; previous results cannot enter it.
Existing Engine image-omission warnings remain explicit outcomes; absence of an
optional image must not silently become a new fatal policy. The native resource
lock pins eight actual files, including Sarabun fonts/license and text binaries,
verified from the release checkout. WASM byte/artifact parity is still pending.

**Layout:** result identity includes protocol/session/revision/job/engine/resource.
All must match the active request. `partial` coverage has exact page indices
below its pending frontier; estimates are explicitly marked. `complete` needs
every page exactly once and no pending frontier. Patch payload names changed
and removed pages, page extents and text-fragment mappings. Partial completeness
does not authorize final totals/TOC/print. Invalid/cancelled/failed results carry
no new exact geometry. Old pictures may remain visibly stale but cannot own new
input or be reported as exact. No browser-based alternative pagination.

**Print/export:** finalize pins immutable definition/data/resource hashes and a
complete revision. Editing r+1 cannot alter a snapshot of r. Print includes all
requested pages, even those not mounted; it is not a print of the visible DOM.
For v1 the snapshot carries the full ordered `pages` array, not merely page
deltas; its definition/data hashes must equal independently hashed draft bytes
at that revision. Payload arrays are mandatory; cancellation cannot carry new
geometry. Native comparison still checks glyphs and full page semantics, beyond
the envelope oracle's structural checks.
No PDF.js intermediary. Core remains responsible for full output.

## Test and budget lock

`interactive-acceptance-v1.json` records the actual reference CPU/RAM/Node,
limits, counters and budgets. Targets are not measured PASS:

| Workload profile (both bounds must fit) | Full settle | Total JS + WASM budget |
| --- | --- | --- |
| <=10 Section instances, <=4,096 text units | 2 s | 256 MiB |
| <=100, <=16,384 | 5 s | 512 MiB |
| <=300, <=65,536 | 15 s | 1 GiB |
| <=2,000, <=65,536 | 60 s | 1 GiB |

These are initial product acceptance targets frozen before optimization, not
estimates inferred from section count. Actual pages must be measured separately;
1/2/10/100/300/1,000 page native fixtures remain a runtime gate. Cold and warm
runs both count. Full settle includes composition through global fields and
delivery. An external watchdog terminates an over-budget job and records FAIL;
it never drops the case. Source inputs, JS heap, WASM memory, buffers and retained
revisions all count toward total; record components without double-counting
WASM buffers. Cache ceiling 64 MiB is within total, not extra.

Active input/paint deadlines remain 16/50 ms draft p95/p99 and 50/100 ms exact
viewport p95/p99, including browser paint. Cancel <=50 ms, chunk target 8 ms,
one active plus one pending job. Visible pages + two total overscan pages + one
pinned active fragment; never pin an entire long cell. Real 4-core/8-GiB tests,
10/20 events/s for two minutes, 30-minute soak and physical IME/print remain
mandatory future evidence. CPU throttling does not stand in for that machine.

The 12 required edit traces in `interactive-scenarios-v1.json` lock reorder,
owner isolation, shared Format fanout, idempotence, invalid repair, Thai/IME,
long-cell pagination, cancellation/restart, resources, totals and snapshot
isolation. `check-session-gate.mjs` provides executable assertions for duplicate
reorder/edit, retry/stale/wrong-domain and finalize through a real-session test
adapter. Other traces still need their runtime/host drivers; the scenario list
is not counted as executed proof. Running this gate without an adapter fails
explicitly. Never substitute a second reference session implementation for Core.

## Execution ledger and acceptance boundaries

- Task G0: generated corpus and baseline locks; targeted validation/composition
  checks pass. Existing frontend failure remains 22,086 ms for 4,096 units and
  318 ms to append after 1,024. Synthetic native/WASM baseline remains pending.
- Task G1: specification types and executable envelope/patch/snapshot oracles;
  runtime conformance is intentionally not PASS without a Core session adapter.
- Ruling: keep the shared contract here and the executable candidate in Core;
  do not change the live frontend before session APIs exist. Cost if wrong:
  transport adapter needs adjustment when the actual host is introduced.
- Ruling: use a manual isolated Core worktree after managed creation remained
  pending; preserve the source/release and any independently created checkout.
  The unused managed checkout later completed clean at the same base; the app
  refused to archive it as a primary checkout, so it is retained unchanged.
- Ruling: retain existing test helpers as grammar, freeze generated inputs and
  semantic results rather than copy them. Cost: deliberate helper changes need
  corpus review/relock.
- No G2 algorithm changes, root API export, package-release, frontend readiness
  or system-map promotion in this slice. Native parity, physical input and full
  performance acceptance remain open. G0/G1 **contract artifacts** can be reviewed
  now; end-to-end gates cannot be called complete from these checks.
- Final review found missing payload validation and hashes not tied to finalized
  content. Regression tests reproduced both; one fix pass now requires complete
  snapshot pages, rejects non-layout geometry and compares independently hashed
  draft contents. No review findings were deferred.
- Final verification: Core build PASS; 82 affected test files / 967 tests PASS,
  including 93 corpus cases + lock and 41 protocol checks. Eight native resource
  file hashes verified. Session runtime gate exits 1 as expected with no adapter.
  Candidate source hashes and results: `contracts/verification-v1.json` at
  `ec6ce6c`. This is bounded verification, not a complete product-suite run.

Reproduce in the candidate worktree: `npm run build`; `npx vitest run
tests/interactive tests/template tests/data tests/binding tests/composition
tests/layout`. Verification must not set FLOWDOC_UPDATE_CORPUS. Explicit lock
regeneration is an implementation action, requires diff review and a new clean
verification run. `node contracts/check-session-gate.mjs` without an adapter
must exit 1, not skip or pass.
