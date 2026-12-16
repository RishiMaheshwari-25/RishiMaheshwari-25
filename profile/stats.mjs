// Sample data (used only when nothing has been fetched) and the numbers derived from it.
import { random } from './lib.mjs';

export function sampleData() {
  const rand = random(7);
  const start = Date.UTC(2025, 11, 14); // a Sunday; fixed so renders are repeatable
  const days = Array.from({ length: 368 }, (_, i) => {
    const level = rand() < 0.42 ? 0 : 1 + Math.floor(rand() ** 1.6 * 4);
    const streak = i >= 210 && i < 227;
    const lv = streak && !level ? 2 : level;
    return {
      date: new Date(start + i * 86400000).toISOString().slice(0, 10),
      weekday: i % 7,
      level: lv,
      count: lv ? lv * 2 - 1 : 0,
    };
  });
  return {
    sample: true,
    commits: 480, pullRequests: 24, issues: 9, stars: 12, repos: 16, followers: 10,
    totalContributions: days.reduce((s, d) => s + d.count, 0),
    days,
    languages: [
      { name: 'JavaScript', size: 620 }, { name: 'TypeScript', size: 140 }, { name: 'C++', size: 100 },
      { name: 'CSS', size: 80 }, { name: 'HTML', size: 40 }, { name: 'Python', size: 20 },
    ],
  };
}

/** Longest and current runs of days with at least one contribution. */
export function streaks(days) {
  let longest = { length: 0, from: 0, to: 0 };
  let run = 0;
  days.forEach((d, i) => {
    run = d.count ? run + 1 : 0;
    if (run > longest.length) longest = { length: run, from: i - run + 1, to: i };
  });
  // A day that isn't over yet doesn't break the current streak.
  let end = days.length - 1;
  if (end >= 0 && !days[end].count) end--;
  let begin = end;
  while (begin >= 0 && days[begin].count) begin--;
  return { longest, current: { length: end - begin, from: begin + 1, to: end } };
}

/** Top five languages plus "Other", as whole percentages that add up to 100. */
export function percentages(languages) {
  const total = languages.reduce((s, l) => s + l.size, 0);
  if (!total) return [];
  const top = languages.slice(0, 5);
  const rest = total - top.reduce((s, l) => s + l.size, 0);
  if (rest > 0) top.push({ name: 'Other', size: rest });
  const out = top.map((l) => {
    const exact = (l.size / total) * 100;
    return { name: l.name, percent: Math.floor(exact), remainder: exact % 1 };
  });
  let left = 100 - out.reduce((s, l) => s + l.percent, 0);
  for (const l of [...out].sort((a, b) => b.remainder - a.remainder)) if (left-- > 0) l.percent++;
  return out;
}
