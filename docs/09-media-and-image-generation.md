# 09. Media and image generation

## What has been downloaded

`migration/assets/wp-content/uploads/**`: **481 files, 108 MB**, every one fetched successfully, at the same path as on the live site. Manifest with size, reason, alt text and the pages using each file: [`migration/data/media-manifest.json`](../migration/data/media-manifest.json).

| Why included | Source |
|--------------|--------|
| Used in page or post content, or as an OG image (309 URLs) | `images-used.json` from the crawl |
| Before/after pairs | `before-after.json` |
| Event images | `events.json` |
| Files with search clicks or backlinks (PDFs etc.) | `url-map.csv` rows marked `keep-asset` |
| Logos, icons, brand files | `attachments.json` filename match |

The WordPress library holds 734 attachments; the other ~250 are not referenced by any live page and were not downloaded. `attachments.json` lists all of them if any are wanted later.

Not downloaded: the homepage hero background video (not present as a file URL in the HTML; get the source file from the client or the Elementor video widget, doc 13 Q11), Google review avatars (third-party), map tiles.

## At build time

1. Copy `migration/assets/wp-content/` to `public/wp-content/` so old URLs resolve unchanged. Keep originals; let `next/image` produce AVIF/WebP and responsive sizes.
2. Add a build check: every image referenced in content exists locally and has width and height recorded (script fills `content/_data/images.json` with dimensions and a blur placeholder).
3. Several originals are very large (files named `*-scaled.jpg`). Pre-shrink anything wider than 2400 px.
4. File names stay as they are for path parity. New images follow `service-city-descriptor.jpg`, lower case, hyphenated.

## Alt text

Search Atlas currently injects long keyword-stuffed alt text at render time (for example "Limited Lifetime Warranty graphic for Superior Bath System, emphasizing durability and peace of mind for bathroom remodeling."). Those values are captured in `images-used.json`. Rules for the new site:

- Describe what is in the photo in under 125 characters; no "image of", no keyword lists.
- Decorative images and repeated badges: `alt=""`.
- Logos: the organisation name.
- Before/after pairs: "Before: … / After: …" with the project city when known.

## Image gaps to fill

| Need | Count | Preferred source |
|------|-------|------------------|
| Unique hero per core service | ~22 | Real project photos from the client's gallery |
| City hub heroes | 77 | Reuse 8–10 strong project photos in rotation; do not imply a photo is from a city unless it is |
| OG images 1200×630 | per template | Generated at build with `next/og`: photo + title + logo |
| Post featured images where missing or generic | check in content pass | Real photos first |
| Icons for "Why choose us", process steps | ~12 | One consistent icon set (SVG), not generated |
| Favicon set, apple-touch-icon, manifest icons | 1 set | From the logo SVG |

## Using Gemini for generated images

**The API key was not included in the request message.** Provide it outside the repo; it goes in `.env.local` as `GEMINI_API_KEY` (already git-ignored via `.env*`) and in the hosting provider's environment settings only if generation ever runs in CI. It must never be committed or pasted into docs.

Where generation is appropriate:

- Abstract or atmospheric backgrounds (water texture, tile pattern, soft gradients behind text).
- Neutral lifestyle or concept images for blog posts with no project photo (for example "hard water spots on glass").
- Illustration-style graphics for process steps if icons are not enough.
- Extending or cleaning real photos (wider crop for a hero, removing clutter) when the client approves edits to their project photos.

Where it is not appropriate:

- Anything presented as the company's own work: gallery, before/after, case studies, "our installers", showroom, team. A remodeler's credibility rests on real projects, and passing off generated bathrooms as completed jobs would mislead customers.
- Badges, awards, certifications, review screenshots, people presented as real staff or customers.
- Product color and pattern swatches (must match the real product).

Process:

1. A script `scripts/images/generate.mjs` reads a prompt list (`content/_data/image-briefs.yaml`: id, purpose, prompt, aspect ratio, target path) and calls the Gemini image model. Check the current model name and parameters in Google's documentation at build time rather than hard-coding from memory.
2. Outputs go to `public/images/generated/` with a sidecar recording prompt, model and date.
3. Every generated image is reviewed by a person before use, and labelled in the manifest as generated so it is never reused as project proof.
4. House style for prompts: bright natural light, clean modern Midwestern bathroom, white and soft grey with navy accents, no text, no logos, no people's faces, realistic proportions and plumbing.

## Video

Homepage hero video: serve a compressed MP4 + WebM (≤ 2.5 MB, 8–10 s loop, muted, `playsinline`), with a poster image that is the LCP element; skip the video on `prefers-reduced-motion` and on Save-Data. YouTube embeds use a click-to-load facade.

## Repository size

108 MB of assets plus 30 MB of reference screenshots are in the working tree. If the Git host or team prefers a lean repo, move `migration/assets` and `docs/reference/screenshots` to Git LFS or object storage before the first push (doc 13 Q12).
