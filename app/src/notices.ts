// What the site ships that doesn't come from npm, and whose it is
// (CLAUDE.md, "Rights and names"). npm packages are covered by src/licenses.ts
// and the build's /third-party-licenses.txt; this file covers the rest:
//
// - CREDITS: code or art copied or adapted from somewhere else (a snippet from a
//   blog or Shadertoy, an icon set, a sound, a picture, a model). Each one names
//   its author, its source, its licence (an SPDX id from ALLOWED_LICENSES) and
//   the licence text, which the build adds to /third-party-licenses.txt. Every
//   file listed must say where its borrowed part came from, in a comment.
// - OWN_ASSETS: pictures, sounds and other media files in the site that were
//   made here (drawn in code, or screenshots of our own apps), and how.
//
// src/licenses.test.ts fails when a source file names where its code came from
// but isn't credited here, when a credit's licence isn't allowed, and when a
// media file in app/ is in neither list.

export interface Credit {
  /** What it is, for the notices file: "Lucide icons". */
  name: string;
  /** Who holds the copyright. */
  author: string;
  /** Where it was taken from. */
  source: string;
  /** SPDX id; must be allowed by ALLOWED_LICENSES in src/licenses.ts. */
  license: string;
  /** Files (paths from app/) that use it. */
  files: string[];
  /** A word each listed file must contain, in the comment that credits it (usually the author's name). */
  mark: string;
  /** The licence text with its copyright line, as the licence asks to be passed on. */
  text: string;
}

const MIT = (holder: string) => `MIT License

Copyright (c) ${holder}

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
SOFTWARE.`;

export const CREDITS: Credit[] = [
  {
    name: 'Lucide icons',
    author: 'Lucide Icons and Contributors; Feather icons by Cole Bemis',
    source: 'https://lucide.dev/ (https://github.com/lucide-icons/lucide)',
    license: 'ISC AND MIT',
    files: ['src/ui/icons.tsx', 'name-a-planet/src/Stage.tsx'],
    mark: 'Lucide',
    text: `Some of the site's line icons (check, plus, image, gift, pen, shuffle, speaker)
are drawn after, or copied from, Lucide icons. Lucide's check and plus icons
come from Feather.

ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

The icons derived from Feather:

${MIT('2013-present Cole Bemis')}`,
  },
  {
    name: 'Value noise hash and fbm rotation by Inigo Quilez',
    author: 'Inigo Quilez',
    source: 'https://iquilezles.org/articles/ (technical snippets, MIT); https://www.shadertoy.com/user/iq',
    license: 'MIT',
    files: ['name-a-planet/src/shader.ts'],
    mark: 'Quilez',
    text: `Name a Planet's shader uses Inigo Quilez's 3D hash for value noise and the
rotation matrix of his fbm loop.

${MIT('2013-2017 Inigo Quilez')}`,
  },
  {
    name: 'Hash without Sine by David Hoskins',
    author: 'David Hoskins',
    source: 'https://www.shadertoy.com/view/4djSRW',
    license: 'MIT',
    files: ['name-a-planet/src/shader.ts'],
    mark: 'Hoskins',
    text: `Name a Planet's shader uses hash12 from "Hash without Sine".

${MIT('2014 David Hoskins')}`,
  },
  {
    name: 'Bricolage Grotesque (font)',
    author: 'The Bricolage Grotesque Project Authors',
    source: 'https://github.com/ateliertriay/bricolage (npm: @fontsource-variable/bricolage-grotesque)',
    license: 'OFL-1.1',
    files: ['public/shorts/font.css'],
    mark: 'Bricolage Grotesque Project Authors',
    text: `Copyright 2022 The Bricolage Grotesque Project Authors (https://github.com/ateliertriay/bricolage)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.`,
  },
];

/** Media files in app/ (paths from app/) that were made here, and how. */
export const OWN_ASSETS: Record<string, string> = {
  'public/shorts/episodes/002-password-generator/thumb.jpg': 'Screenshot of this Shorts build (the index.html beside it) running, taken with Playwright.',
  'public/shorts/episodes/004-falling-sand/thumb.jpg': 'Screenshot of this Shorts build (the index.html beside it) running, taken with Playwright.',
  'public/shorts/episodes/006-regex-state-graph/thumb.jpg': 'Screenshot of this Shorts build (the index.html beside it) running, taken with Playwright.',
  'public/shorts/episodes/008-recursion-tree/thumb.jpg': 'Screenshot of this Shorts build (the index.html beside it) running, taken with Playwright.',
  'public/shorts/episodes/009-spark-tiger/thumb.jpg': 'Screenshot of this Shorts build (the index.html beside it) running, taken with Playwright.',
  'public/shorts/logo.svg': 'The site mark on dark green, the YouTube channel\'s profile picture, drawn by hand in SVG.',
  'public/favicon.svg': 'The site mark (three apps and a new one arriving), drawn by hand in SVG; also the accounts\' profile picture (ops/assets/profile-image.svg). src/ui/Logo.tsx shows it.',
  'public/og/made-you-a-latte.jpg': 'Screenshot of Made You a Latte (a cup the page pours by itself), made with scripts/latte-cover.mjs.',
  'public/og/name-a-planet.jpg':'Screenshot of Name a Planet, made with scripts/snap.mjs.',
  'public/og/one-more-dog.jpg': 'Screenshot of One More Dog (the meadow, sheep and dogs are drawn in code) with its name on it, made with puppeteer.',
  'public/og/fuzz-cut.jpg': 'Three Fuzz Cut customers drawn by the game\'s own code, made with scripts/fuzz-cover.mjs.',
  'public/og/pass-the-card.jpg': 'Screenshot of Pass the Card\'s own 3D pop-up card (art drawn in code), taken with Playwright.',
  'public/og/pass-the-card-card.jpg': 'Screenshot of a Pass the Card pop-up card (art drawn in code), taken with Playwright.',
};

/** The credits as a section of /third-party-licenses.txt. */
export function creditsText(): string {
  return CREDITS.map(
    (c) => `${c.name} (${c.license})\nBy ${c.author}. Source: ${c.source}\nUsed in: ${c.files.join(', ')}\n\n${c.text}`,
  ).join('\n\n' + '='.repeat(72) + '\n\n');
}
