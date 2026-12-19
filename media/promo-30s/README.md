# MicroSims for Education: 30-second promo, narrated by Bounce

The recipe for a 30-second promo of this book for teachers, instructional designers, school
staff and volunteers. Bounce, the talking mascot, narrates it. Two versions are built from one recipe:

| Version | Frame | For | File |
|---|---|---|---|
| **Portrait** (default) | 1080 x 1920, 9:16 | YouTube Shorts, TikTok, Instagram Reels | `~/Movies/microsims-promo-30s.mp4` |
| Landscape | 1920 x 1080, 16:9 | YouTube, LinkedIn, slides | `~/Movies/microsims-promo-30s-landscape.mp4` |

Each also has a `-silent.mp4` twin (picture only). **The videos are never stored in git**:
only this recipe is. Upload steps are in [PORTRAIT.md](PORTRAIT.md) and [LANDSCAPE.md](LANDSCAPE.md).

## The script (approved)

| Time | Bounce says | On screen |
|---|---|---|
| 0:00-0:06 | "Hi!" *(a short pause)* "I'm Bounce!" *(a short pause)* "What if every lesson had a simulation your students could play with?" | **Every lesson. A simulation.** The book's Bouncing Ball MicroSim, ball bouncing |
| 0:06-0:10 | "That's a MicroSim. Describe one in plain words, and AI builds it for you." | **Describe it -> AI builds it.** A request is typed, Build is pressed, Projectile Motion fires |
| 0:11-0:15 | "It runs in any browser, and one line puts it on any web page." | **Any browser. One line to embed.** Laptop, tablet, phone; the one-line `<iframe>` |
| 0:15-0:24 | "About five thousand already, with more every day. Each one is tagged by subject, grade and Bloom's level, so you can find one and reuse it, not rebuild it." | **5,000 MicroSims, and growing**, then **Search - Find similar - Reuse**: the faceted search narrows to physics + Apply, then Similar MicroSims (75 % similar) |
| 0:25-0:30 | "MicroSims for Education. Free for your classroom." | The book cover and dmccreary.github.io/microsims |

Every word is also shown in Bounce's speech bubble, the spoken word highlighted, for viewers
with the sound off. "5,000" is the number of MicroSims that exist; the search index held 3,764
when this was made, so the video does not claim the search covers all 5,000.

## Rebuild

```bash
media/promo-30s/build.sh --preview   # about two minutes: both formats at half size, 10 fps
media/promo-30s/build.sh             # full quality, both formats (900 frames each)
media/promo-30s/build.sh --format portrait
```

It runs three steps:

1. **Voice.** `make_narration.py` speaks each line of `narration.json` with the open-source
   Kokoro voice `am_puck` (offline, free). It writes `narration.js`, the word and phoneme
   times that drive Bounce's mouth and the captions. The audio goes to a temp folder.
2. **Picture and music.** The `video-of-kit-generator` skill's `build_video.sh` renders
   `animation.html` frame by frame with headless Chromium. It also synthesizes the chiptune
   from the `music` block of `video.json`. Bounce runs in his render mode
   (`frame.html?render&seed=7`): the renderer calls his `window.__seek(ms)`, so every frame
   of his motion is exact and the same on every build.
3. **Mix.** The voice goes over the music, the music ducking under it. The result is
   normalized to -14 LUFS and muxed onto the silent videos.

### Needs

| What | Where |
|---|---|
| `../bounce-avatar` beside this repo | `frame.html` with the render mode, `tools/make-clip.py` (Bounce fork, branch `render-mode`) |
| The `tts` conda env | Python 3.11 with `kokoro`, `torch==2.2.2`, `transformers<4.48`, `numpy<2`, `soundfile` |
| The `mkdocs` conda env | `python3` with Playwright (Chromium) and numpy, for rendering |
| The `video-of-kit-generator` skill | `~/.claude/skills/`, with `render_frames.py` calling `window.__seek` |
| ffmpeg | on PATH |

Override the paths with `TTS_PYTHON`, `RENDER_BIN`, `KIT_VIDEO_SKILL` or `VIDEO_OUT_DIR`.

## Files

| File | What it is |
|---|---|
| `narration.json` | The script: each line and the second it starts |
| `narration.js` | Generated from it: word and phoneme times (do not edit) |
| `animation.html` | The picture: one page, portrait and landscape layouts, CSS keyframes on a 30 s loop |
| `video.json` | Formats, storyboard and the music block |
| `img/` | Screenshots of the live MicroSims and search pages, and the book cover |
| `capture.py` | Retakes the screenshots from the live sites |
| `make_narration.py`, `build.sh` | The build |

## Changing it

- **Words:** edit `narration.json` (each line's `at` is the second it starts; "Hi!"
  and "I'm Bounce!" are separate lines because the voice barely pauses at a comma), rebuild, then check the picture still lines up with the new
  times in `narration.js`. The keyframe percentages in `animation.html` are seconds / 30 x 100,
  and their comments name the word each event follows.
- **Screenshots:** `python3 -I media/promo-30s/capture.py` (from the `mkdocs` env).
- **Music:** the `music` block in `video.json` (see the skill's `references/soundtrack-guide.md`).
  Its accents land on the AI build (9.05 s), the embed line (12.7 s), the count (15.45 s), the
  filter clicks (19.4, 20.3, 21.43 s), the similar match (22.12 s) and "Free" (26.38 s).
