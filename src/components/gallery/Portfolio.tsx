import {
  AutoScroll,
  Card,
  Column,
  Fade,
  OgCard,
  Media,
  Skeleton,
  TiltFx,
} from "@once-ui-system/core";
import { Loading, Reveal } from "@/components";
import { getOgData } from "@/lib";
import { gallery } from "@/resources";

/* Photography Portfolio */
export async function Portfolio() {
  const cards = await Promise.all(
    gallery.galleries.map(async (item) => ({
      ...item,
      og: await getOgData(item.link),
    })),
  );

  const sport = cards.filter((card) => card.type === "sport");
  const travel = cards.filter((card) => card.type === "travel");

  return (
    <Column fill center s={{ style: { minWidth: "100vw" }}}>
      {Object.entries({ sport, travel }).map(([type, galleries], index) =>
        <Reveal key={type}>
          <Fade
            position="absolute"
            zIndex={1}
            fillHeight
            top="0"
            left="0"
            to="right"
            width="80"
          />
          <AutoScroll speed="medium" hover="slow" reverse={index % 2 === 0}>
            {galleries.map(({ link, og }) =>
              <Column key={link} center margin="16" s={{ style: { width: "60vw" }}}>
                <Loading
                  fallback={
                    <Card
                      direction="column"
                      width="20vw"
                      border="neutral-alpha-medium"
                      radius="l"
                      gap="4"
                      s={{ style: { width: "60vw" }}}
                    >
                      <Media
                        src=""
                        aspectRatio="16/9"
                        border="neutral-alpha-weak"
                        radius="l"
                        loading
                      />
                      <Column fillWidth horizontal="center" paddingX="20" paddingY="16">
                        <Skeleton shape="line" height="s" marginY="4" />
                      </Column>
                    </Card>
                  }
                >
                  <TiltFx intensity={2}>
                    <OgCard
                      ogData={og}
                      description={false}
                      favicon={false}
                      width="20vw"
                      align="center"
                      border="neutral-alpha-medium"
                      s={{ style: { width: "60vw" }}}
                    />
                  </TiltFx>
                </Loading>
              </Column>
            )}
          </AutoScroll>
          <Fade
            position="absolute"
            zIndex={1}
            fillHeight
            top="0"
            right="0"
            to="left"
            width="80"
            s={{ style: { marginRight: "-4px" }}}
          />
        </Reveal>
      )}
    </Column>
  );
}
