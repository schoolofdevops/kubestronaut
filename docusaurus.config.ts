import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// One place for the words that name the site. Change them here only.
const TITLE = 'Kubestronaut Path';
const TAGLINE = 'An open learning initiative by School of DevOps';

// Footer words, also used on the Licence page.
const LICENCE_NOTICE =
  '(c) School of DevOps. Licensed under CC BY-NC-SA 4.0: share and adapt with credit, not for commercial use, under the same licence.';
const DISCLAIMER =
  'This is an independent project of School of DevOps. It is not affiliated with, sponsored by or endorsed by the Cloud Native Computing Foundation or The Linux Foundation. Kubestronaut, Kubernetes and the exam names are trademarks of The Linux Foundation.';

const config: Config = {
  title: TITLE,
  tagline: TAGLINE,
  favicon: 'img/favicon.ico',

  url: 'https://kubestronaut.schoolofdevops.com',
  baseUrl: '/',
  organizationName: 'schoolofdevops',
  projectName: 'kubestronaut',
  trailingSlash: true,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  customFields: { licenceNotice: LICENCE_NOTICE, disclaimer: DISCLAIMER },

  future: { v4: true, faster: true },
  i18n: { defaultLocale: 'en', locales: ['en'] },
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },

  plugins: ['./plugins/exam-pages.js'],

  presets: [
    ['classic', {
      docs: false,
      blog: false,
      pages: {},
      sitemap: { changefreq: 'weekly', priority: 0.5, filename: 'sitemap.xml', ignorePatterns: ['/404/'] },
      theme: { customCss: './src/css/custom.css' },
    } satisfies Preset.Options],
  ],

  themeConfig: {
    image: 'img/share.png',
    metadata: [{ name: 'twitter:card', content: 'summary_large_image' }],
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: TITLE,
      items: [
        { to: '/courses/', label: 'Courses', position: 'left' },
        { to: '/kubestronaut/', label: 'Kubestronaut', position: 'left' },
        { to: '/golden-kubestronaut/', label: 'Golden Kubestronaut', position: 'left' },
        { to: '/faq/', label: 'Questions', position: 'left' },
        { to: '/about/', label: 'About', position: 'left' },
        { to: '/licence/', label: 'Licence', position: 'left' },
        { href: 'https://github.com/schoolofdevops/kubestronaut', label: 'GitHub', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        { title: 'This site', items: [
          { label: 'Courses', to: '/courses/' },
          { label: 'Kubestronaut', to: '/kubestronaut/' },
          { label: 'Golden Kubestronaut', to: '/golden-kubestronaut/' },
          { label: 'Questions and answers', to: '/faq/' },
          { label: 'About', to: '/about/' },
          { label: 'Licence', to: '/licence/' },
        ]},
        { title: 'School of DevOps', items: [
          { label: 'GitHub', href: 'https://github.com/schoolofdevops' },
        ]},
      ],
      copyright: `<p>${LICENCE_NOTICE}</p><p>${DISCLAIMER}</p>`,
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
  } satisfies Preset.ThemeConfig,
};

export default config;
