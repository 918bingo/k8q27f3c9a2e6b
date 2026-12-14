# Attribution

The charting algorithm and lookup tables in this folder are a PHP (and page-side JavaScript) rewrite of:

- Repository: https://github.com/jinchenma94/bazi-skill
- File: `scripts/pai_pan.py` (Python standard library only)
- License: MIT License
- Copyright (c) 2025 jinchenma94

The original `LICENSE` is kept at `upstream/LICENSE`. That notice is also reproduced below and in file headers of the PHP engine.

This delivery does **not** copy the original skill’s AI-dialogue fortune-telling commentary (`SKILL.md` stage-three analysis prompts). Interpretive sentences on the patched page were written for 地天泰 / Di Tian Tai.

The public page continues to use the site’s existing four-pillar path (`assets/js/lunar.js`, 6tail lunar-javascript, already in the theme under its own MIT terms) for year/month/day/hour pillars and leap-month conversion.

---

MIT License

Copyright (c) 2025 jinchenma94

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## Proof / cross-check layer (separate licence)

A second public work is used only as a proof layer (true-solar-time rules and a static stem-and-branch lookup table). It is **not** a second charting engine, and it does not overwrite the four pillars computed by the site path / jinchenma94 port.

- Repository: https://github.com/xuemian168/bazi-skill
- Files used: `scripts/ganzhi/table.json` (and the lookup rules described with it), `references/true-solar-time.md`
- License: Apache License 2.0
- Copyright 2026 XueMian (ICT.RUN)

The original `LICENSE` and `NOTICE` are kept, unmixed with the MIT files, at:

- `upstream/xuemian168/LICENSE`
- `upstream/xuemian168/NOTICE`

The ancient-text corpus in that repository is empty in the upstream copy kept here. This delivery does not fetch modern editions to fill it. Zi Wei and Western astrology modules from that repository are not used, and were not brought onto the page. Their web app (dockon.de) is not used; guest and test birth data are never sent off-site.

The Apache-2.0 licence text is in `upstream/xuemian168/LICENSE`. A short copyright notice from `NOTICE` is: Copyright 2026 XueMian (ICT.RUN).
