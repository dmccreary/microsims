# MicroSims promo: portrait video (the default)

| | |
|---|---|
| Frame | **1080 x 1920**, 9:16 vertical |
| Length | 30 s, 30 fps, H.264 video + AAC audio, -14 LUFS |
| Made for | YouTube Shorts, TikTok, Instagram Reels |
| File | `~/Movies/microsims-promo-30s.mp4` (voice + music), `~/Movies/microsims-promo-30s-silent.mp4` (picture only) |
| Source | `animation.html` rendered with `data-format="portrait"` (a 720 x 1280 stage at x1.5) |

```bash
media/promo-30s/build.sh --format portrait
```

## The layout

The same page re-lays itself out for a tall frame; the timeline is unchanged.

| Band (stage px) | Content |
|---|---|
| 0-165 | empty (status bar, app header) |
| 172-320 | kicker "MicroSims for Education" and the headline, up to two lines |
| 332-773 | the card (MicroSims, search, cover), drawn at 740 x 510 and scaled 0.865 |
| 700-1025 | Bounce, bottom left, in front of the card's corner |
| 798-944 | his speech bubble, tail pointing at him, the spoken words highlighted |
| 1012 | progress bar |
| 1025-1280 | empty (title, channel and buttons of the app) |

Everything that carries meaning sits inside the conservative safe box x 40-640, y 165-1025
(stage px). Only the end of Bounce's dotted trail reaches the left edge. To check after a
change:

```bash
T=$(mktemp -d)
python3 -I ~/.claude/skills/video-of-kit-generator/scripts/render_frames.py media/promo-30s/animation.html \
  --out $T --format portrait --scale 1 --times 1.2,7.2,9.2,12.4,15.6,19.6,21.6,26
~/.claude/skills/video-of-kit-generator/scripts/contact_sheet.sh $T $T/sheet.png 4 --safe
```

## Before you upload

- [ ] The file is `microsims-promo-30s.mp4`: not `-silent`, not `-landscape`.
- [ ] Watch and **listen** to it in QuickTime. The voice and music were checked by
      measurement only, never by ear.

## Upload

- **YouTube Shorts:** YouTube Studio > Create > Upload videos. A vertical video up to three
  minutes long is published as a Short. Suggested title: *MicroSims: interactive simulations
  for every lesson*. Put https://dmccreary.github.io/microsims/ in the description.
- **TikTok:** Upload from the web (tiktok.com/upload) or the app. The captions are already in
  the picture, so TikTok's auto-captions can stay off.
- **Instagram Reels:** upload as a Reel; 9:16 fills the screen.

To show it on the book's site, upload it to YouTube and embed it by URL. Never copy the MP4
into `docs/`:

```html
<iframe src="https://www.youtube.com/embed/VIDEO_ID" title="MicroSims for Education in 30 seconds"
        style="aspect-ratio:9/16;width:min(100%,360px);border:0" allowfullscreen></iframe>
```
