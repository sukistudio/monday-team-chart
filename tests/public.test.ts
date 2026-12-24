import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadRoster } from "../scripts/check-roster";

const html = readFileSync(join(import.meta.dir, "..", "index.html"), "utf8");
// Models come from data/roster.json; tests/roster.test.ts checks them against every card and table row.
const modelOf = new Map((await loadRoster()).map((m) => [m.session, m.model]));
// Same exact-token SHA-256 denylist as the existing public page gate; never publish its plaintext names.
const PRIVATE_HASHES = new Set([
  "7181ed0d47571d6d8cfa85f93abd8939ee3469f3603f05d32b8aa9a25b8d0edd",
  "b7a60bac5549a408695854117de062c2fcafb2d7055c19d2f6bd4d50a113d998",
  "403f2f9b96261aebc325877315a39c127d1a3bc3fbe9415f2e78a6bf3eddbeb7",
  "eab762a03fd979a04cc4706e6536d382bc89d2d1356afcd054a16b2235ecd471",
  "5d80eed613abf33369c695bcb3fe3635bd30d963503a3bbdd435e9be295d9c13",
  "354d3c7ffe81b7ec4bbdbc166ad4ac37baf6aff03c11264c452f52fb8c76997a",
  "99ff997a6c74d704f9f37b7549dc163accf82efe9006a590986b4466305ccef2",
  "a956e148ba69a3772614e0dd04eb154ec55ac820ccd841711a95f229f4694a3e",
  "e2a530e251d3675034d23f5c5f87f54ec3182a088ba7d13350824794f8e6b76e",
  "a14d73c2de3bffcbd6318b14760d5cc02446f0cc6d89dfc2dde0823de5f84c88",
  "09c13a4d12d43f8b4a4e2ffdf7739fc92d78040a096e32c1557590e21cbbf2af",
  "b3f9e547145ee2aff20f9fab0cedb8a07af9618bbe6592a22cf6a87ff4b5134a",
  "ed14aed3b55faf7e8fdcb927985ac0808962ad424fea2575da0afb9f6ff7e8ab",
  "868feee14793bee387410a89931665c6a0d55d98f6165552b749489736cb8842",
  "66f62d1807d3821a3865f2573b69c74be033f1341240ac861fefc6d430bff5e0",
  "0f6fa4978068dcb8dddddbdd8f3a13ce301e64fba27d7abc873870712a552d13",
  "c2333a7e3a607935c67c1e6f6810395decc9f66f592b812aaada7db94ba215d6",
]);
const privateHits = (text: string, hashes = PRIVATE_HASHES) => [...text.matchAll(/[A-Za-z0-9_-]+/g)].filter(([token]) => hashes.has(createHash("sha256").update(token).digest("hex"))).length;
// Preserve the original case-insensitive substring check without storing the forbidden text.
function containsHashedText(text: string, digest: string, length: number): boolean {
  const lower = text.toLowerCase();
  for (let i = 0; i <= lower.length - length; i++) {
    if (createHash("sha256").update(lower.slice(i, i + length)).digest("hex") === digest) return true;
  }
  return false;
}
const cards = [...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].map(([card]) => card);
const agents = cards.filter((card) => !/class="[^"]*p-human/.test(card));

describe("public page gate", () => {
  test("no machine paths, account details, forbidden project word or private tokens anywhere in HTML", () => {
    expect(html).not.toMatch(/\/Users\/|SUKISTUDIO_OS|(?:\/home\/|[A-Z]:\\Users\\)|\baccount\b|บัญชี\s*ChatGPT|เลขบัญชี/i);
    expect(containsHashedText(html, "df3a0ca4865ea7006ca512c22db3f4f9114ff7ceb1809fa684d9f129dc7c03b6", 8)).toBe(false);
    expect(privateHits(html)).toBe(0);
  });
  test("hashed text check retains case-insensitive substring behavior", () => {
    const digest = createHash("sha256").update("demo").digest("hex");
    expect(containsHashedText("prefix-DeMo-suffix", digest, 4)).toBe(true);
    expect(containsHashedText("<p>DEMO</p>", digest, 4)).toBe(true);
    expect(containsHashedText("dem", digest, 4)).toBe(false);
    expect(containsHashedText("unrelated", digest, 4)).toBe(false);
  });
  test("hash gate detects whole tokens without publishing real blocked names", () => {
    const hashes = new Set([createHash("sha256").update("zz-private-example").digest("hex")]);
    expect(privateHits("<p>zz-private-example</p>", hashes)).toBe(1);
    expect(privateHits("<p>prefix-zz-private-example zz-private-example-oracle ZZ-private-example</p>", hashes)).toBe(0);
  });
});

describe("roster cards", () => {
  test("every agent has its unique session, engine row and exactly one matching badge; human has neither", () => {
    const sessions = agents.map((card) => {
      const id = card.match(/data-session="([^"]+)"/)?.[1];
      expect(id).toBeDefined();
      expect(card).toContain(`<dt>session</dt><dd><code>${id}</code></dd>`);
      expect(card).not.toContain("<dt>model</dt>");
      expect(card.match(/class="eng eng-/g)?.length).toBe(1);
      if (id!.endsWith("-omx")) {
        expect(card).toContain('class="eng eng-codex">Codex</span>');
        expect(card).toContain("<dt>engine</dt><dd>Codex (OMX) · ");
        expect(card).not.toContain("<dt>repo</dt>");
        expect(card).toContain("<dt>เกิด</dt><dd>2026-10-16</dd>");
      } else if (id!.endsWith("-gemini")) {
        expect(card).toContain('class="eng eng-gemini">Gemini</span>');
        expect(card).toContain("<dt>engine</dt><dd>Antigravity CLI · ");
        expect(card).not.toContain("<dt>repo</dt>");
      } else if (id!.endsWith("-grok")) {
        expect(card).toContain('class="eng eng-grok">Grok</span>');
        expect(card).toContain("<dt>engine</dt><dd>Grok Build · ");
        expect(card).not.toContain("<dt>repo</dt>");
      } else {
        expect(card).toContain('class="eng eng-claude">Claude</span>');
        expect(card).toContain("<dt>engine</dt><dd>Claude · ");
      }
      return id;
    });
    expect(new Set(sessions).size).toBe(agents.length);
    const human = cards.find((card) => /class="[^"]*p-human/.test(card))!;
    expect(human).not.toMatch(/data-session|<dt>engine|class="eng /);
  });
  test("new OMX members follow the correct teammate with expected emoji, color and role", () => {
    for (const [previous, id, name, emoji, color, role] of [
      ["113-shore", "114-eddy-omx", "Eddy", "🌀", "water", "dev OMX/Codex"],
      ["123-pulse", "124-halo-omx", "Halo", "🌙", "gold", "ผู้ผลิตชิ้นงาน OMX"],
      ["143-sextant", "144-buoy-omx", "Buoy", "🛟", "dawn", "script/parser OMX"],
    ]) {
      const index = agents.findIndex((card) => card.includes(`data-session="${previous}"`));
      const card = agents[index + 1];
      expect(card).toContain(`data-session="${id}"`);
      expect(card).toContain(`class="card p-${color}"`);
      expect(card).toContain(`<span class="emo">${emoji}</span>${name}`);
      expect(card).toContain(`<p class="role">${role}</p>`);
    }
  });
  test("tide-63/tide-83: Sonar (Grok Build, dev + PR reviewer under Tide) follows Eddy in Software", () => {
    const index = agents.findIndex((card) => card.includes('data-session="114-eddy-omx"'));
    const card = agents[index + 1];
    expect(card).toContain('data-session="115-sonar-grok"');
    expect(card).toContain('class="card p-water"');
    expect(card).toContain('<span class="emo">🔊</span>Sonar <span class="tag">ทำงานอยู่ · เกิด 2026-11-24</span>');
    expect(card).not.toContain("reviewer");
    expect(card).toContain("<p class=\"role\">นักพัฒนาและผู้ตรวจ PR (Grok) ทีม Software — เขียนโค้ดและตรวจงาน ส่งผ่าน PR ให้ Shore ตรวจ · รายงาน Tide</p>");
    expect(card).toContain("<dt>รายงาน</dt><dd>Tide (PR → Shore)</dd>");
    expect(card).toContain("<dt>engine</dt><dd>Grok Build · grok-4.7</dd>");
    expect(card).toContain("<dt>เกิด</dt><dd>2026-11-24</dd>");
    expect(html).toContain(".eng-grok {");
  });
  test("tide-80: Beacon (Antigravity CLI · Gemini, trial, under Horizon via Sextant) follows Buoy in Research", () => {
    const index = agents.findIndex((card) => card.includes('data-session="144-buoy-omx"'));
    const card = agents[index + 1];
    expect(card).toContain('data-session="145-beacon-gemini"');
    expect(card).toContain('class="card p-dawn"');
    expect(card).toContain('<span class="emo">🗼</span>Beacon <span class="tag">ทำงานอยู่ · เกิด 2026-12-25</span>');
    expect(card).toContain("<dt>engine</dt><dd>Antigravity CLI · Gemini Neon</dd>");
    expect(card).toContain("<dt>รายงาน</dt><dd>Horizon (PR → Sextant)</dd>");
    expect(card).toContain("<p class=\"role\">นักค้นคว้าและผู้ตรวจข้อมูล (Gemini) ทีม Research — ค้นเว็บ ตรวจตัวเลข และร่างงานวิจัย ส่งผ่าน PR ให้ Sextant ตรวจ · รายงาน Horizon</p>");
    expect(html).toContain(".eng-gemini {");
    expect(html).toContain('<code>145-beacon-gemini</code></td>');
  });
  test("tide-80: data date is 2026-12-25 everywhere; Chart has no planned tag in the model table", () => {
    expect(html.split("ข้อมูล ณ 2026-12-25").length).toBe(4);
    expect(html).not.toMatch(/ข้อมูล ณ 2026-(?!12-25)/);
    expect(html).toContain('<code>142-chart</code></td>');
    expect(html).toContain("<li><b>🔊 Sonar</b><span>เขียนโค้ดและตรวจงาน ส่งผ่าน PR ให้ Shore ตรวจ · รายงาน Tide</span></li>");
    expect(html).toContain("<li><b>🗼 Beacon</b><span>ค้นเว็บ ตรวจตัวเลข และร่างงานวิจัย ส่งผ่าน PR ให้ Sextant ตรวจ · รายงาน Horizon</span></li>");
  });
  test("tide-83: Sonar and Beacon are regular members — no trial / read-only / not-a-gate wording anywhere about them", () => {
    for (const id of ["115-sonar-grok", "145-beacon-gemini"]) {
      const card = agents.find((c) => c.includes(`data-session="${id}"`))!;
      const row = html.split("\n").find((l) => l.includes(`<code>${id}</code>`))!;
      for (const text of [card, row]) expect(text).not.toMatch(/ทดลอง|อ่านอย่างเดียว|ไม่ใช่ gate|ความเห็นที่/);
    }
    const flows = html.split('<section aria-labelledby="h-flow">')[1]!.split("</section>")[0]!;
    expect(flows).not.toMatch(/ทดลอง|ไม่ใช่ gate|ความเห็นที่/);
    expect(html).not.toContain("ทดลอง");
    expect(readFileSync(join(import.meta.dir, "..", "README.md"), "utf8")).not.toMatch(/ทดลอง|ไม่ใช่ gate|ความเห็นที่/);
    expect(html).toContain("🌅 Research · 6 ตัว</span>");
  });
  test("Chart is born; unknown peer model stays explicit; workflow note appears once", () => {
    const chart = agents.find((card) => card.includes('data-session="142-chart"'))!;
    expect(chart).not.toContain("planned");
    expect(chart).toContain("เกิด 2026-10-16");
    const peer = agents.find((card) => card.includes('data-session="00-sunny"'))!;
    expect(peer).toContain("Claude · ไม่ระบุรุ่น");
    expect(html.split("Claude คิด/ตรวจ · Codex ลงมือ — OMX (Codex) ทำงานใน worktree ของ repo งาน เปิด PR ให้ Claude review/QA ก่อน merge เสมอ").length).toBe(2);
  });
});

describe("Atlas team", () => {
  test("fifth lead has exact public facts and members sit below it", () => {
    const card = agents.find(card => card.includes('data-session="15-atlas"'))!;
    expect(card).toBeDefined();
    expect(card).toContain('class="card node p-estate"');
    expect(card).toContain('<span class="emo">🏡</span>Atlas <span class="tag">lead</span>');
    expect(card).toContain('หัวหน้าทีมอสังหาของเปรม — ดีล/ประมูล/เช่า/เตรียมบริษัท agent · เกิด 2026-10-18');
    expect(card).toContain(`<dt>engine</dt><dd>Claude · ${modelOf.get("15-atlas")}</dd>`);
    expect(card).toContain('sukistudio/atlas-oracle');
    const panel = html.split('<div class="panel team-estate">')[1]?.split('<!-- end Atlas -->')[0];
    expect(panel).toBeDefined();
    expect(panel).not.toContain("ลูกทีมยังไม่เกิด");
    expect(panel!.indexOf('data-session="15-atlas"')).toBeLessThan(panel!.indexOf('<div class="members">'));
    expect(html).toContain('🏡 ทีม Real Estate');
    expect(html).toContain(`Atlas <code>15-atlas</code></td><td class="m">${modelOf.get("15-atlas")}</td>`);
  });
  test("three members match Monday brief-30 table", () => {
    const rows: [string, string, string, string][] = [
      ["151-survey", "📐", "Survey", "นักวิเคราะห์ดีล"],
      ["152-hearth", "🔥", "Hearth", "deal desk"],
      ["153-plumb", "📏", "Plumb", "QA/ความเสี่ยง"],
    ];
    const panel = html.split('<div class="panel team-estate">')[1]!.split('<!-- end Atlas -->')[0]!;
    const members = panel.split('<div class="members">')[1]!;
    for (const [id, emo, name, role] of rows) {
      const model = modelOf.get(id);
      const card = agents.find(card => card.includes(`data-session="${id}"`))!;
      expect(card).toBeDefined();
      expect(members).toContain(`data-session="${id}"`);
      expect(card).toContain('class="card p-estate"');
      expect(card).toContain(`<span class="emo">${emo}</span>${name} <span class="tag">ทำงานอยู่ · เกิด 2026-10-19</span>`);
      expect(card).toContain(`<p class="role">${role}</p>`);
      expect(card).toContain(`<dt>engine</dt><dd>Claude · ${model}</dd>`);
      expect(card).toContain(`sukistudio/${id.split("-")[1]}-oracle`);
      expect(html).toContain(`<tr><td>${emo} ${name} <code>${id}</code></td><td class="m">${model}</td><td>${role}</td></tr>`);
    }
  });
  test("five-column connector accounts for all four gaps and both theme overrides exist", () => {
    expect(html).toContain('repeat(5, minmax(0, 1fr))');
    expect(html).toContain('left: calc((100% - 80px) / 10); right: calc((100% - 80px) / 10)');
    expect(html.match(/--estate: /g)?.length).toBe(3);
  });
});

test("Real Estate header badge consumes its team accent", () => {
  expect(html).toContain('<span class="badge p-estate">🏡 Real Estate · 4 ตัว</span>');
  expect(html).toMatch(/\.badge\.p-estate\s*\{\s*color:\s*var\(--accent\);?\s*\}/);
});


test("Atlas uses the approved house emoji throughout while Chart keeps its map", () => {
  const atlasLines = html.split("\n").filter(line => line.includes("Atlas") || line.includes("Real Estate"));
  expect(atlasLines.join("\n")).not.toContain("🗺️");
  expect(atlasLines.filter(line => line.includes("🏡"))).toHaveLength(7);
  const chart = agents.find(card => card.includes('data-session="142-chart"'))!;
  expect(chart).toContain('<span class="emo">🗺️</span>Chart');
  expect(html).toContain('🗺️ Chart <code>142-chart</code>');
  const readme = readFileSync(join(import.meta.dir, "..", "README.md"), "utf8");
  expect(readme).toContain("Real Estate (Atlas 🏡)");
  expect(readme).not.toContain("Atlas 🗺️");
});
