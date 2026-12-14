import { Column, Meta, Schema } from "@once-ui-system/core";
import { ContactForm, Dashboard, Headline, Reveal, SpotlightBorder } from "@/components";
import { baseURL, home, gallery, person } from "@/resources";

export async function generateMetadata() {
  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
  });
}

/* Home Page Layout */
export default function Home() {
  return (
    <Column id={home.title} fill horizontal="center" style={{ scrollMarginTop: "8rem" }}>
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={`/api/og/generate?title=${encodeURIComponent(home.title)}`}
        author={{ name: person.name, url: `${baseURL}${home.path}`, image: `${baseURL}${person.image}` }}
      />
      <Column
        maxWidth="xl"
        position="relative"
        minHeight="100vh"
        top="18vh"
        horizontal="center"
        align="center"
        s={{ style: { top: "12vh" }}}
      >
        <Headline />
      </Column>
      <Reveal>
        <Column horizontal="center" minHeight="100vh">
          <SpotlightBorder
            primary="brand-on-background-weak"
            secondary="accent-on-background-weak"
            spread={90}
            falloff={300}
          >
            <Dashboard
              username={home.github}
              activity={home.activity}
              // Filter for the latest sport gallery I've created
              gallery={gallery.galleries.filter((item) => item.type === "sport").at(-1)?.link}
            />
          </SpotlightBorder>
        </Column>
      </Reveal>
      <Column horizontal="center" minHeight="80vh" align="center" paddingBottom="128">
        <ContactForm />
      </Column>
    </Column>
  );
}
