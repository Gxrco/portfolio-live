import { en } from '../src/content/en.ts'
import { es } from '../src/content/es.ts'
import { email, links, statValues } from '../src/content/index.ts'
import { projectInfo, publicCode, work } from '../src/content/projects.ts'

// Crawlers that do not run JavaScript only see index.html. Each language gets
// its own URL with metadata and the section text, built from the same content
// files the app renders. React replaces the static markup when it mounts.
export const origin = 'https://www.gerco.works'
export const pages = { en: '/', es: '/es/' } as const
export type Lang = keyof typeof pages
const content = { en, es }
const locale = { en: 'en_US', es: 'es_GT' }

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const bold = (s: string) =>
  escape(s)
    .split('**')
    .map((chunk, i) => (i % 2 ? `<strong>${chunk}</strong>` : chunk))
    .join('')
const list = (items: string[]) => `<ul>${items.map((s) => `<li>${s}</li>`).join('')}</ul>`

export function head(lang: Lang) {
  const t = content[lang],
    url = origin + pages[lang],
    other: Lang = lang === 'en' ? 'es' : 'en'
  const person = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    inLanguage: lang,
    name: t.seoTitle,
    description: t.seoDescription,
    mainEntity: {
      '@type': 'Person',
      '@id': origin + '/#person',
      name: 'Gerson Ramírez',
      alternateName: 'Gerco',
      url: origin + '/',
      email: 'mailto:' + email,
      jobTitle: t.career[0][0],
      worksFor: { '@type': 'Organization', name: 'Tigo Guatemala' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: t.edu[0][0] },
      knowsAbout: t.skills.filter(([name]) => name !== t.skills.at(-1)![0]).flatMap(([, ...s]) => s),
      sameAs: Object.values(links),
    },
  }
  return [
    `<title>${escape(t.seoTitle)}</title>`,
    `<meta name="description" content="${escape(t.seoDescription)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...(['en', 'es'] as const).map(
      (l) => `<link rel="alternate" hreflang="${l}" href="${origin + pages[l]}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${origin}/" />`,
    `<meta property="og:site_name" content="GERCO" />`,
    `<meta property="og:title" content="${escape(t.seoTitle)}" />`,
    `<meta property="og:description" content="${escape(t.seoDescription)}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${locale[lang]}" />`,
    `<meta property="og:locale:alternate" content="${locale[other]}" />`,
    `<meta property="og:image" content="${origin}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="GERCO" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

export function body(lang: Lang) {
  const t = content[lang]
  const project = (id: keyof typeof t.projects) => {
    const { title, tag, intro, sections } = t.projects[id]
    const { stack, repo } = projectInfo[id]
    return `<article><h3>${escape(title)}</h3><p>${escape(tag)}</p><p>${escape(intro)}</p>${sections
      .map(([h, p]) => `<h4>${escape(h)}</h4><p>${escape(p)}</p>`)
      .join('')}<p>${escape(stack.join(' · '))}</p>${repo ? `<a href="${repo}">${escape(t.repository)}</a>` : ''}</article>`
  }
  const sections = [
    `<p>${t.about.map(escape).join('</p><p>')}</p><dl>${statValues
      .map((n, i) => `<dt>${escape(t.stats[i])}</dt><dd>${n}</dd>`)
      .join('')}</dl>`,
    `<h3>Tigo Guatemala</h3>${list(t.career.map(([role, dates]) => `${escape(role)} · ${escape(dates)}`))}<p>${escape(t.summary)}</p>${list(t.achievements.map(bold))}`,
    `${work.map(project).join('')}<h3>${escape(t.codeTitle)}</h3>${publicCode.map(project).join('')}`,
    `${t.skills.map(([name, ...items]) => `<h3>${escape(name)}</h3>${list(items.map(escape))}`).join('')}<h3>${escape(t.cert)}</h3>${list(
      t.certs.map((c) => escape([c.name, c.issuer, 'year' in c ? c.year : ''].filter(Boolean).join(' · '))),
    )}<h3>${escape(t.education)}</h3>${t.edu
      .map(([title, date, text]) => `<h4>${escape(title)}</h4><p>${escape(date)}</p><p>${escape(text)}</p>`)
      .join('')}`,
    `<p>${escape(t.cta)}</p><p><a href="mailto:${email}">${email}</a></p>${list(
      Object.entries(links).map(([name, url]) => `<a href="${url}">${name}</a>`),
    )}`,
  ]
  const titles = [t.aboutTitle, ...t.nav.slice(1)]
  return `<div data-prerender><h1>Gerson Ramírez — ${escape(t.role)}</h1>${sections
    .map((html, i) => `<section><h2>${escape(titles[i])}</h2>${html}</section>`)
    .join('')}</div>`
}
