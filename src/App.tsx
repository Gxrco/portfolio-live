import { lazy, Suspense, useLayoutEffect, useState, useEffect } from 'react'
import { Hero } from './hero/Hero'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Content, initialLanguage, languages, ids, paths } from './content'
import { initialAnchor, initScroll } from './lib/scroll'
import { About } from './sections/About'
import { Experience } from './sections/Experience'
import { Skills } from './sections/Skills'
import { Projects } from './sections/Projects'
import { Contact } from './sections/Contact'
import { KeycapView, Ready } from './three-inline/KeycapView'
import { mobile, reduced, webgl } from './lib/capabilities'
const InlineCanvas = lazy(() => import('./three-inline/InlineCanvas'))
const sections = [About, Experience, Projects, Skills, Contact]
export default function App() {
  const [lang, change] = useState(initialLanguage)
  const [inline, activate] = useState(false)
  const [native, setNative] = useState(mobile.matches)
  useLayoutEffect(() => {
    const sync = () => setNative(mobile.matches)
    mobile.addEventListener('change', sync)
    return () => mobile.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (!webgl) return
    const preload = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          activate(true)
          preload.disconnect()
        }
      },
      { rootMargin: '140% 0px' },
    )
    preload.observe(document.getElementById('portfolio')!)
    return () => preload.disconnect()
  }, [])
  useLayoutEffect(() => initScroll(native), [native])
  useLayoutEffect(initialAnchor, [])
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    // Each language has its own crawlable URL. Switching keeps the section anchor.
    if (location.pathname !== paths[lang])
      history.replaceState(history.state, '', paths[lang] + location.search + location.hash)
    document.title = languages[lang].seoTitle
    document.querySelector('meta[name=description]')?.setAttribute('content', languages[lang].seoDescription)
    try {
      localStorage.setItem('gerco.lang', lang)
    } catch {}
  }, [lang])
  useEffect(() => {
    if (reduced) return
    const obs = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.animate(
          [
            { opacity: 0, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 540,
            delay: (Array.from(e.target.parentElement!.children).indexOf(e.target) % 5) * 60,
            fill: 'backwards',
            easing: 'ease-out',
          },
        )
        obs.unobserve(e.target)
      }),
    )
    document
      .querySelectorAll('#portfolio p,.job li,.stats>div,.stack>div')
      .forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])
  return (
    <Content.Provider value={languages[lang]}>
      <main>
        <Hero />
        <Ready.Provider value={inline ? (native ? 'inline' : 'live') : null}>
          <div id="portfolio">
            {sections.map((Block, i) => (
              <section key={ids[i]} id={ids[i]} aria-labelledby={ids[i] + '-title'} tabIndex={-1}>
                <Block />
                {i < 4 && <KeycapView label={['Tab', '/', '{ }', '⌘'][i]} kind="float" />}
              </section>
            ))}
          </div>
        </Ready.Provider>
      </main>
      <Header lang={lang} change={change} />
      <Footer />
      {inline && !native && (
        <Suspense>
          <InlineCanvas />
        </Suspense>
      )}
    </Content.Provider>
  )
}
