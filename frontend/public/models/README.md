# Face API models for session signal (camera)

Session signal is **determined by the camera only**. The app loads detection models from a CDN by default. If you're offline or the CDN is blocked, you can serve the models locally.

## Option 1: Use CDN (default)

No setup. The app tries `/models` first, then loads from:

- `https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js-models@master/tiny_face_detector`
- `https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js-models@master/face_expression`

If you see "The detection models could not be loaded", check your connection or try Option 2.

## Option 2: Local models

Place these files in this folder (`public/models/`) so they are served at `/models/`:

| File | Source |
|------|--------|
| `tiny_face_detector_model-weights_manifest.json` | ✅ already in this folder |
| `tiny_face_detector_model-shard1` | Download (binary, ~190 KB) |
| `face_expression_model-weights_manifest.json` | Download from repo |
| `face_expression_model-shard1` | Download (binary, ~320 KB) |

**Download from:** https://github.com/justadudewhohacks/face-api.js-models

- From `tiny_face_detector/`: copy `tiny_face_detector_model-shard1` here.
- From `face_expression/`: copy `face_expression_model-weights_manifest.json` and `face_expression_model-shard1` here.

Or run (from project root, Node 18+):

```bash
node scripts/download-face-api-models.js
```

(Add that script if you want one‑command download.)
