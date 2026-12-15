// Every program and exam fact on the site comes from data/*.json. The same strings feed the visible
// text and the FAQPage markup, so the two cannot drift apart.
import { allCourses, formatDate, listIds, suggestedOrder, programBySlug } from './catalogue';

const kube = programBySlug('kubestronaut');
const golden = programBySlug('golden-kubestronaut');
const goldenExtra = golden.exams.filter((e) => !kube.exams.includes(e));
const change = (p: typeof kube) => p.changes[0];

export const CHECKED = kube.checked;

export type QA = { id: string; q: string; a: string };

const idsOfType = (t: string) => allCourses.filter((c) => c.type === t).map((c) => c.id);
const liveCount = allCourses.filter((c) => c.status === 'live').length;

export const MAIN_QA: QA[] = [
  {
    id: 'what-is-kubestronaut',
    q: 'What is the Kubestronaut program?',
    a: `Kubestronaut is a program made of a list of exams. Today the list has ${kube.exams.length} exams: ${listIds(kube.exams)}. ` +
      (change(kube) ? `On ${formatDate(change(kube).date)}, ${listIds(change(kube).adds)} is added to the list. ` : '') +
      `The Kubestronaut Path is our series of courses, one for each exam.`,
  },
  {
    id: 'which-exams',
    q: 'Which exams does Kubestronaut need?',
    a: `The list today is ${listIds(kube.exams)}. ` +
      (change(kube) ? `From ${formatDate(change(kube).date)}, ${listIds(change(kube).adds)} is on the list too.` : ''),
  },
  {
    id: 'what-is-golden',
    q: 'What is Golden Kubestronaut and which exams does it add?',
    a: `Golden Kubestronaut is a second program with a longer list. It has ${golden.exams.length} exams today. ` +
      `That is the ${kube.exams.length} exams of Kubestronaut plus ${goldenExtra.length} more: ${listIds(goldenExtra)}. ` +
      (change(golden) ? `From ${formatDate(change(golden).date)}, ${listIds(change(golden).adds)} is added to this list as well.` : ''),
  },
  {
    id: 'order',
    q: 'In what order should I take the exams?',
    a: `This is the order this series suggests. It is not an official order. ${listIds(suggestedOrder)}. ` +
      `In this series, ${listIds(allCourses.filter((c) => c.after?.includes('cka')).map((c) => c.id))} come after CKA, so we teach CKA first.`,
  },
  {
    id: 'what-each-tests',
    q: 'What does each exam test, and is it hands-on or multiple choice?',
    a: `Hands-on exams: ${listIds(idsOfType('hands-on'))}. ` +
      `Multiple-choice exams: ${listIds(idsOfType('multiple-choice'))}. ` +
      `Each exam has its own page with its topics and their weights, taken from the curriculum.`,
  },
  {
    id: 'free-and-paid',
    q: 'What is free here and what is paid?',
    a: `Free on this site: the lessons, the labs and the slide decks. Paid, on Udemy: the videos, the quizzes, the timed drills and the mock exams. ` +
      `The paid courses are not open yet. We will announce them here when they open.`,
  },
];

export const EXTRA_QA: QA[] = [
  {
    id: 'official',
    q: 'Is this the official Kubestronaut program?',
    a: 'No. This is an independent project of School of DevOps. It is not affiliated with, sponsored by or endorsed by the Cloud Native Computing Foundation or The Linux Foundation. Read the rules of the program on the program page of the Cloud Native Computing Foundation.',
  },
  {
    id: 'which-open',
    q: 'Which courses can I open today?',
    a: liveCount === 0
      ? `None yet. The Certified Kubernetes Administrator (CKA) course is being built now. The other courses are planned. The catalogue shows the true state of each one.`
      : `${liveCount} course site${liveCount === 1 ? ' is' : 's are'} open. A course that is open may still be growing: new days are added as they are written. The catalogue shows the state of each course.`,
  },
  {
    id: 'licence',
    q: 'Can I share or adapt the free material?',
    a: 'Yes, with credit, not for commercial use, and under the same licence. The lessons, labs and slide decks are CC BY-NC-SA 4.0. The quizzes, drills, mock exams and videos are paid and are not under an open licence.',
  },
];

export const ALL_QA = [...MAIN_QA, ...EXTRA_QA];
