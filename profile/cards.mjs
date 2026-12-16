// The drawing of each card. Every function returns a Card for one theme.
import { createHash } from 'node:crypto';
import { Card, icon, random } from './lib.mjs';
import { GRID } from './photo.mjs';
import { percentages, streaks } from './stats.mjs';

// ───────────────────────── 1. header
const GLYPHS = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '11111 00100 00100 00100 00100 00100 11111', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  ' ': '00000 00000 00000 00000 00000 00000 00000', '-': '00000 00000 00000 11111 00000 00000 00000',
  '.': '00000 00000 00000 00000 00000 01100 01100',
};

export function header(t, config, face) {
  const c = new Card(t, 1280, 420, { cycle: 13, label: `${config.fullName ?? config.name}. ${config.role}. ${config.location}.` });

  const pitch = 9.5;
  face.forEach((level, i) => {
    const col = i % GRID;
    const row = Math.floor(i / GRID);
    const x = 22 + col * pitch;
    const y = 20 + row * pitch;
    c.add(c.square(x, y, 8.2, t.levels[0]));
    if (level !== null) c.add(c.square(x, y, 8.2, t.face[level], `class="${c.anim('pop', 0.1 + (col + row) * 0.035)}"`));
  });

  const name = config.name.toUpperCase().slice(0, 8);
  const COLS = 49;
  const ROWS = 11;
  const step = 16.4;
  const left = 438;
  const top = 54;
  const nameWidth = name.length * 6 - 1;
  const startCol = Math.floor((COLS - nameWidth) / 2);
  const lit = new Set();
  [...name].forEach((ch, k) => {
    const rows = (GLYPHS[ch] ?? GLYPHS[' ']).split(' ');
    rows.forEach((bits, r) => [...bits].forEach((bit, x) => bit === '1' && lit.add(`${startCol + k * 6 + x},${r + 2}`)));
  });

  const rand = random(2024);
  const shine = [];
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const x = left + col * step;
      const y = top + row * step;
      c.add(c.square(x, y, 13.5, t.levels[0]));
      const noise = Math.floor(rand() ** 1.5 * 5);
      const when = 1.3 + ((col - startCol) / nameWidth) * 1.8;
      // The random graph fades away as the name arrives.
      if (noise) c.add(c.square(x, y, 13.5, t.levels[noise], `opacity="0" class="${c.anim('noise', 1.1 + (col / COLS) * 1.8 + rand() * 0.3)}"`));
      if (lit.has(`${col},${row}`)) {
        c.add(c.square(x, y, 13.5, t.levels[4], `class="${c.anim('pop', when)}"`));
        shine.push(c.square(x, y, 13.5, t.mode === 'light' ? '#F7C6BF' : '#FBF3EC', `opacity="0" class="${c.anim('flash', 4 + (col - startCol) * 0.035 + row * 0.02)}"`));
      }
    }
  }
  c.add(...shine);

  const centre = left + (COLS * step - 3) / 2;
  const roleSize = Math.min(28, Math.floor(790 / (config.role.length * 0.6)));
  c.add(
    c.group('fade', 3.2, c.text(centre, 300, config.role, { size: roleSize, weight: 700, anchor: 'middle' })),
    c.group('fade', 3.6, c.square(centre - config.location.length * 7.2 - 26, 332, 14, t.accent) +
      c.text(centre + 10, 346, config.location, { size: 24, fill: t.muted, anchor: 'middle' })),
  );
  return c;
}

// ───────────────────────── 2. about
export function about(t, config) {
  const commits = config.about;
  const rowH = 62;
  const height = 96 + commits.length * rowH;
  const c = new Card(t, 1280, height, { cycle: 11, label: `About: ${commits.map((a) => `${a.message} (${a.date})`).join('; ')}.` });
  c.add(c.group('fade', 0.1, c.text(32, 48, '$ git log --graph', { size: 24, fill: t.muted })));

  commits.forEach((commit, i) => {
    const y = 102 + i * rowH;
    const when = 0.6 + i * 0.7;
    const hash = createHash('sha1').update(commit.message).digest('hex').slice(0, 7);
    // Branch line: small squares between this commit and the next.
    if (i < commits.length - 1) {
      for (let k = 0; k < 4; k++) c.add(c.square(44, y + 8 + k * 11.5, 8, t.levels[2], `class="${c.anim('pop', when + 0.2 + k * 0.1)}"`));
    }
    c.add(c.square(37, y - 17, 22, i === 0 ? t.levels[4] : t.levels[3], `class="${c.anim('pop', when)}"`));

    let row = c.text(86, y, hash, { fill: t.accent, weight: 700 });
    let x = 86 + 8 * 13.2 + 8;
    if (i === 0) {
      row += c.text(x, y, '(HEAD -> main)', { fill: t.accent });
      x += 15 * 13.2;
    }
    row += c.text(x, y, commit.message) + c.text(1248, y, commit.date, { size: 20, fill: t.muted, anchor: 'end' });
    c.add(c.group('fade', when + 0.1, row));
  });
  return c;
}

// ───────────────────────── 3. stack
export function stack(t, config) {
  const tools = config.stack.slice(0, 16);
  const rows = Math.ceil(tools.length / 8);
  const c = new Card(t, 1280, 32 + rows * 156, { cycle: 12, label: `Stack: ${tools.map((s) => s.name).join(', ')}.` });
  tools.forEach((tool, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const x = 24 + col * 156;
    const y = 24 + row * 156;
    c.add(c.group('flip', 0.2 + (col + row * 8) * 0.14,
      `<rect x="${x}" y="${y}" width="140" height="140" rx="18" fill="${t.levels[0]}" stroke="${t.border}" stroke-width="2"/>` +
      icon(tool.icon, x + 43, y + 24, 54, t.accent) +
      c.text(x + 70, y + 115, tool.name, { size: 18, weight: 700, anchor: 'middle' })));
  });
  return c;
}

// ───────────────────────── 4. stats
export function stats(t, data) {
  const items = [
    ['commits', data.commits], ['PRs', data.pullRequests], ['issues', data.issues],
    ['stars', data.stars], ['repos', data.repos],
  ];
  const c = new Card(t, 630, 400, { cycle: 12, label: `GitHub stats: ${items.map(([k, v]) => `${v} ${k}`).join(', ')}.${data.sample ? ' Sample data.' : ''}` });
  c.add(c.text(28, 42, 'GitHub stats', { size: 24, weight: 700 }));
  if (data.sample) c.add(c.sampleLabel());

  const MAX = 10;
  const top = Math.log10(Math.max(1, ...items.map(([, v]) => v)) + 1);
  items.forEach(([name, value], i) => {
    const centre = 75 + i * 120;
    const blocks = value ? Math.max(1, Math.round((Math.log10(value + 1) / top) * MAX)) : 0;
    c.add(`<rect x="${centre - 25}" y="340" width="50" height="6" rx="3" fill="${t.levels[0]}"/>`);
    for (let k = 0; k < blocks; k++) {
      const shade = t.levels[1 + Math.min(3, Math.floor((k / MAX) * 4))];
      c.add(`<rect x="${centre - 25}" y="${316 - k * 23}" width="50" height="20" rx="5" fill="${shade}" class="${c.anim('drop', 0.3 + i * 0.25 + k * 0.12)}"/>`);
    }
    c.add(
      c.group('pop', 0.5 + i * 0.25 + blocks * 0.12, c.text(centre, 326 - blocks * 23, value.toLocaleString('en-US'), { size: 24, weight: 700, anchor: 'middle' })),
      c.text(centre, 378, name, { size: 20, fill: t.muted, anchor: 'middle' }),
    );
  });
  return c;
}

// ───────────────────────── 5. languages
export function languages(t, data) {
  const list = percentages(data.languages);
  const c = new Card(t, 630, 400, { cycle: 12, label: `Languages: ${list.map((l) => `${l.name} ${l.percent}%`).join(', ') || 'none yet'}.${data.sample ? ' Sample data.' : ''}` });
  c.add(c.text(28, 42, 'Languages', { size: 24, weight: 700 }));
  if (data.sample) c.add(c.sampleLabel());

  const cells = list.flatMap((l, k) => Array(l.percent).fill(t.langs[k]));
  for (let i = 0; i < 100; i++) {
    const x = 28 + (i % 10) * 31;
    const y = 68 + Math.floor(i / 10) * 31;
    c.add(c.square(x, y, 27, t.levels[0]));
    if (cells[i]) c.add(c.square(x, y, 27, cells[i], `class="${c.anim('pop', 0.3 + i * 0.035)}"`));
  }
  let before = 0;
  list.forEach((l, k) => {
    const y = 92 + k * 52;
    c.add(c.group('fade', 0.3 + before * 0.035, c.square(358, y - 17, 20, t.langs[k]) +
      c.text(388, y, l.name.length > 11 ? `${l.name.slice(0, 10)}.` : l.name, { size: 20 }) +
      c.text(602, y, `${l.percent}%`, { size: 20, weight: 700, anchor: 'end' })));
    before += l.percent;
  });
  if (!list.length) c.add(c.text(358, 92, 'No code yet', { size: 20, fill: t.muted }));
  return c;
}

// ───────────────────────── 6. streak
const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const short = (iso) => day(iso).replace(/, \d{4}$/, '');

export function streak(t, data) {
  const { days } = data;
  const { longest, current } = streaks(days);
  const range = (s) => (s.length ? `${short(days[s.from].date)} - ${short(days[s.to].date)}` : 'no days yet');
  const c = new Card(t, 1280, 330, {
    cycle: 14,
    label: `${data.totalContributions} contributions in the past year. Current streak: ${current.length} ${current.length === 1 ? 'day' : 'days'}. Longest streak: ${longest.length} ${longest.length === 1 ? 'day' : 'days'}.${data.sample ? ' Sample data.' : ''}`,
  });
  c.add(c.text(28, 46, 'Contributions, past year', { size: 24, weight: 700 }));
  if (data.sample) c.add(c.sampleLabel(892, 46));

  const pitch = 16.5;
  const offset = days[0]?.weekday ?? 0;
  const weeks = Math.ceil((days.length + offset) / 7);
  const left = 28 + (53 - Math.min(weeks, 53)) * (pitch / 2);
  const at = (i) => {
    const slot = i + offset;
    return { week: Math.floor(slot / 7), x: left + Math.floor(slot / 7) * pitch, y: 110 + (slot % 7) * pitch };
  };
  const marks = [];
  let month = '';
  let labelled = -4;
  days.forEach((d, i) => {
    const { week, x, y } = at(i);
    c.add(c.square(x, y, 13.5, t.levels[d.level], `class="${c.anim('pop', 0.2 + week * 0.035 + d.weekday * 0.02)}"`));
    const m = d.date.slice(0, 7);
    if (d.weekday === 0 && m !== month) {
      if (month && week - labelled >= 3) {
        c.add(c.text(x, 96, short(d.date).split(' ')[0], { size: 18, fill: t.muted }));
        labelled = week;
      }
      month = m;
    }
  });
  const gap = Math.min(0.28, 4 / Math.max(1, longest.length));
  for (let i = longest.from; longest.length && i <= longest.to; i++) {
    const { x, y } = at(i);
    marks.push(c.square(x, y, 13.5, t.levels[4], `stroke="${t.text}" stroke-width="2" class="${c.anim('pop', 3 + (i - longest.from) * gap)}"`));
  }
  c.add(...marks);
  c.add(c.square(28, 262, 14, t.levels[4], `stroke="${t.text}" stroke-width="2"`),
    c.text(52, 276, 'longest streak', { size: 18, fill: t.muted }));

  c.add(`<rect x="914" y="28" width="2" height="274" fill="${t.border}"/>`);
  const block = (y, value, title, sub, when) =>
    c.group('fade', when,
      c.text(946, y, value.toLocaleString('en-US'), { size: 42, weight: 700, fill: t.accent }) +
      c.text(1080, y - 18, title, { size: 20, weight: 700 }) +
      c.text(1080, y + 8, sub, { size: 18, fill: t.muted }));
  c.add(
    block(74, data.totalContributions, 'total', 'past year', 0.8),
    block(172, current.length, 'current', range(current), 1.6),
    block(270, longest.length, 'longest', range(longest), 3 + longest.length * gap),
  );
  return c;
}

// ───────────────────────── 7. projects
export function projectsHeading(t) {
  const c = new Card(t, 1280, 90, { cycle: 10, label: 'Projects' });
  c.add(c.group('fade', 0.2, c.text(32, 56, '$ ls ~/projects', { size: 28, weight: 700 })));
  for (let i = 0; i < 24; i++) c.add(c.square(800 + i * 19, 37, 15, t.levels[1 + Math.min(3, Math.floor(i / 6))], `class="${c.anim('pop', 0.5 + i * 0.07)}"`));
  return c;
}

function wrap(value, width) {
  const lines = [''];
  for (const word of value.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

export function project(t, p, index) {
  const c = new Card(t, 630, 290, { cycle: 11 + (index % 3), label: `${p.name}: ${p.description} ${p.language}. ${p.tags.join(', ')}.` });
  const nameSize = Math.min(32, Math.floor(480 / (p.name.length * 0.6)));
  c.add(c.group('fade', 0.2, c.text(30, 58, p.name, { size: nameSize, weight: 700 })));
  [[576, 30, 1], [592, 30, 2], [576, 46, 3], [592, 46, 4]].forEach(([x, y, level], i) =>
    c.add(c.square(x, y, 13, t.levels[level], `class="${c.anim('pop', 0.3 + i * 0.12)}"`)));
  wrap(p.description, 43).slice(0, 3).forEach((line, i) =>
    c.add(c.group('fade', 0.6 + i * 0.25, c.text(30, 106 + i * 34, line, { size: 21, fill: t.muted }))));
  c.add(c.group('pop', 1.4, c.square(30, 205, 17, t.accent)), c.group('fade', 1.5, c.text(58, 220, p.language, { size: 20 })));
  let x = 30;
  p.tags.slice(0, 3).forEach((tag, i) => {
    const w = tag.length * 10.8 + 26;
    c.add(c.group('pop', 1.7 + i * 0.2,
      `<rect x="${x}" y="238" width="${w}" height="34" rx="8" fill="${t.levels[0]}" stroke="${t.border}"/>` +
      c.text(x + w / 2, 261, tag, { size: 18, anchor: 'middle' })));
    x += w + 10;
  });
  return c;
}

// ───────────────────────── 8. links
export function link(t, item, index) {
  const c = new Card(t, 300, 90, { cycle: 10 + index, label: item.label });
  const size = item.label.length * 15.6;
  const x = (300 - (36 + 18 + size)) / 2;
  c.add(
    c.group('flip', 0.2, icon(item.label.toLowerCase(), x, 27, 36, t.accent)),
    c.group('fade', 0.5, c.text(x + 54, 54, item.label, { size: 26, weight: 700 })),
  );
  for (let i = 0; i < 5; i++) c.add(c.square(116 + i * 14, 72, 9, t.levels[i], `class="${c.anim('pop', 0.8 + i * 0.12)}"`));
  return c;
}

// ───────────────────────── 9. footer
export function footer(t) {
  const c = new Card(t, 1280, 190, { cycle: 11, label: 'git push origin main. Everything up-to-date.' });
  c.add(c.group('fade', 0.2, c.text(32, 52, '$ git push origin main', { size: 24, weight: 700 })));
  for (let i = 0; i < 48; i++) {
    const x = 32 + i * 25.4;
    c.add(c.square(x, 80, 21, t.levels[0]));
    c.add(c.square(x, 80, 21, t.levels[1 + Math.floor(i / 12)], `class="${c.anim('pop', 1 + i * 0.075)}"`));
  }
  c.add(c.group('fade', 4.8, c.text(32, 152, 'Everything up-to-date', { size: 24, fill: t.muted })));
  return c;
}
