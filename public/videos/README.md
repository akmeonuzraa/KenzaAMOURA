# Project video descriptions

Drop one H.264 MP4 per project here using the project id as the filename:

- `ged-2m.mp4` — GED-2M / Soread-2m (2:14 screen recording, added; compressed to 1280×612 H.264 + faststart)
- `elaramed.mp4` — elaraMed
- `3d-tree.mp4` — 3D-Tree
- `smart-video-counter.mp4` — Smart Video Counter (67-second demo, added)
- `okser.mp4` — OKSER

Any future project gets the same path automatically via `projectVideo(id)` in `src/lib/content.ts`.
The project modal shows a video player with the project cover as poster, and a clean
placeholder until the matching file is added. Keep clips short and compressed
(≈ 720p, faststart enabled) so they load smoothly on a laptop.
