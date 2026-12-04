# Baseline, sources และ verification coverage

## Authority Boundary

Owner: Project Control; documentation synthesis ตามคำขอผู้ใช้2026-10-14.
ขอบเขตแก้: docs/developer/authoring, คู่มือauthoringเดิม, ตัวอย่างและตัวตรวจเอกสาร,
recordแผนเดิม. ไม่เปลี่ยนCore/Service/runtime/ข้อมูลผู้ใช้; ไม่มีpublish.
Execution IDsไม่เกี่ยวข้องกับงานinlineนี้. ไม่ปรับDOCUMENT_MAPหรืออ้างglobal readiness.

## Paper Editor development integration — 2026-12-04

ขอบเขตคือการแก้โครงบนกระดาษจากชุดทดลอง 5443 รวมถึง Preview และการออก
PDF/DOCX ผ่าน Service จากชุดซอร์สที่สร้างทดสอบบน PostgreSQL สำเนาที่พอร์ต 5544
Frontend ใช้ [8e1806f](https://github.com/nekotoomtam/flowdoc-fontend/commit/8e1806fb5781da1b3da02197bf9b848d93e56ed1)
และ Service ใช้ [d3f5b15](https://github.com/nekotoomtam/flowdoc-service/commit/d3f5b15ad13d1a109f15547b0f42e99e0f765c8b)
Core development อยู่ที่ caad705 โดยทั้ง Worker และแพ็กเกจ Service ใช้ซอร์ส
[0d1e0a5](https://github.com/nekotoomtam/flowdoc-core/commit/0d1e0a5a88c51ab4ba066f364c28b4e47015224e)
แพ็ก Service ตรวจ SHA-256 เป็น
`c0375d3e5940bfd465a965d9f52c8ef8276a5ffbc1ba3781a61d331fa0a5d6a8`

- Core ผ่าน 40 เคสด้าน Word pagination และกรอบในหัว–ท้ายกระดาษ
- Frontend สร้างได้และผ่าน 41 เคส ส่วน Service ผ่าน 13 เคสใน Linux กับฐานสำเนา
- เบราว์เซอร์สร้าง บันทึก และเปิดโครงเปล่าจากคลังได้ เปิดแผงจัดการโดยกระดาษยังอยู่ในพื้นที่ของตัวเอง ดับเบิลคลิกปรับกรอบของ Eagletainer พร้อมเส้นช่วยจัดแนว และพิมพ์แทรกหรือลบใน SRS ที่หน้าปกและหน้าสารบัญโดยรักษาหน้าและเคอร์เซอร์
- โครงตัวอย่าง Eagletainer และ SRS ผ่านบันทึกร่างและกรอกใน Preview โดยยืนยันว่าข้อความจากร่างและค่าทดลองอยู่ใน PDF และ XML ของ DOCX ที่ดาวน์โหลดผ่าน Service การตรวจนี้ครอบคลุมเนื้อหาไฟล์ ยังไม่มีผลเทียบตำแหน่งใน Microsoft Word
- ตรวจการเปลี่ยนสิทธิ์ระหว่างพิมพ์ในเบราว์เซอร์โดยจำลองคำตอบของ Service เมื่อสิทธิ์อ่านหาย หน้ากู้ข้อความแสดงเฉพาะข้อความที่เพิ่งป้อนและปิดเอกสารเดิม ผลอ้างอิงนี้อยู่ในขอบเขตชุดพัฒนา Git

## 0.5.2 prerelease verification — 2026-10-27

ชุดเตรียมใหม่: Core/Service0.5.2 และ FlowDocMake0.3.1 ยังไม่ tag/push/release/install
Core source0401b87 และ archive SHA-256
`647235de33308ecf99aa201c63ff1e663e15c17c3b9259bde0ecf5f6dc819318`
ถูกตรึงตรงกันใน Service manifest/lock และ plugin profile
ผล Linux packed-consumer ของ18/19/20 ผ่าน PDF/DOCX และตรวจ PDF ครบ4หน้า;
20ยังเป็น direct-Core experimental ไม่ใช่ Service contract

ผลก่อนแก้ storage: Service combined609ผ่าน/0ล้มเหลว/5optionalไม่รัน,
I6บังคับ18/18ผ่าน; ผลนี้ไม่ใช้แทนผลหลังแก้ storage
การทดสอบจริงพบ empty `areaFormats: {}` ถูกตัดออกตอนเก็บ ทำให้ fingerprint
อ่านกลับไม่ตรง แก้เฉพาะการรักษา empty marker โดยไม่ลดการตรวจ ownership/hash
ผล focusedหลังแก้22/22ผ่านรวม7กรณีใหม่ทั้งunitและDBจริง ส่วนผล combinedสุดท้าย
และ bundleอ้างตาม [บันทึกงาน](../../domains/flowdoc-output-file-names-plan-2026-10-26.md)
หลักฐานแยกรอบเก็บที่ `C:\Users\nekot\Documents\FlowDoc-recovery\release-prep-052-2026-10-27`
ไม่เขียนทับรายงานรอบก่อน

FlowDocMake mock/live checks46ผ่าน/0ล้มเหลว/4optional font-sessionไม่รัน
มี preflightกับproduction imageที่แยกเองและ PDFจริง ไม่ใช่การติดตั้งบนระบบหลัก
Service production normal/queued PDF/DOCX ผ่านบนโครงข้อความที่รองรับ
พร้อมตรวจชื่อไทย ความครบ bytes และ checksum; DOCXยังเป็น `wordVerified:false`

ข้อจำกัดที่คงไว้: legacy company/member row-group example ออกPDFได้ แต่ DOCX
ถูกปฏิเสธด้วย `DOCX_REQUIRED_RELATION_UNSUPPORTED` เช่นเดียวกับ0.5.0
ผลเทียบเก็บใน relation-050.json/relation-052.json ไม่ใช่ regressionใหม่
ไม่มีการผ่อน renderer guard; การฟื้น snapshotเก่าที่เคยเสียต้องลงทะเบียน
versionใหม่ที่แก้แล้ว ไม่เขียนทับ immutable history ไม่มีการรับรอง Wordใหม่รอบนี้

## 0.5.2 documentation checkpoint — 2026-10-27

Historical checkpoint before the prerelease package preparation above.

คู่รุ่นพัฒนาที่รวมแล้วคือ Core0.5.2 / Service0.5.2 การเพิ่มเลข/ทำคู่มือไม่ใช่
การออก release หรือติดตั้งใหม่ FlowDocMake0.3.0 ยังคง profile0.5.0 เดิม
ตารางนี้แยกความสามารถที่มีหลักฐานออกจากขั้นตอนที่ยังไม่ทำ:

| หัวข้อ | หลักฐาน/ขอบเขต |
| --- | --- |
| Core | integration-052:1086 affected tests ผ่าน; direct-Core20 ยังเป็นการทดลอง |
| Service | integration-052:120 affected tests ผ่าน รวมชื่อไฟล์/queue/migration026/PDF/DOCX; รับ18/19 เท่านั้น |
| คู่มือ/แพ็กอ้างอิงรอบ integration |15 checks ผ่าน; รอบทำคู่มือนี้ต้องตรวจ references ใหม่หลังแก้ canonical |
| B table profile | ขอบเขต literal ASCII/ไม่รวมเซลล์/ไม่ลงสี/แถวข้อมูลหนึ่งบรรทัด; เส้นปิดระหว่างหน้า Word และ phase ยังมีข้อจำกัด |
| ชื่อไฟล์ | defaultFileName ใน definition; fileName เฉพาะ multipart payload ของ documents; Output-Format เลือกนามสกุล |
| Model20 ผ่าน Service/MCP | ยังไม่รับ; ไม่ใช้ผล direct-Core แทนการเชื่อม Service |
| Native Word เปรียบเทียบรอบ0.5.2 | ไม่มีผลใหม่จากการทำคู่มือ; ผลเก่าใช้ได้เฉพาะขอบเขตเดิม |
| Full Service/I6 ของ candidate0.5.2 | ยังไม่ใช้ affected120 cases ปิด complete-suite gate; ผล0.5.0 ด้านล่างเป็นประวัติ |
| Plugin/release/install/restore0.5.2 | ยังต้องเตรียม compatibility รุ่นใหม่ ตรวจ package หลังคู่มือ และทำขั้นตอนที่ได้รับอนุญาตแยก |

บันทึกหลัก: [output-name integration](../../domains/flowdoc-output-file-names-plan-2026-10-26.md)
และ [Section assembly](../../domains/flowdoc-repeatable-section-assembly-plan-2026-10-26.md)
หลักฐานอยู่ `FlowDoc-recovery/shared-stroke-table-styles-2026-10-26/integration-052`
ผลเดิมไม่ได้รันใหม่ในงานเอกสารนี้ เก็บ archive/hash เดิมไว้; ก่อน release
ต้องแพ็กจาก source หลังคู่มือแล้วตรวจ checksum/pin/consumer ใหม่ อย่าเปลี่ยน
checksum ใน manifest เฉย ๆ โดยไม่สร้าง/ตรวจแพ็กเกจที่ตรงกัน

## 0.5.0 release preparation — 2026-10-25

ชุดที่ตรวจคือ Service0.5.0 / Core0.5.0 และ FlowDocMake0.3.0 ที่ตรึง
archive/checksum โดยตรง. Core1183/1183 และ packed consumer ผ่าน; Service
combined581ผ่าน/0ล้ม/5optionalไม่รัน รวม mandatory I6ครบ18กรณี ภายใต้1GiB
และ init. Plugin checks42ผ่าน/4optionalไม่รัน พร้อม live25-tool preflight และ
production-image draft-to-PDF ผ่าน. Optional checksไม่รวมเป็นPASS; รายการ
และเหตุผลอยู่ในบันทึกเดิม. ชุดนี้พร้อมขั้น release ตามขอบเขตที่ตกลง. Package version
ไม่ใช่ tag, การติดตั้ง หรือการเปลี่ยน Service ที่รันอยู่. สถานะและ source/hash
สุดท้ายอยู่ใน `flowdoc-docx-export-plan-2026-10-20.md` หัวข้อ0.5.0 preparation.
ไม่ใช้ snapshot คู่มือเก่ามาอ้างว่ารองรับ border none/final Area ใหม่.

เก็บการยอมรับ ศบ.1 จากเจ้าของและข้อจำกัดเส้นบนของ Word-PDF ไว้ตามจริง;
ไม่เปิดปรับจูนซ้ำหรือสร้างเปอร์เซ็นต์ fidelity รวมจากตัวอย่างเฉพาะจุด.

## ชุดอ้างอิงก่อนหน้า: FlowDocMake 0.2.8

FlowDocMake `0.2.8` ตรึง Service `0.4.9` / Core `0.4.7`,
`nodeModelVersions:[18,19]`, `schemaVersions:[1,2]` และ definition.version1.
ตัวตนแพ็กเกจและข้อกำหนด preflight ดู [README](README.md) และ draft selection;
ผลตรวจส่งมอบ/ติดตั้งเดิมอยู่ใน Project Control ที่
`docs/domains/flowdoc-task-queue-concurrency-plan-2026-10-20.md`
หัวข้อ Release/Installation/Native chat verification (ไม่ได้รวมใน snapshot คู่มือ).
การแก้คู่มือครั้งนี้ตรวจความสอดคล้องเอกสาร ไม่ได้รันผลทดสอบหรือ PDF ด้านล่างใหม่.

## Core0.4.8 development and DOCX boundary

Historical checkpoint2026-10-24: ตารางด้านล่างเก็บคู่รุ่น/ผลตรวจ ณ วันนั้น
ไม่ใช่ candidate0.5.0 ของรอบปัจจุบัน.

| ชุด | ตัวตน/สถานะ |
| --- | --- |
| Core development0.4.8 | implementation `8c2332d` บน `codex/template-binding`; build,126 suites/1125 tests และ27 packed-consumer groups ผ่านตามหลักฐานรอบ2026-10-24 |
| Core release ปัจจุบัน | `v0.4.7`; การเพิ่มรุ่น development ไม่ได้สร้าง release0.4.8 |
| Service development0.4.9 DOCX | source `8690193`; vendor ยังเป็น Core0.4.7, hash `067b7678c410e7413968159f7495fb3b0e6f3909f9c14d51eae20f7e5b7f4c3e`; I6 ยังไม่รับงาน |
| FlowDocMake0.2.8 / ชุดติดตั้ง | ใช้ pin/preflight ของรุ่นเดิม ไม่ได้เปลี่ยนเป็น Core0.4.8 และไม่เพิ่ม DOCX task UX จากการแก้คู่มือ |

ผลตรวจ Coreข้างต้นใช้ Linux/amd64,1GiB, consumer ปิด network/ไม่มี source mounts.
หลักฐานอยู่ใน [บันทึก integration](../../domains/flowdoc-docx-export-plan-2026-10-20.md#2026-10-24--core048-local-development-integration)
และ `srs-real-2026-10-24/integration-048/integration-result.json` ใต้ FlowDoc-recovery.
เป็นผลตรวจ implementation ก่อนปรับคู่มือรอบนี้ ไม่ใช่การทดสอบผลิตภัณฑ์ใหม่รอบนี้.
แพ็กเกจ release ที่จะสร้างจากคู่มือใหม่ต้องมี checksum/source ของตัวเอง.

PDF/DOCX ใช้ข้อมูล semantic เดียวกัน แต่ตัวจัดหน้าคนละตัว. DOCX receipt มี
pageCount:null/wordVerified:false และต้อง refresh fields/TOC ใน Word.
การส่ง native shaper+segmenter เข้า Core เลือก source-line/VML-word-box mode
สำหรับข้อความที่เข้าเกณฑ์โดยอัตโนมัติ; หลังแก้ข้อความ/ฟอนต์ใน Word อาจต้องสร้างใหม่.
การวัดความตรงต้องระบุไฟล์/font hashes, ขนาด/น้ำหนัก, ขอบเขตเอกสาร, Word/export
และผลทุกหน้าที่เกี่ยวข้อง แยก QA ของ LibreOffice ออกจาก native Word.
Prompt control แก้ metadata แล้วไม่พบ Angsana New แต่ Word102/FlowDoc101หน้า
ยังต่างกัน; ห้ามยุบเป็นเปอร์เซ็นต์ความตรงทั้งระบบ. Sarabun/Bai และผล SRS เดิม
เป็นหลักฐานตามขอบเขตนั้น ไม่ครอบคลุมทุกฟอนต์. PDF baseline เก็บไว้ตามเดิม;
private PDF calibration ยังเป็น opt-in ไม่ใช่กฎ PDF ปกติ.

ก่อน release: ตรวจเอกสารและ candidate จริง, pinแพ็กเกจ/affected consumers,
ข้อจำกัดและ mandatory gates ของขอบเขตที่จะส่ง แล้วทำ snapshot/tag เมื่อมีอำนาจ
ตาม [กติกา release](../../domains/flowdoc-export-working-release-rules-draft-2026-10-09.md).
Coreผ่านไม่ได้ปิด complete combined Service-suite gate ของ I6. คู่มือ canonical
รอบนี้ไม่เขียนทับ snapshot คู่มือที่บรรจุใน FlowDocMake0.2.8; ใช้ preflight hash เดิม
และเตรียม snapshot รุ่นใหม่แยกเมื่อออกรุ่น FlowDocMakeจริง.

## 1. Implementation baseline เดิม — 0.3.0 (ประวัติ)

ข้อกำหนด versions:[18] และจำนวนผลตรวจต่อไปนี้ใช้เฉพาะรอบเดิม ไม่ใช่เพดาน
หรือผลตรวจของชุด0.2.8. เก็บไว้เพื่อย้อนกลับที่มา ไม่ใช้แทน live contract ปัจจุบัน.

- Core `0.3.0`, release `6d2a9b7`, verified source `f21ab6a`; Service `0.3.0`, release `0c57eec`, source `57d9fd2`.
- Core artifact SHA256 `d2f2d23ea42072f0f5fe1f702445c4384c686a371ea76fbcc7b96c5a77594380`; Service pins this exact archive.
- Only nodeModelVersion18 is accepted. Use primary `flowdoc-core` / `flowdoc-service` checkouts; Area worktrees are retired after integration.
- Core533 tests and packed Linux consumer pass; Service222 tests pass without skips. PDF numbering/destination checks pass. Visual review covered247 consumer pages; the final package's48 PDF files are byte-identical to the reviewed outputs.
- Full SRS98-page comparison preserves all page resources, geometry and links. 96 pages retain identical drawing commands. Pages36/42 intentionally remove an orphan repeated table header; all body text is unchanged. The fixture contains361 distinct explicit REQ codes, all matched; do not substitute a count from another dataset.
- Live MCP contract reports versions:[18], publicationEnabled:false. Direct PDF file saving was verified after moving the launcher to the primary Service checkout.
- Durable local evidence: `flowdoc-core/artifacts/release030/worktree-evidence/1792046442725`, `flowdoc-service/artifacts/release030/worktree-evidence/release030-tests-final.json`, and `flowdoc-service/artifacts/release030/area98/parity.json`.
- Prior candidate area.5 baseline is historical. This cutover makes no new RAM/capacity claim and does not publish user templates.

## 2. Source index ของการตรวจเดิม

Pathsเป็นrepository-relativeภายในownerที่ระบุ ไม่ใช่คำสั่งให้แก้ไฟล์นั้น.

| บท/ข้อกำหนด | Source authority |
| --- | --- |
| Definition, schema, Section | Core src/template/types.ts, sectionOwnership.ts, pageSections.ts, validateSchemas.ts |
| Node properties/placement | Core src/template/validateGraph.ts; src/composition/resolvedDocument.ts |
| Variable missing/default/types | Core src/data/validateValues.ts, prepareSections.ts, prepareAreas.ts |
| Area ownership | Core src/template/areas.ts, sectionOwnership.ts |
| Repetition | Core src/template/rowGroups.ts, validateGraph.ts |
| TOC/links | Core src/composition/contents.ts, linkContract.ts; src/layout/measureContents.ts |
| Image contain/band geometry | Core src/layout/pageBands.ts, documentFlow.ts |
| Padding/line defaults | Core src/layout/measureCellContent.ts, line.ts |
| Numbering | Core src/template/pageNumbering.ts; src/layout/systemPageCounting.ts |
| Typography | Core src/composition/validateResolvedDocument.ts; src/layout/measureText.ts |
| MCP arguments/paths/local save | Service src/tools/authoring.ts, server.ts |
| Draft identity/CAS/idempotency | Service src/authoring/service.ts; templates/current.ts |

Type declarationsเป็นcatalogเบื้องต้น; validatorของตำแหน่งและruntime defaults
เป็นผู้ตัดสิน. ห้ามเอาชนิดรุ่นเก่ามาประกาศว่าทำได้ในArea18.

## 3. Proof ที่รันในรอบเอกสารเดิม — 2026-10-14

| Check | Result / ขอบเขต |
| --- | --- |
| reference-template + request | validate → prepare → compose ผ่าน |
| เปลี่ยนข้อมูล | เพิ่ม45แถวและเปลี่ยนglobalVersion ผ่าน; footer bindingเปลี่ยน |
| Negative cases | ระดับTOC4, root textAlign, image fit, Unknown Format, required+defaultแต่ไม่ส่ง, duplicate anchor ถูกปฏิเสธ |
| Renderด้วยnative runtime | baseline2หน้า, expanded4หน้า; ไม่เขียนDB/ไม่สร้างdraft |
| เลขหน้าสารบัญ | บทสองเปลี่ยน2→4ตามการเพิ่มข้อมูล |
| PDF annotations | internal linksไปหน้า1และ2/4, external URIตรงค่าข้อมูล |
| Geometry | headerภาพจริง190×19mm ตรงแนวขอบตาราง190mmทุกหน้าทั้งสองเล่ม |
| Visual inspection | เปิดภาพครบ6หน้าของสองPDF; ไม่พบclipping/overlapในfixture |
| ตัวอย่างrequirements/groupedเดิม | ตัวตรวจเดิมผ่านทั้งสองคู่; รวมempty area/groupและFormatผิด |

Reproduceด้วย [commands](examples.md); ผลPDF/draw/imageของรอบนี้เก็บที่
`flowdoc-service/artifacts/developer-docs-20261014/` (local ignored artifacts).
ไฟล์JSONและcheck scriptsที่version-controlไว้เป็นหลักฐานรันซ้ำได้.
ภาพsolidในfixtureมีไว้ตรวจขอบ/ratio ไม่ได้ทดสอบความคมชัดโลโก้ทุกประเภท.

## 4. ขอบเขตที่รอบเอกสารเดิมไม่ได้พิสูจน์

- ไม่ใช่การรับรองSRS98หน้าหรือPDFของห้องSol/Terra; ไม่แก้draftเหล่านั้น.
- property catalogตรวจsource/validator แต่ไม่ได้renderทุกcombinationของmerged cells,
  cellRepeats, page placement, fixed cover, numbering restart/excludeในรอบนี้.
- ไม่ได้ยิงauthoringHTTP/MCPครบทุกnegative operational caseใหม่;
  APIreferenceอ่านimplementationและcontract ไม่ใช่deploymentload test.
- ไม่รับรองPDF-readerทุกตัว, ประสิทธิภาพ, memory หรือconcurrency.
- ไม่รับรองว่าโมเดลจะทำตามคู่มือทุกครั้ง; ต้องตรวจcoverageของผลลัพธ์แยก.
- continuationทับbandที่พบในงานSolเป็นข้อสังเกตจากการทดลองนั้น ไม่ได้แก้หรือ
  รับรองroot causeในรอบdocumentation. เก็บหลักฐานก่อนเปลี่ยนrenderer.

## 5. Review และการอัปเดตในอนาคต

ทบทวนชื่อproperty/required/default/ตำแหน่งจากvalidator เมื่อpackageเปลี่ยน;
รันfixturesและPDFcheckerใหม่ก่อนยกbaseline. ถ้าส่วนใดไม่มีหลักฐานให้ติดป้าย
source-inspected/NOT_RUN ไม่แปลงคำอธิบายเป็นPASS.
สำหรับเอกสารเพิ่มเติมให้เชื่อมจากREADMEนี้และคู่มือขั้นตอน ไม่สร้างreference
ที่ขัดกันหลายชุด. ไม่ลบข้อมูลประวัติการตรวจเดิมเมื่อเปลี่ยนรุ่น.
