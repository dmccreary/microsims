# MicroSims promo: landscape video

| | |
|---|---|
| Frame | **1920 x 1080**, 16:9 |
| Length | 30 s, 30 fps, H.264 video + AAC audio, -14 LUFS |
| Made for | YouTube (regular video), LinkedIn, slides, the book's site |
| File | `~/Movies/microsims-promo-30s-landscape.mp4` (voice + music), `...-landscape-silent.mp4` (picture only) |
| Source | `animation.html` with its base (landscape) layout, a 1280 x 720 stage at x1.5 |

```bash
media/promo-30s/build.sh --format landscape
```

## The layout

| Area (stage px) | Content |
|---|---|
| top band, y 30-110 | kicker and the headline on one line |
| right, x 500-1240, y 128-638 | the card (MicroSims, search, cover) at full size |
| left, y 150-262 | Bounce's speech bubble, tail pointing down at him |
| bottom left, y 350-720 | Bounce |
| y 664, under the card | progress bar |

The story, timing, voice and music are identical to the portrait version
([PORTRAIT.md](PORTRAIT.md)).

## Upload

- **YouTube:** YouTube Studio > Create > Upload videos. A 16:9 video is published as a regular
  video, not a Short. Use the same title and description as the Short, and link the two.
- **LinkedIn:** attach the MP4 to a post. LinkedIn plays it muted by default, which the
  in-picture captions cover.

To embed it on the site, upload it to YouTube and embed by URL (never copy it into `docs/`):

```html
<iframe src="https://www.youtube.com/embed/VIDEO_ID" title="MicroSims for Education in 30 seconds"
        style="aspect-ratio:16/9;width:100%;border:0" allowfullscreen></iframe>
```
