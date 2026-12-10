import {
  AutoScroll,
  Column,
  Fade,
  Media,
  RevealFx,
  TiltFx
} from "@once-ui-system/core";
import { Loading } from "@/components";
import { gallery } from "@/resources";

/* Gallery Highlights */
export function Highlights() {
  const perRow = Math.ceil(gallery.images.length / 3);
  const [top, middle, bottom] = [0, 1, 2].map((row) =>
    gallery.images.slice(row * perRow, (row + 1) * perRow),
  );

  return (
    <Column fill center s={{ style: { minWidth: "100vw" }}}>
      {Object.entries({ top, middle, bottom }).map(([id, images], index) => 
        <RevealFx key={id} translateY="16" delay={0.6 + 0.4 * index}>
          <Fade
            position="absolute"
            zIndex={1}
            fillHeight
            top="0"
            left="0"
            to="right"
            width="80"
          />
          <AutoScroll speed="slow" hover="slow" reverse={index % 2 === 0}>
            {images.map((image) =>
              <Column
                key={image.src}
                center
                width="20vw"
                margin="16"
                s={{ style: { minWidth: "60vw" }}}
              >
                <Loading
                  fallback={
                    <Media src="" aspectRatio="3/2" radius="xl" loading />
                  }
                >
                  <TiltFx intensity={2.5}>
                    <Media src={image.src} priority radius="xl" />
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
            s={{ style: { marginRight: "-4px" } }}
          />
        </RevealFx>
      )}
    </Column>
  );
}
