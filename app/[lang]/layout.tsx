import './globals.css'

import type { Metadata, Viewport } from 'next'
import type { WebSite, WithContext } from 'schema-dts'

import type { Locale, PageProps } from '@/types'

import { Analytics } from '@vercel/analytics/react'

import { metadataBase, THEME } from '@/constants'
import { Background, BottomBar, Footer, Main, TopBar } from '@/design-system'
import { i18n } from '@/i18n.config'
import { getAbsoluteURL, getMetaImage } from '@/lib'
import { ScrollProvider } from '@/providers'
import { getDictionary } from '@/scripts'
import { firaCode, lora, montserrat } from '@/theme/fonts'
import { openGraph, twitter } from '../shared-metadata'

const initialThemeScript = `try{const t=localStorage.getItem('${THEME.storageKey}');if(t==='light'||t==='dark')document.documentElement.setAttribute('${THEME.attribute}',t)}catch(_){}`

export const viewport: Viewport = {
  colorScheme: 'light dark'
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params

  const { lang } = params

  const { layout, page } = await getDictionary(lang)
  const metaImageParams = {
    title: page.home.metadata.title,
    subtitle: layout.root.metadata.title,
    alt: page.home.metadata.image.alt
  }

  return {
    title: {
      template: `%s | ${layout.root.metadata.title}`,
      default: layout.root.metadata.title
    },
    generator: layout.root.metadata.generator,
    applicationName: 'gorzelinski.com',
    authors: {
      name: layout.root.metadata.title,
      url: getAbsoluteURL('/', lang)
    },
    creator: layout.root.metadata.title,
    publisher: layout.root.metadata.title,
    metadataBase,
    openGraph: {
      ...(await openGraph(lang)),
      images: getMetaImage('og', lang, metaImageParams)
    },
    twitter: {
      ...twitter(),
      images: getMetaImage('twitter', lang, metaImageParams)
    }
  }
}

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

export default async function RootLayout(props: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const params = await props.params

  const { children } = props

  const { lang } = params as { lang: Locale }
  const dictionary = await getDictionary(lang)
  const jsonLd: WithContext<WebSite> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    inLanguage: lang,
    url: getAbsoluteURL('/', lang),
    name: dictionary.layout.root.metadata.name,
    author: {
      '@type': 'Person',
      name: dictionary.layout.root.metadata.author
    }
  }

  return (
    <html
      className={`${montserrat.variable} ${lora.variable} ${firaCode.variable}`}
      lang={lang}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <script
          id="initial-theme-script"
          dangerouslySetInnerHTML={{ __html: initialThemeScript }}
        />
        <script
          id="jsonld-layout-root"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Background data-testid="background">
          <ScrollProvider>
            <TopBar lang={lang} dictionary={dictionary} />
            <Main>{children}</Main>
            <Footer lang={lang} dictionary={dictionary} />
            <BottomBar lang={lang} dictionary={dictionary} />
          </ScrollProvider>
        </Background>
        <Analytics />
      </body>
    </html>
  )
}
