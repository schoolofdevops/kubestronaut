import courses from '../../data/courses.json';
import programs from '../../data/programs.json';

export type Course = {
  id: string;
  exam: string;
  type: 'hands-on' | 'multiple-choice';
  minutes: number | null;
  questions: number | null;
  passMark: number | null;
  status: 'planned' | 'in-build' | 'live';
  after?: string[];
  note?: string;
};
export type Program = {
  name: string;
  slug: string;
  source: string;
  checked: string;
  exams: string[];
  changes: { date: string; adds: string[] }[];
};

export const allCourses = courses as Course[];
export const allPrograms = programs as Program[];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// '2027-02-15' -> '15 February 2027' (fixed, so the build never depends on a locale)
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function examLabel(id: string): string {
  return id.toUpperCase();
}

export function statusLabel(s: Course['status']): string {
  return s === 'live' ? 'Open' : s === 'in-build' ? 'In build' : 'Planned';
}

// Programs a course counts for, with the date if it joins later.
export function programsOf(id: string): { name: string; from?: string }[] {
  const out: { name: string; from?: string }[] = [];
  for (const p of allPrograms) {
    if (p.exams.includes(id)) {
      out.push({ name: p.name });
    } else {
      const ch = p.changes.find((c) => c.adds.includes(id));
      if (ch) out.push({ name: p.name, from: ch.date });
    }
  }
  return out;
}

export function courseHref(c: Course): string | null {
  return c.status === 'live' ? `/${c.id}/` : null;
}

// ---------- more helpers for the search pages ----------
import curricula from '../../data/curricula.json';

export type Curriculum = { source: string; checked: string; domains: { name: string; weight: number; competencies: string[] }[] };
export const allCurricula = curricula as Record<string, Curriculum>;

export const byId = (id: string): Course => {
  const c = allCourses.find((x) => x.id === id);
  if (!c) throw new Error(`unknown exam ${id}`);
  return c;
};
export const programBySlug = (slug: string): Program => allPrograms.find((p) => p.slug === slug)!;

// The order of data/courses.json is this series' suggested order.
export const suggestedOrder = allCourses.map((c) => c.id);
export const listIds = (ids: string[]): string => {
  const u = ids.map(examLabel);
  return u.length < 2 ? u.join('') : `${u.slice(0, -1).join(', ')} and ${u[u.length - 1]}`;
};
export const typeLabel = (t: Course['type']): string => (t === 'hands-on' ? 'hands-on' : 'multiple choice');
export const examPath = (id: string): string => `/exams/${id}/`;
