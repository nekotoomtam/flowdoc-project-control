# FlowDoc Interactive Layout Foundation Implementation Plan

> For agentic workers: use `superpowers:executing-plans` only after implementation is authorized. This document does not dispatch work or authorize product changes.

**Goal:** พิมพ์และแก้โครง/ข้อมูลเอกสารยาวได้โดยไม่บล็อกการใช้งาน และใช้กติกาจัดหน้าเดียวกับ Engine ตั้งแต่หน้าที่กำลังแก้จนถึงผลพิมพ์ครบชุด

**Architecture:** Core เป็นเจ้าของนิยามเอกสาร การผูกข้อมูล การวัดข้อความ และผลจัดหน้าที่ทำต่อจากสถานะเดิมได้ หน้าบ้านเป็นเจ้าของ draft, input, selection, undo และการแสดงผล โดยเรียก Core ผ่าน Worker ที่แบ่ง/ยกเลิกงานได้ หน้าบ้านไม่สร้างกติกาตัดหน้าอีกชุด

**Tech Stack:** Core TypeScript layout + Rust text runtime สำหรับ native/WASM; frontend TypeScript + Web Worker; ProseMirror เป็น candidate สำหรับ text-input adapter ไม่ใช่เจ้าของ document schema หรือ pagination

**Spec:** ความต้องการในส่วน 1 ของเอกสารนี้และคำขอเจ้าของวันที่ 2026-11-07

## Authority Boundary และขอบเขตรอบนี้

- Owner: FlowDoc Project Control; role: Planning Partner / Cross-Repo Boundary Reviewer
- Status: **PROPOSED — แผนยังไม่ใช่ implementation หรือหลักฐานว่าระบบพร้อม**
- Explicit request: วางฐานใหม่ แบ่ง Core/หน้าบ้าน และกำหนดวิธีพิสูจน์ long-input/many-page responsiveness กับ Engine parity
- Single-room planning; Work/Phase/Checklist execution IDs: not applicable; ไม่เปิดรอบเก่ากลับมาทำงาน
- Allowed now: เอกสารแผนหนึ่งไฟล์ใน Project Control; อ่านหลักฐานและ source ที่เกี่ยวข้อง
- Implementation owners proposed: `flowdoc-core`, `flowdoc-fontend`; `flowdoc-service` เฉพาะการรับ package/version หรือ transport ที่พิสูจน์ว่าจำเป็นภายหลัง
- Work size ของรอบเขียนแผน: medium; risk: routine; ความเสี่ยง correctness ของ implementation อยู่ใน gates ด้านล่าง
- Evidence target ของแผน: ครอบคลุม owner, contracts, failure modes, phases และ acceptance; ไม่ลงทะเบียนเป็น product Evidence
- Proof budget: ตรวจเส้นทาง/ข้ออ้างในแผนกับ source และผลทดลอง, ตรวจ diff/โครงสร้างเอกสาร; ไม่รัน product suite เพื่อรับรองแผน
- Document budget: 1; ไม่แก้ DOCUMENT_MAP, system map, registry หรือสถานะ release
- Current Truth Snapshot ที่อ่านมี generatedAt 2026-10-04 และบริบท Editor รุ่นเก่า จึงไม่ใช้รับรอง runtime รุ่นนี้; ใช้ explicit request และหลักฐานที่ระบุ commit
- โมเดลรอบนี้ใช้ host session ที่มีอยู่ ไม่ส่งงานให้ agent อื่น; model/รอบ implementation ต้องเลือกใหม่เมื่อเปิดงานจริง

## 1. ข้อกำหนดที่ล็อกไว้

1. แยก **โครงนิยาม** ออกจาก **ข้อมูลที่นำมาลอง/ใช้สร้างเอกสาร** อย่างชัดเจน การแก้ค่าตัวแปรต้องไม่เปลี่ยน Format และการแก้ Format ต้องมีผลตามขอบเขตนิยามจริง
2. Section, Area, Format, node/field และ occurrence ที่เกิดจากข้อมูลเป็นคนละ identity; หน้าเป็นผลลัพธ์ ไม่ใช่เจ้าของข้อมูล
3. พิมพ์บนกระดาษเสมือนได้ รวมเซลล์ที่แบ่งข้ามหน้า; ไม่เพิ่ม PDF.js หรือ viewer เป็นทางผ่านการแก้ไข
4. จำนวนหน้าขึ้นกับข้อมูลจริง; 300 หน้าเป็นกรณีทดสอบหนึ่ง ไม่ใช่ข้อกำหนดว่าทุกเอกสารต้องมี 300 หน้า
5. Engine เป็นเจ้าของ line breaks, row splits, pagination, fonts และหน่วยวัด หน้าบ้านห้ามใช้ browser wrap อีกชุดแล้วเรียกว่าเท่ากับ Engine
6. การแสดง text ที่รับแล้วแต่ยังไม่ได้จัดหน้า, active viewport ที่ถูกต้อง, และเอกสารที่จัดครบทุกหน้า เป็นสถานะคนละอย่าง ต้องวัดแยกกัน
7. ผลจาก spike `6d31865` ยัง **FAIL long-input usability**; การผ่านชุด 224 ตัวอักษรไม่ยกเลิกข้อเท็จจริงนี้
8. ไม่แก้ release branch ระหว่าง implementation; package/browser/native version และ resource hashes ต้องตรวจได้

## 2. หลักฐานและต้นทุนที่ต้องแก้

อ้างอิง [long-input review](../../../flowdoc-fontend/experiments/long-input-review.json) ที่บันทึกโดย frontend commit `1b0bca6` สำหรับ candidate `6d31865`:

| การกระทำที่วัด | ผล |
| --- | --- |
| เติม 1 ตัวต่อจากเซลล์ที่มี 1,024 ตัวอยู่แล้ว | 318 ms; 93 shape calls; ส่งข้อความเข้า shaper รวม 26,027 ตัว |
| แทนค่าด้วยข้อความซ้ำ 4,096 ตัว | ประมาณ 22.1 s; main-thread heartbeat ถูกบล็อกใกล้เคียงกัน |
| กรณี 8,192 ตัว | ถูกตัดโดย watchdog ของการทดลอง; ไม่มีผลเวลาสำเร็จให้กล่าวอ้าง |

Source ที่ตรวจ: frontend `src/main.ts`, `src/binding.mjs`, `src/local-layout.mjs`; Core release `77b69bc974605284be8f67e741fb95609030aaba`, โดยเฉพาะ `src/layout/measureText.ts`, `src/runtime/textRuntime.ts`, `src/layout/documentFlow.ts` และ `src/pdf/drawContract.ts`.

- หน้าบ้านเดินทุกแถวและ clone request ทั้งชุดซ้ำต่อแถว แม้แก้เพียงค่าเดียว
- ทุก edit ทำ full document layout บน main thread; `async`/`queueMicrotask` ไม่ได้แยก synchronous WASM ออกจาก UI
- line fitting ลอง shape prefix/ข้อความส่วนที่เหลือซ้ำ; decode cluster และ JSON serialization มีต้นทุนเพิ่ม ต้อง profile แยก ไม่เหมารวมว่าเป็น Rust ทั้งหมด
- สร้าง decorations และ composition mirror ครบทุกบรรทัด แม้ไม่อยู่ใน viewport
- source map ปัจจุบันมี index ของ entry/group/item; index เหล่านี้ไม่ใช่ stable identity เมื่อมี insert/move/delete

## 3. แบ่งความรับผิดชอบ

| ส่วน | Core | หน้าบ้าน |
| --- | --- | --- |
| นิยาม/ข้อมูล | validate schema, binding semantics, resolve affected occurrences | เก็บ draft นิยามและ draft ข้อมูลแยกกัน; ส่ง operation ที่ตรงชนิด |
| เจ้าของค่าที่แก้ | คืน provenance และ session occurrence identity ที่ map กลับ input ได้ | รักษา selection/history ด้วย identity+offset; ไม่ผูกกับ page/DOM/index ล้วน |
| ข้อความ | segmentation, shaping, metrics, fitting และ safe recomputation boundaries | รับ keyboard/IME/paste; ส่ง text operation; ไม่คิด widths/breaks เอง |
| ตาราง/หน้า | cell/row/group constraints, split, bands, repeats, numbering | วาดผลตาม geometry; mount/unmount ส่วนที่มองเห็น |
| งานเบื้องหลัง | resumable layout job, dirty regions, checkpoints, bounded caches | Worker lifecycle, priority, revision queue, cancellation transport |
| Undo/Redo | validate/re-resolve operation และคืน identity mapping | เจ้าของประวัติการแก้เพียงชุดเดียว; รวม IME เป็นหนึ่งการแก้ |
| Export/print | คำนวณ full result ของ revision/resources ที่ระบุด้วย kernel เดียวกัน | สั่งพิมพ์จาก snapshot ที่ครบและตรง revision; ไม่พิมพ์เฉพาะ DOM ที่ mount |
| Service | บริโภค Core version ที่ผ่าน gates; persist/transport ตามขอบเขตเดิม | ไม่เพิ่ม Service API เพื่อแก้อาการ UI ค้างโดยไม่มีเหตุจำเป็น |

**Core ไม่มี DOM, ProseMirror, HTTP หรือ Worker dependency**; Core เปิด cooperative job interface ส่วน host เลือกว่าจะรันใน Worker/native process หรือ export job.

## 4. Contract ที่ต้องตกลงก่อน implementation

ชื่อด้านล่างเป็น proposed API ไม่ใช่ความสามารถที่ Core มีแล้ว:

- `openLayoutSession(definition, data, resourceManifest, capabilities)` คืน session/version และ binding index; ไม่บังคับ migrate persisted schema เพื่อใส่ session metadata
- `applyPatch(session, baseRevision, transactionId, operations)` รับ **DefinitionPatch** หรือ **DataPatch**, คืน revision, validation issues, identity remapping และ invalidation scope
- operation ระบุ target identity และ text range/value; bulk paste เป็นหนึ่ง transaction ที่แบ่งการประมวลผลได้ ไม่ copy ทั้ง request ต่อแถว
- identity ฝั่งนิยามอ้าง canonical Section/Area/Format/node IDs; occurrence เป็น stable session key พร้อม mapping กลับ input path ที่ revision นั้น การ reorder ต้องส่ง mapping ไม่ derive identity ใหม่จากตำแหน่ง
- selection anchor: `(targetKey, textOffset, affinity)` พร้อม text offset/grapheme policy ชัดเจน; bookmark ต้อง remap ผ่าน insert/delete/undo ก่อนนำ layout ใหม่มาแสดง
- `advanceLayout(job, budget)` คืน progress/viewport patch/checkpoint หรือ complete; ตรวจ cancellation ที่ safe boundary รวมในงานวัดข้อความ ไม่รอจน full document จบ
- result envelope: `sessionId, inputRevision, jobId, engineVersion, resourceHash, coverage, changedRegions, pageExtents, issues, complete`
- coverage แยก active viewport ที่ exact แล้วจาก downstream ที่ยัง pending; ห้ามเอา geometry revision เก่ามาผูกกับข้อมูลใหม่แล้วประกาศว่า exact
- patch acceptance ต้องตรวจ session/revision/resource hash ครบ; stale job ห้ามเปลี่ยน caret, dirty state, Undo หรือ persisted data
- `finalizeSnapshot(revision)` ใช้ full layout/export ของ snapshot immutable; การพิมพ์ต้องรอ snapshot นั้นครบ ไม่ถือว่า viewport ตรงแล้วทั้งเล่มตรง

**กรณี invalid/empty draft:** UI ต้องยังแก้ต่อและบอกตำแหน่งปัญหาได้ Core ต้องระบุว่า state ใด layout ได้/ไม่ได้ และ placeholder ใดมี metric ตามสัญญา ห้าม frontend สร้าง page geometry ปลอมเพื่อกลบ validation failure.

## 5. สิ่งที่ต้องแก้ใน Core

### C1 — text measurement ที่ต้นทุนมีขอบเขต

- แยก segmentation, shaping, line fit, cluster mapping และ transport allocation เป็นตัวนับ/trace ที่ตรวจได้
- เก็บผลเป็น measured runs/clusters พร้อม source offsets และ prefix metrics ที่ใช้ซ้ำได้; ไม่ serialize/decode suffix ยาวเดิมซ้ำทุกบรรทัด
- cache key ต้องรวมข้อความ/บริบทที่มีผล, font hash, features, language/script, size และ runtime version; จำกัดทั้ง bytes และ entries
- safe invalidation ต้องคำนึงถึง combining marks, ligatures/kerning, segmentation context และ edit ใกล้ขอบคำ ไม่สมมติว่าแก้หนึ่งตัวกระทบหนึ่ง glyph
- เลือก boundary จาก metrics ที่พิสูจน์ได้ แล้ว reshape ขอบบรรทัดตามความจำเป็นเพื่อคงผลเดิม; **ไม่ใช้ binary search โดยสมมติว่า shaped width monotonic และไม่กำหนดจำนวนตัวอักษรตายตัวเพื่อเลี่ยงข้อความยาว**
- ถ้าต้องคำนวณ paragraph ใหม่ทั้งก้อน ให้ทำแบบ resumable และใช้ต้นทุนใกล้เชิงเส้นของ input+output; worst-case ที่ต้อง recompute จริงต้องบอกและวัดได้

### C2 — incremental composition และ pagination

- dependency index: definition/style/resource -> dependent nodes/occurrences; data patch -> affected field occurrences ไม่ expand ทุก Format ใหม่เสมอ
- checkpoint ต้องเก็บ continuation state ที่มีผลจริง: available width, cell/row/group position, spans, repeated header, band geometry, section/page counters และ carry-over text
- invalidation เริ่มจากจุดปลอดภัยก่อน edit แล้วเดินต่อจน **state + output signature** กลับมาตรง checkpoint เดิม จึง reuse suffix ได้
- ห้ามหยุดที่หน้าถัดไปแบบตายตัว; edit ต้นเล่มอาจเปลี่ยนทุกหน้าถัดไปจริง กรณีนั้นต้องทำครบแบบ background/chunked
- page totals/contents/references เป็น global dependencies ต้องมี dependency pass และ convergence/error policy; ห้ามนำ partial page count ไป freeze เป็น final
- ส่งเฉพาะ changed fragments/page metadata; release old revision buffers เมื่อไม่มี reader ใช้ และเก็บ LRU แบบมีเพดาน

### C3 — kernel/package เดียวสำหรับ browser กับ export

- เปิด public runtime-neutral layout boundary ที่ native และ WASM ใช้ ไม่ copy internal source มา bundle ใน frontend แล้วแทน dependency ด้วย stub
- export ใช้ full mode; editing ใช้ incremental mode ของ semantics เดียวกัน และต้อง differential-test กัน
- publish versioned capabilities และ resource fingerprints; มี mismatch error ที่ recover ได้
- instrumented browser build ไม่ใช่เหตุให้เปลี่ยน Engine's accepted layout semantics; intentional semantic correction ต้องแยกอนุมัติและเก็บก่อน/หลัง

## 6. สิ่งที่ต้องแก้ในหน้าบ้าน

### F1 — draft/operation/selection model

- เก็บ definition กับ data เป็นคนละ store; text edit แตะเฉพาะ target ที่เปลี่ยน ใช้ transaction/path-copy ตาม dependency ไม่ clone ทั้ง request 34 ครั้ง
- ยกเลิก binding เฉพาะ `summary-dynamic`, `v15`, `groupIndex=0`, `member=21` และ fixture-resolved document ที่ hardcode
- เปลี่ยนจาก `page -> DOM -> value` เป็น `stable target -> text model -> layout fragments -> viewport`
- source document ไม่ขึ้นกับจำนวน DOM pages; undo/deletion/reorder ต้อง remap caret/data owner ตาม Core result

### F2 — Worker scheduler และ lifecycle

- หนึ่ง session มีหนึ่ง active job กับหนึ่ง pending latest revision; ไม่สะสมทุก keystroke เป็น full jobs
- input/selection/scroll ทำงานบน main thread; native/WASM layout อยู่ใน Worker
- งานต้อง yield แบบให้ message loop รับ cancel/new edit ได้จริง ไม่ใช่ Promise ที่ resolve ต่อกันใน microtask จนงานยาวจบ
- prioritize active text/viewport ก่อน downstream; scroll เปลี่ยน priority ไม่เปลี่ยนข้อมูล
- stale result ถูกทิ้งตาม version; restart Worker จาก snapshot+unacknowledged operation log ได้ โดยไม่สูญงานและไม่ย้อนค่า
- memory accounting รวม JS heap, WASM linear memory, transfer buffers และ retained revisions; transfer/copy เฉพาะ delta ที่จำเป็น

### F3 — paper viewport และ IME

- mount เฉพาะหน้าที่มองเห็น + overscan ที่กำหนด + active composition fragment; DOM count ต้องไม่โตตามทั้งเล่ม
- เก็บ page extent/index เพื่อ scroll ไปหน้าที่ยังไม่ mount; รักษา viewport anchor เมื่อหน้าก่อนหน้ามีความสูง/จำนวนเปลี่ยน
- selection/IME ไม่หายเมื่อ offscreen page ถูกถอด; active input host มี lifetime ของการแก้ ไม่สร้างใหม่ตาม page
- text ที่กำลัง compose, selection overlay และ native IME candidate window ต้องวัดแยก; การวาด caret เองไม่ใช่หลักฐานว่า OS IME ถูก
- ไม่ทำ hidden mirror ครบทุกหน้าทุก edit; overlay สร้างเฉพาะบริเวณที่กำลังใช้
- ถ้า ProseMirror adapter ทำ lifecycle/caret mapping เหล่านี้ไม่ได้ ให้กลับมาตัดสิน adapter ก่อนสร้าง Editor ทั้งตัว ไม่เพิ่ม workaround ตามชื่อ fixture

### การตอบสนองก่อนผลครบ

ไม่สัญญาว่าการแก้ต้นเล่มจะทำให้ทุกหน้าของเล่มใหญ่ถูกคำนวณใหม่ในหนึ่งเฟรม เป้าหมายคือรับ input ได้ทัน, active viewport ได้ exact result ภายใน budget และ downstream มีสถานะ pending จนจัดครบ ถ้า active viewport ตามไม่ทันหรือข้อความล้นระหว่างรอ **ถือว่าทดสอบไม่ผ่าน** แม้พิมพ์ยังรับตัวอักษรได้ ห้ามใช้ browser wrapping อีกชุดหรือซ่อนข้อความเพื่อนับว่าผ่าน.

## 7. ชุดทดสอบที่ไม่ผูกกับ UAT

Corpus ต้องสร้างจาก schema/feature grammar พร้อม deterministic seeds; UAT เป็น regression fixture หนึ่งตัวเท่านั้น ตรวจ fixture ว่าถูกต้องตาม runtime limits ก่อนใช้ ห้ามเพิ่ม limits หรือแอบตัด input เพื่อให้ benchmark ผ่าน.

| แกน | ตัวอย่างที่ต้องครอบคลุม |
| --- | --- |
| Text | ไทยปกติ/ไม่มีช่องว่าง/ตัวซ้ำ/วรรณยุกต์หลายชั้น, Latin+Thai, numbers, spaces/tabs/newlines, font/size changes ตาม capabilities |
| Length | 0, 1, 256, 1k, 4k, 16k, 64k และขอบ limit ของแต่ละ contract; เกิน limit ต้อง reject ชัด ไม่ค้างหรือ truncate |
| Structure | paragraph, table, split/non-split row, row/column spans, row groups, repeat header, nested content เฉพาะที่ Core รองรับจริง |
| Definition | หลาย Sections/Areas/Formats, แก้ Format ที่หลาย occurrences ใช้ร่วมกัน, เปลี่ยน width/padding/font/bands |
| Data | รูปแบบซ้ำในหลาย Area, ค่าซ้ำเหมือนกัน, insert/move/delete occurrences, array ว่าง, จำนวนแถวเปลี่ยน |
| Pages | 1, 2, 10, 100, 300, 1,000 ภายใน resource/node limits; ทดสอบจำนวนหน้าและจำนวนข้อมูลเป็นคนละแกน |
| Actions | พิมพ์/กดค้าง/ลบกลางคำ/วางข้อความใหญ่/Undo/Redo/เลือกข้ามหน้า/เลื่อนกลับ/zoom/Worker restart/ยกเลิกงาน |
| Cache | cold/warm, หลัง font change, cache eviction, cancellation, worker restart และ repeated open/close |

Metamorphic checks: เปลี่ยนชื่อหรือ ID ของ fixture แล้ว geometry เดิมต้องไม่เปลี่ยนโดยไม่มี semantic reason; reorder occurrence แล้วแก้ต้องถูกตัว; เพิ่มข้อมูลที่ไม่ถูกใช้อ้างอิงต้องไม่ทำให้ผลจัดหน้าต่าง; Undo ต้องคืน document/layout ของ revision เดิม.

## 8. เกณฑ์รับงานที่เสนอให้ล็อกก่อนลงมือ

ตัวเลขต่อไปนี้เป็น **acceptance targets ที่เสนอ ไม่ใช่ผลที่ผ่านแล้ว**. Gate 0 ต้องบันทึกเครื่องจริงของผู้ใช้เป็น reference profile (CPU/RAM/OS/browser/DPR/zoom/font versions), และ profile 4-core/8-GiB สำหรับ low-spec validation. ใช้ CI CPU throttling เป็น stress เสริม ไม่อ้างว่าเท่ากับเครื่องจริง เปลี่ยนเกณฑ์หลังเห็นผลแพ้ต้องเป็นการตัดสินใจของ owner ไม่ลดเกณฑ์เงียบ ๆ.

| มิติ | Gate |
| --- | --- |
| Input acknowledgement | key/IME event -> accepted draft revision p95 <=16 ms, p99 <=50 ms; ไม่มี lost/duplicate input |
| Correct visible feedback | event -> first painted exact active viewport p95 <=50 ms, p99 <=100 ms; วัดถึง browser frame ไม่หยุดที่ worker result |
| UI liveness | steady typing/scroll ไม่มี main-thread task >50 ms จาก layout; ไม่ทำ full compose/shape บน main thread |
| Worker control | cancel/latest revision ถูกสังเกต <=50 ms; proposed chunk budget 8 ms, ตรวจใน long shaping/layout ด้วย |
| Global completion | วัดแยก first viewport/full settle/print readiness ตาม corpus size; กำหนด deadline ต่อ corpus ที่ Gate 0 จาก source limits และไม่เอา global deadline มาแทน active-feedback gate |
| Long-paragraph growth | isolated cold full paragraph layout เมื่อ input 2N ต้องใช้ work counters ใกล้เชิงเส้น; ตั้ง regression bound เริ่มต้น <=2.5x หลังตัด fixed startup ไม่ใช้ warm cache กลบ; หาก semantics บังคับต่างต้องกลับ gate review |
| Incremental work | edit ท้ายส่วนที่เป็นอิสระต้องไม่ remeasure/recompose ส่วนหน้าที่ไม่เกี่ยวข้อง; instrument affected-node counts และ checkpoints ที่ reuse |
| Render bounds | mounted pages <= visible + 2 overscan + active pinned fragment; ไม่ mount ทั้ง long cell เพียงเพราะมันข้ามหลายหน้า |
| Memory | source/input storage แยกจาก working set; initial text/layout cache ceiling 64 MiB; one active+one pending job; กำหนด total JS+WASM budget ต่อ corpus ที่ Gate 0 และแสดง high-water mark |
| Stability | sustained 10/20 input events/sec 2 นาที และ editing/scroll/open-close soak 30 นาที; retained working memory หลัง warm-up/open-close ไม่เพิ่มต่อเนื่อง; หลังเก็บคืนอยู่ภายใน 10% ของ comparable baseline |

Large paste ต้องวัด acknowledgement, first exact viewport และ full settle แยกกัน งานเกิน limit ต้องมี error ที่แก้ต่อได้ ไม่ใช่ freeze. ไม่มี single-cell หรือจำนวนหน้าที่ถูกละจากผลรวมเพียงเพราะช้า.

### Correctness oracle

1. เปรียบเทียบ **native full layout vs WASM full layout vs incremental layout** ของ revision/resources เดียวกัน ทุก checkpoint ใน edit trace รวมก่อน/หลัง cancel และ Undo
2. ตรวจ line text/offsets, glyph IDs/clusters/advances, row split, page assignment, borders, group continuation, bands, numbering, warnings และ source ownership — ไม่ตรวจเพียง page count
3. Semantic values ต้องตรงทั้งหมด; geometry computation ใช้ tolerance ไม่เกิน 1e-6 pt เมื่อ numeric serialization ต้องการ และบันทึกสาเหตุ ถ้า contract ทำ exact ได้ให้ใช้ exact
4. ตรวจ DOM/canvas output จากหน้าจอจริงอีกชั้น: coordinates tolerance 0.1 pt เพื่อ CSS rounding; ห้ามนำ tolerance นี้ไปยอมให้คนละบรรทัดหรือคนละหน้า
5. Raster/font baseline และ print physical dimensions มี visual/print checks แยก ไม่อ้าง pixel/physical-print parity จาก geometry อย่างเดียว
6. หลัง export/finalize ต้องเป็น snapshot ที่ complete และตรง revision ที่สั่ง รวม print range ที่ไม่ได้ mount; ไม่เพิ่ม PDF viewer เป็นส่วนหนึ่งของ Editor
7. Empty/invalid draft, unsupported capabilities และ resource/version mismatch ต้องมี expected error outcomes ที่ทดสอบได้ ไม่จัดเป็น visual PASS

### Evidence ที่ต้องเก็บ

- raw event timestamps, frame sampling, long tasks, worker traces, layout work counters, memory high-water marks
- deterministic corpus seed + request/definition hashes + engine/resource/package versions + hardware profile
- wrong-owner/lost-input/caret-out-of-view/overflow/overlap counters **ระหว่าง input** ทุก frame ที่สังเกต ไม่เฉพาะหลัง idle
- headless automation และการใช้ keyboard/IME จริงบนเครื่องผู้ใช้; composition API simulation เป็นเพียงส่วนหนึ่ง
- trace/video ของ typing across page, delete-to-merge-page, undo, scroll-away/back และ worker cancellation; ไม่เลือกเฉพาะคลิปที่ผ่าน

## 9. ลำดับงานและไฟล์ที่เกี่ยวข้อง

แต่ละขั้นเริ่มจาก regression ที่ล้มบนพฤติกรรมเก่า แล้ว implementation/check/review ก่อนผ่านไปขั้นถัดไป ไฟล์ `ใหม่` ด้านล่างเป็น proposed location ที่ owner ยืนยันเมื่อเปิด implementation; ไม่ใช่ไฟล์ที่มีแล้ว.

| Gate | Owner / output | Source ที่แตะหรือเสนอ | เงื่อนไขออก |
| --- | --- | --- | --- |
| G0: baseline + corpus | Core/frontend verification harness | Core `tests/runtime`, `tests/layout`; frontend `scripts/long-input-profile.mjs`, ใหม่ `tests/performance`, `tests/corpus` | ล็อกเครื่อง, limits, budgets, manifests; reproduce long input และบันทึก phase costs; UAT ไม่ใช่ corpus เดียว |
| G1: contracts | Core + frontend boundary | Core `src/composition/resolvedDocument.ts`, ใหม่ `src/interactive/contracts.ts`; frontend ใหม่ `src/document/identity.ts`, `src/document/operations.ts` | identity/revision/invalid-draft/capabilities และ export snapshot contract มี conformance tests; ไม่มี schema migration โดยอ้อม |
| G2: measurement kernel | Core | `src/layout/measureText.ts`, `src/runtime/textRuntime.ts`, `src/runtime/cacheTextRuntime.ts`, `native/src`; tests ตามเจ้าของ | long text growth/counters ผ่าน; native/WASM full parity ผ่านก่อนต่อ UI |
| G3: resumable/incremental | Core | `src/layout/documentFlow.ts`, `src/layout/cellTableFlow.ts`, `src/layout/pageBands.ts`, `src/layout/fillPageFields.ts`, `src/layout/fillContentsNumbers.ts`; ใหม่ session/checkpoint modules | edit traces ตรง full oracle; cancellation ทำงานระหว่างงานยาว; cache bounded |
| G4: host and editing model | Frontend | แทนส่วนทดลอง `src/main.ts`, `src/binding.mjs`, `src/local-layout.mjs`; ใหม่ `src/worker/layout-worker.ts`, `src/worker/scheduler.ts`, `src/document/draft-store.ts` | input ไม่ขึ้นกับเวลางาน layout; latest-only/worker-recovery/undo/ownership ผ่าน; ใช้ public Core package |
| G5: virtual paper + input adapter | Frontend | ใหม่ `src/paper/viewport.ts`, `src/paper/selection-map.ts`, `src/input/prosemirror-adapter.ts`, `src/input/composition-host.ts` | long-cell/หลายหน้าไม่ mount ทั้งหมด; active viewport+caret+physical IME gates ผ่าน; ถ้า adapter ไม่ผ่านให้หยุดตัดสินใจใหม่ |
| G6: integration + export | Core/frontend; Service เฉพาะส่วนที่จำเป็น | native/browser package-consumer harness; frontend integration/print tests | corpus ข้าม features ทั้งหมด + sustained/soak + full export revision parity ผ่าน; owner trial ผ่าน |

G4/G5 เริ่ม thin host/corpus harness ได้หลัง G1 แต่ห้ามถือว่าผ่าน integration ก่อน G2/G3. ไม่ย้อนกลับไป patch frontend เพื่อชดเชย kernel ที่ไม่ผ่าน.

## 10. การตัดสินใจที่ยังไม่อ้างว่าจบ

- รูปแบบ checkpoint ที่ถูกต้องสำหรับ merged cells/groups/global page fields ต้องพิสูจน์จาก Core tests; ไม่ reuse หน้าเพราะเพียง text height เท่ากัน
- การทำ safe incremental segmentation/shaping สำหรับทุก script ไม่ใช่สิ่งที่พิสูจน์แล้ว; ใช้ supported profile และ full recompute fallback ที่ bounded/cancellable โดยรายงาน performance failure ตามจริง
- ProseMirror ยังไม่ถูกเลือกเป็นฐานสุดท้าย: ต้องผ่าน active composition, virtualization, selection และ memory gates บน physical input
- Global completion/total memory deadlines ต้องล็อกกับ corpus ที่ถูกต้องตามขอบเขต Core ก่อน implementation; การไม่มีตัวเลขนี้ยังไม่ใช่สิทธิประกาศ performance PASS
- ตัวทดลองเดิมเก็บเป็น reproduction/evidence; ไม่ใช้เป็น production skeleton และไม่ promote แผนนี้เป็น release/compatibility readiness

**Authorization update 2026-11-07:** เจ้าของอนุญาตให้เริ่มล็อก G0/G1 ก่อนแก้ Core ทีละขั้น ดู [contract/corpus candidate และขอบเขตผลตรวจ](flowdoc-interactive-contract-g0g1-2026-11-07.md). การอนุญาตนี้ไม่ใช่การรับรอง performance, session runtime หรือ G2–G6; คงหลักฐาน long-input failure ไว้จนมีผลใหม่ครอบคลุมจริง.
