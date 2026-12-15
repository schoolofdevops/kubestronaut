import { allCourses, examLabel, examPath, courseHref } from './catalogue';
import type { Course } from './catalogue';
import type { QA } from './faq';

// Facts about the organisation and the author come only from the author's own profile.

export function organization(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: 'School of DevOps',
    sameAs: ['https://github.com/schoolofdevops'],
    founder: { '@type': 'Person', name: 'Gourav J Shah' },
  };
}

export function website(siteUrl: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name,
    url: `${siteUrl}/`,
    description,
    inLanguage: 'en',
    publisher: { '@id': `${siteUrl}/#organization` },
  };
}

export function breadcrumbs(siteUrl: string, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${siteUrl}${t.path}` })),
  };
}

export function faqPage(qas: QA[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qas.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
  };
}

// A Course entry only for a live course, with fields we can fill truthfully.
function courseItem(siteUrl: string, c: Course) {
  return {
    '@type': 'Course',
    name: `${examLabel(c.id)}: ${c.exam}`,
    description: `Lessons, labs and slide decks to prepare for the ${c.exam} exam.`,
    url: `${siteUrl}${courseHref(c)}`,
    provider: { '@id': `${siteUrl}/#organization` },
    inLanguage: 'en',
  };
}

export function courseList(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Courses of the Kubestronaut Path',
    itemListElement: allCourses.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      ...(c.status === 'live'
        ? { item: courseItem(siteUrl, c) }
        : { name: `${examLabel(c.id)}: ${c.exam}`, url: `${siteUrl}${examPath(c.id)}` }),
    })),
  };
}
