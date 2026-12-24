# Roster audit 2026-12-25 (tide-80)

ตรวจ ~02:00–02:30 · อ่านอย่างเดียว · ที่มา: `tmux ls` ทุก session → process ใน pane (`ps -o command=`) → engine + `--model` · ตัวที่ ps ไม่มี `--model` ดูจาก config ของ engine และ log session ที่ process เปิดอยู่ (`lsof`) · `maw` fleet · ตาราง team ใน CLAUDE.md ของ lead (tide · beam · harbor · horizon · atlas)

## ผังว่า / ของจริง

| session | ชื่อ | ผัง (ก่อนแก้) | ของจริง | ผล |
|---|---|---|---|---|
| 10-monday | Monday | Claude · Fable 5.1 | `claude --model claude-fable-5-1` | ตรง |
| 00-sunny | Sunny | Claude · ไม่ระบุรุ่น | `claude --model claude-fable-5-1` | คงไว้ (peer team ไม่เผยรุ่นแทนเขา · ให้ Tide เคาะ) |
| 11-tide | Tide | Claude · Fable 5.1 | `claude-fable-5-1` | ตรง |
| 111-ripple | Ripple | Claude · Opus 5.5 | `claude-opus-5-5` | ตรง |
| 112-swell | Swell | Claude · Opus 5.5 | `claude-opus-5-5` | ตรง |
| 113-shore | Shore | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |
| 114-eddy-omx | Eddy | Codex (OMX) · gpt-6.1-sol | `codex` ไม่มี `-c model` → config team = gpt-6.1-sol medium · log session ล่าสุด (11-24) 2 turn ท้ายเป็น gpt-5.6-sol | คงไว้ (config คือค่าเริ่ม · turn ท้ายน่าจะสลับชั่วคราว) — แจ้งไว้ |
| 115-sonar-grok | Sonar | Grok Build · **grok-4.7-build** | `grok` 5 หน้าต่าง ไม่มี `--model` · log session ทุกหน้าต่าง `model_id: grok-4.7` | **แก้ → grok-4.7** |
| 12-beam | Beam | Claude · Fable 5.1 | `claude-fable-5-1` | ตรง |
| 121-glow | Glow | Claude · Opus 5.5 | `claude-opus-5-5` | ตรง |
| 122-prism | Prism | รอเกิด | ไม่มี tmux · ไม่มี fleet · Beam CLAUDE.md "ยังไม่ bud" | ยังรอเกิด (คงป้าย) |
| 123-pulse | Pulse | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |
| 124-halo-omx | Halo | Codex (OMX) · gpt-6.1-sol | config gpt-6.1-sol medium · log turn ท้าย gpt-6.1-sol | ตรง |
| 13-harbor | Harbor | Claude · Fable 5.1 | `claude-fable-5-1` | ตรง |
| 131-ledger | Ledger | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |
| 132-compass | Compass | รอเกิด | ไม่มี tmux · ไม่มี fleet · Harbor CLAUDE.md "ยังไม่เกิด" | ยังรอเกิด (คงป้าย) |
| 133-lantern | Lantern | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |
| 14-horizon | Horizon | Claude · Fable 5.1 | `claude-fable-5-1` | ตรง |
| 141-scout | Scout | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |
| 142-chart | Chart | การ์ดเกิดแล้ว · **ตาราง model ยังติด "รอเกิด"** | `claude-opus-5-5` | **แก้ตาราง: เอาป้าย รอเกิด ออก** |
| 143-sextant | Sextant | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |
| 144-buoy-omx | Buoy | Codex (OMX) · gpt-6-luna | log turn ท้าย gpt-6-luna medium | ตรง |
| 145-beacon-gemini | Beacon | **ไม่มีในผัง** | tmux session มี (pane เป็น shell ว่าง) · งานรันเป็นรอบ `agy --agent beacon -p … --mode plan --sandbox` · model ตาม brief: Gemini Neon | **เพิ่ม** (ทดลอง · Research ใต้ Horizon ผ่าน Sextant) |
| 15-atlas | Atlas | Claude · Fable 5.1 | `claude-fable-5-1` | ตรง |
| 151-survey | Survey | Claude · Opus 5.5 | `claude-opus-5-5` | ตรง |
| 152-hearth | Hearth | Claude · Opus 5.5 | `claude-opus-5-5` | ตรง |
| 153-plumb | Plumb | Claude · Sonnet 5.5 | `claude-sonnet-5-5` | ตรง |

session อื่นใน tmux ที่ไม่อยู่ในผัง (ตั้งใจ): `10a-monday` (หน้าต่างแชทของ Monday · repo เดียวกัน) · ทีม Sunny `00a`–`00d` `01-aurora` `02-bolt` `03-ray-omx` `06-comet-omx` (peer team — ผังแสดงแค่ Sunny) · 1 session เครื่องมือเฝ้าระบบ (ไม่ใช่ agent)

## ข้อสังเกต (ไม่ได้แก้ในงานนี้)

- prod ก่อนงานนี้ยังเป็นรุ่น "ข้อมูล ณ 2026-10-19" — การ์ด Sonar อยู่บน main แล้วตั้งแต่ PR #11 (2026-11-24) แต่ไม่เคย deploy (repo นี้ deploy มือ ไม่ link GitHub) → เหตุที่หน้าเว็บไม่มี Sonar
- CLAUDE.md ของ Horizon ยังไม่มีแถว Buoy/Beacon · ตารางทีมของ lead อื่นตรงกับผัง
- fleet มีไฟล์ชื่อแปลก 2 ไฟล์ (`141-scout scout`, `143-sextant sextant` · repo `-oracle`) — ของเก่า ไม่กระทบผัง
- Beacon ไม่อยู่ใน public feed → `bun run check` เตือน (ไม่ล้ม) ตามกติกา
