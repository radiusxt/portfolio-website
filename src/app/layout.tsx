import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import classNames from "classnames";
import "lenis/dist/lenis.css";

import Script from "next/script";
import { Column, Flex, Meta, RevealFx } from "@once-ui-system/core";
import { Background, Footer, Header, Preloader, Providers, Transition } from "@/components";
import { baseURL, dataStyle, fonts, home, routes, style } from "@/resources";
import { getPosts } from "@/utils";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export async function generateMetadata() {
  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
    image: home.image,
  });
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const pages = [...Object.keys(routes), ...getPosts().map((post) => `/work/${post.slug}`)];

  return (
    <Flex
      as="html"
      lang="en-AU"
      data-theme={style.theme}
      fillWidth
      suppressHydrationWarning
      className={classNames(
        fonts.heading.variable,
        fonts.body.variable,
        fonts.label.variable,
        fonts.code.variable,
      )}
    >
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Script built from static config
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const root = document.documentElement;
                  const defaultTheme = '${style.theme}';
                  
                  // Set defaults from config
                  const config = ${JSON.stringify({
                    brand: style.brand,
                    accent: style.accent,
                    neutral: style.neutral,
                    solid: style.solid,
                    "solid-style": style.solidStyle,
                    border: style.border,
                    surface: style.surface,
                    transition: style.transition,
                    scaling: style.scaling,
                    "viz-style": dataStyle.variant,
                  })};
                  
                  // Apply default values
                  root.setAttribute('data-scroll-behavior', 'smooth');
                  history.scrollRestoration = 'manual';
                  
                  Object.entries(config).forEach(([key, value]) => {
                    root.setAttribute('data-' + key, value);
                  });
                  
                  // Resolve theme
                  const resolveTheme = (themeValue) => {
                    if (!themeValue || themeValue === 'system') {
                      return window.matchMedia('(prefers-color-scheme: dark)').matches
                        ? 'dark'
                        : 'light';
                    }
                    return themeValue;
                  };
                  
                  // Apply saved theme
                  if (!localStorage.getItem('data-theme') && defaultTheme !== 'system') {
                    localStorage.setItem('data-theme', defaultTheme);
                  }
                  
                  const savedTheme = localStorage.getItem('data-theme');
                  const resolvedTheme = resolveTheme(savedTheme);
                  root.setAttribute('data-theme', resolvedTheme);
                  
                  // Apply any saved style overrides
                  const styleKeys = Object.keys(config);
                  styleKeys.forEach(key => {
                    const value = localStorage.getItem('data-' + key);
                    if (value) {
                      root.setAttribute('data-' + key, value);
                    }
                  });
                } catch (e) {
                  console.error('Failed to initialize theme:', e);
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              })();
            `,
          }}
        />
      </head>
      <Providers>
        <Column
          fill
          as="body"
          position="relative"
          minHeight="100vh"
          background="page"
          marginTop="0"
        >
          <Background />
          <Preloader pages={pages}>
            {/* Page Content */}
            <Header />
            <Flex zIndex={0} flex={1} fill horizontal="center">
              <Transition>
                {children}
              </Transition>
            </Flex>
            <Transition>
              <RevealFx>
                <Footer />
              </RevealFx>
            </Transition>
          </Preloader>
        </Column>
        <Analytics />
        <SpeedInsights />
      </Providers>
    </Flex>
  );
}
