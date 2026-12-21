export interface TagFields { name?: string; code?: string; purity?: string; grossWeight?: number; lessWeight?: number; netWeight?: number }
/**
 * Parse OCR text from a POS tag. Deliberately never extracts party name or
 * stone charges — those private fields are typed by staff only.
 */
export function parseTagText(raw: string): TagFields {
  const text = raw.replace(/\s+/g, " ").trim();
  const out: TagFields = {};
  const num = (re: RegExp) => { const m = text.match(re); return m ? parseFloat(m[1]) : undefined; };
  out.grossWeight = num(/GWT[:\s]*([0-9]+\.[0-9]+)/i);
  out.lessWeight = num(/LWT[:\s]*([0-9]+\.[0-9]+)/i);
  out.netWeight = num(/NWT[:\s]*([0-9]+\.[0-9]+)/i);
  const purity = text.match(/\b(91\.6|92\.5|75\.0|58\.5)\b/);
  if (purity) out.purity = purity[1];
  const code = text.match(/\b([A-Z]{1,3}[0-9]{4,})\b/);
  if (code) out.code = code[1];
  const name = text.match(/^([A-Za-z][A-Za-z &]{2,30}?)\s+(?:91\.6|92\.5|GWT)/);
  if (name) out.name = name[1].trim();
  return out;
}
