# GeoAI.js v1.0.9 Release Notes

**Date:** 2027-01-01  
**npm:** `geoai@1.0.9`

## Highlights

- **Transformers.js 4.4** — peer dependency bump to `@huggingface/transformers@^4.4.0` and `onnxruntime-web@^1.31.1`
- **Cologne TrueDOP WMS fallback** — public City of Cologne 2022 RGB orthophotos are the default live WMS for tests and examples
- **WMS source dropdowns** — switch among Cologne 2022, Cologne 2024 RGB, and Geobasis NRW DOP

## What's New

### Transformers.js 4.4
- SlimSAM box prompts send dummy `input_points` required by Transformers.js v4
- Unknown `dtype` values no longer fail pipeline initialization

### Cologne WMS fallback
- Default live source: `https://geoportal.stadt-koeln.de/arcgis/services/luftbilder/luftbild_2022/ImageServer/WMSServer`, layer `luftbild_2022`
- Optional Cologne 2024 RGB layer: `luftbilder_24` (parent `luftbilder_2024_23` is color-infrared)
- Geobasis NRW `wms_nw_dop` / `nw_dop_rgb` remains available for statewide coverage
- WMS RGBA GetMap responses are converted to RGB before model inference
- Live tests try Cologne 2022 first, then Cologne 2024 RGB, then NRW, and only fail if every public source is unreachable or returns a non-timeout error

## Upgrade

```bash
npm install geoai@1.0.9
# peer deps
npm install @huggingface/transformers@^4.4.0 onnxruntime-web@^1.31.1
```

## CDN

```html
<script src="https://unpkg.com/geoai@1.0.9/geoai.js"></script>
<!-- or -->
<script src="https://cdn.jsdelivr.net/npm/geoai@1.0.9/geoai.min.js"></script>
```

## Publish checklist

- [ ] PR #161 merged to `main`; CI green on `main`
- [ ] `pnpm build && pnpm test:build` green locally
- [ ] `git tag v1.0.9 && git push origin main && git push origin v1.0.9`
- [ ] `pnpm publish:pkg` (npm)
- [ ] `gh release create v1.0.9 --notes-file _docs4devs/RELEASE_NOTES_v1.0.9.md`
- [ ] After npm publish: set live-examples `"geoai": "1.0.9"`, `pnpm install`, commit
