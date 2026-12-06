// Generate concept and background images with Gemini (docs/09). Never used for project, gallery or team photos.
// Usage: npm run images            (reads GEMINI_API_KEY from .env.local)
//        npm run images -- --force (regenerate existing files)
import fs from 'node:fs';
import path from 'node:path';

const KEY = process.env.GEMINI_API_KEY;
if (!KEY) { console.error('GEMINI_API_KEY is not set (put it in .env.local)'); process.exit(1); }
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
const OUT = 'public/images/generated';
fs.mkdirSync(OUT, { recursive: true });
const briefs = JSON.parse(fs.readFileSync('content/_data/image-briefs.json', 'utf8'));
const force = process.argv.includes('--force');

for (const b of briefs) {
  const ext = 'png';
  const file = path.join(OUT, `${b.id}.${ext}`);
  if (fs.existsSync(file) && !force) { console.log('skip', b.id); continue; }
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: b.prompt }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: b.aspect } },
    }),
  });
  const json = await res.json();
  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
  const data = (part?.inlineData || part?.inline_data)?.data;
  if (!res.ok || !data) { console.error('FAILED', b.id, res.status, JSON.stringify(json.error || json).slice(0, 300)); continue; }
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  fs.writeFileSync(file.replace(/\.png$/, '.json'), JSON.stringify({ id: b.id, model: MODEL, purpose: b.purpose, prompt: b.prompt, aspect: b.aspect, generated: new Date().toISOString(), generatedByAI: true }, null, 2));
  console.log('ok  ', b.id, Math.round(fs.statSync(file).size / 1024) + ' KB');
}
