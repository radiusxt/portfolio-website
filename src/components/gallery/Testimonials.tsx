import { Column, Flex, Heading, Mask, Row } from "@once-ui-system/core";
import { Reveal } from "@/components";
import { gallery } from "@/resources";

/* Client Testimonials */
export function Testimonials() {
  return (
    <Row
      fillWidth
      gap="40"
      s={{
        direction: "column",
        style: { textAlign: "center", minWidth: "90vw" },
      }}
    >
      {/* Section Header */}
      <Row position="sticky" fillWidth height="100vh">
        <Reveal>
          <Column fillWidth top="30vh" gap="32" s={{ style: { top: "10vh" }}}>
            <Heading as="h1" variant="display-default-m">
              {gallery.subtitle}
            </Heading>
            <Heading as="h2" variant="heading-default-m">
              {gallery.subkicker}
            </Heading>
          </Column>
          <Mask
            fitWidth
            center
            x={50}
            y={50}
            radius={40}
            s={{ hide: true }}
          >
            <Flex width="1" height="75vh" solid="brand-strong" radius="full" />
          </Mask>
        </Reveal>
      </Row>
      {/* Testimonials */}
      <Column fillWidth s={{ style: { marginTop: "-100vh" }}}>
        <Reveal direction="column">
          {gallery.testimonials.map((testimonial, i) =>
            <Row key={testimonial.person} position="sticky" fillWidth height="100vh">
              <Column
                fillWidth
                fitHeight
                vertical="center"
                minHeight="30vh"
                top={`calc(25vh + ${i * 2}vh)`}
                background="neutral-weak"
                border="neutral-alpha-medium"
                radius="xl"
                padding="32"
                gap="12"
                s={{ style: { minHeight: "40vh" }}}
              >
                <Heading
                  as="p"
                  variant="body-default-l"
                  onBackground="neutral-strong"
                  wrap="pretty"
                  paddingBottom="12"
                  style={{ lineHeight: "1.5" }}
                >
                  {testimonial.testimonial}
                </Heading>
                <Heading as="h2" variant="heading-default-l" onBackground="accent-weak">
                  {testimonial.person}
                </Heading>
                <Heading as="h3" variant="body-default-m" onBackground="accent-medium">
                  {testimonial.organisation}
                </Heading>
              </Column>
            </Row>
          )}
        </Reveal>
      </Column>
    </Row>
  );
}
