import React from 'react';
import Link from '@docusaurus/Link';
import { allCourses, courseHref, examLabel, examPath, formatDate, programsOf, statusLabel } from '../lib/catalogue';
import type { Course } from '../lib/catalogue';

function facts(c: Course): string[] {
  const out = [c.type === 'hands-on' ? 'Hands-on exam' : 'Multiple-choice exam'];
  if (c.minutes) out.push(`${c.minutes} minutes`);
  if (c.questions) out.push(`${c.questions} questions`);
  if (c.passMark) out.push(`Pass mark ${c.passMark}%`);
  if (!c.minutes && !c.passMark) out.push('Exam figures not confirmed yet');
  return out;
}

export default function Catalogue(): React.JSX.Element {
  return (
    <div className="card-grid">
      {allCourses.map((c) => {
        const href = courseHref(c);
        const progs = programsOf(c.id);
        return (
          <div className="course-card" key={c.id} id={c.id}>
            <h3><Link to={examPath(c.id)}>{examLabel(c.id)}</Link></h3>
            <div>{c.exam}</div>
            <ul>
              {facts(c).map((f) => <li key={f}>{f}</li>)}
              <li>
                Counts for:{' '}
                {progs.map((p, i) => (
                  <span key={p.name}>
                    {i > 0 ? ', ' : ''}{p.name}{p.from ? ` (from ${formatDate(p.from)})` : ''}
                  </span>
                ))}
              </li>
            </ul>
            <span className={`badge-status badge-${c.status}`}>{statusLabel(c.status)}</span>
            {href && <> <a href={href}>Open the {examLabel(c.id)} course</a></>}
            {c.note && <p>{c.note}</p>}
          </div>
        );
      })}
    </div>
  );
}
