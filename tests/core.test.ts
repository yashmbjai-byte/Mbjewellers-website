import { test } from "node:test";
import assert from "node:assert";
import { weightLines, whatsappEnquiry, productUrl } from "../lib/format";
import { parseTagText } from "../lib/tag-parse";
import { seedPieces } from "../lib/seed";

test("weight rule: single Weight when no gross", () => {
  assert.deepEqual(weightLines({ grossWeight: null, lessWeight: null, netWeight: 21.43 }),
    [{ label: "Weight", value: "21.43 g" }]);
});
test("weight rule: Gross+Less+Net when gross added (I26619)", () => {
  const p = seedPieces.find(x => x.code === "I26619")!;
  assert.deepEqual(weightLines(p).map(l => l.label), ["Gross Weight", "Less", "Net Weight"]);
  assert.equal(p.grossWeight, 2.08); assert.equal(p.netWeight, 1.3);
  assert.equal(p.partyName, null); assert.equal(p.stoneCharges, null);
});
test("seed weights exact", () => {
  const by = Object.fromEntries(seedPieces.map(p => [p.code, p.netWeight]));
  assert.deepEqual([by["MB-1001"],by["MB-1002"],by["MB-1003"],by["MB-1004"],by["MB-1005"],by["MB-1006"],by["MB-1007"],by["MB-1008"],by["MB-1009"]],
    [21.43,25.9,22.02,22.85,16.98,24.71,19.83,12.72,10.35]);
});
test("whatsapp enquiry format", () => {
  const p = seedPieces[0];
  const url = whatsappEnquiry(p);
  assert.ok(url.startsWith("https://wa.me/919448739514?text="));
  const text = decodeURIComponent(url.split("text=")[1]);
  assert.ok(text.includes("Hara")); assert.ok(text.includes("MB-1001"));
  assert.ok(text.includes("https://mbjewellersmysore.com/piece/MB-1001"));
  assert.equal(productUrl("I26619"), "https://mbjewellersmysore.com/piece/I26619");
});
test("tag OCR parse never captures party/stone", () => {
  const t = parseTagText("S T Hangings 91.6 GWT 2.080 LWT 0.780 NWT 1.300 I26619 pjk 1275 MBJ");
  assert.equal(t.code, "I26619"); assert.equal(t.grossWeight, 2.08);
  assert.equal(t.lessWeight, 0.78); assert.equal(t.netWeight, 1.3); assert.equal(t.purity, "91.6");
  assert.ok(!JSON.stringify(t).includes("pjk")); assert.ok(!JSON.stringify(t).includes("1275"));
});
