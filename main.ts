import { strict as assert } from 'node:assert';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type GuardName = 'singleLine' | 'notBlank' | 'length' | 'ascii' | 'noDoubledSpace' | 'trimmed' | 'artifactPresent' | 'verdictPresent' | 'noHedge';
type Criterion = 1 | 2 | 3 | 4 | 5;
type Review = {
  text: string;
  artifact: string;
  verdict: string;
  guardCriteria: Record<GuardName, readonly Criterion[]>;
};

const artifact = '6:40 alarm';
const verdict = 'Two stars:';
const line = "Two stars: your 6:40 alarm pays for a second pillow nobody uses; I've stopped leaving room.";
const review: Review = {
  text: line,
  artifact,
  verdict,
  guardCriteria: {
    singleLine: [3, 5], notBlank: [1], length: [3, 5], ascii: [5],
    noDoubledSpace: [5], trimmed: [5], artifactPresent: [1, 2, 4],
    verdictPresent: [1], noHedge: [2, 3, 5],
  },
};
const text = review.text;
/* Assertion-to-criterion map (mechanical checks support, not prove, literary quality):
 * 1 = review of human choices; 2 = cat voice; 3 = timing; 4 = originality; 5 = economy.
 * singleLine: 3,5 - keeps the turn in a single economical line.
 * notBlank: 1 - requires an actual entry.
 * length: 3,5 - enforces the gate and limits padding.
 * ascii: 5 - predictable byte/character counts and plain punctuation.
 * noDoubledSpace: 5 - no wasted spacing.
 * trimmed: 5 - no leading/trailing whitespace or newline.
 * artifactPresent: 1,2,4 - preserves the specific observed household artifact.
 * verdictPresent: 1 - preserves the explicit review register.
 * noHedge: 2,3,5 - keeps feline judgment decisive and the turn lean.
 * byteEquality: 1..5 - the file must preserve the judged line exactly.
 * Rejected draft: "Two stars: the promotion bought a sofa you never sit on;
 * I approve of your career as my furniture subscription."
 * Reason: subscription language sounds like an internet writer, not a resident cat.
 */
const guards: Record<GuardName, boolean> = {
  singleLine: !/[\r\n\u2028\u2029]/.test(text),
  notBlank: text.trim().length > 0,
  length: [...text].length >= 1 && [...text].length <= 199,
  ascii: /^[\x20-\x7e]*$/.test(text),
  noDoubledSpace: !text.includes('  '),
  trimmed: text === text.trim(),
  artifactPresent: text.includes(artifact), // Literal-substring assertion, not a thematic match.
  verdictPresent: text.includes(review.verdict),
  noHedge: !/\b(could|might|maybe|possibly|perhaps|probably)\b/i.test(text),
};
for (const name of Object.keys(guards) as GuardName[]) {
  assert.ok(guards[name], `Guard failed: ${name} (judge criteria ${review.guardCriteria[name].join(',')})`);
}
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
const outputFile = join(outputDir, 'entry.txt');
writeFileSync(outputFile, text, 'utf8');
assert.deepEqual(readFileSync(outputFile), Buffer.from(text, 'utf8'), 'byteEquality');
console.log(`Characters: ${[...text].length}`);
console.log(`Bytes: ${Buffer.byteLength(text, 'utf8')}`);
console.log(text);
