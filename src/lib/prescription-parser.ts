// Deterministic, rule-based extraction from text the user typed or dictated.
// It never fills in values that are not present: missing fields stay empty and are flagged.
export type ExtractedField = { value: string; confident: boolean };
export type ExtractedMedicine = {
  id: string;
  source: string;
  name: ExtractedField;
  strength: ExtractedField;
  frequency: ExtractedField;
  duration: ExtractedField;
};

const strengthRe = /(\d+(?:[.,]\d+)?\s?(?:mg|mcg|g|ml|iu|units?)\b)/i;
const freqRe = /\b(once|twice|thrice|three times|four times)\s+(?:a\s+)?(?:daily|day|weekly|week)\b|\b(od|bd|bid|tds|tid|qid|hs|sos|prn)\b|\b(\d-\d-\d)\b|\bevery\s+\d+\s+hours?\b|\b(at night|in the morning|as needed)\b/i;
const durRe = /\b(?:for|x)\s+(\d+\s+(?:days?|weeks?|months?))\b/i;

export function parsePrescriptionText(text: string): ExtractedMedicine[] {
  return text
    .split(/\n|;/)
    .map((l) => l.replace(/^\s*(?:\d+[.)]|[-•*]|tab\.?|cap\.?|syp\.?)\s*/i, "").trim())
    .filter((l) => l.length > 2)
    .map((line, i) => {
      const strength = line.match(strengthRe)?.[1] ?? "";
      const frequency = line.match(freqRe)?.[0] ?? "";
      const duration = line.match(durRe)?.[1] ?? "";
      const nameMatch = line.match(/^([A-Za-z][A-Za-z\-]+(?:\s+[A-Za-z][A-Za-z\-]+)?)/);
      let name = nameMatch?.[1] ?? "";
      name = name.replace(/\b(once|twice|daily|for|take)\b.*$/i, "").trim();
      return {
        id: `x${i}-${line.length}`,
        source: line,
        name: { value: name, confident: name.length >= 4 },
        strength: { value: strength, confident: strength !== "" },
        frequency: { value: frequency, confident: frequency !== "" },
        duration: { value: duration, confident: duration !== "" },
      };
    });
}
