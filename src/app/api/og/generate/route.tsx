import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { about, gallery, home, person, work } from "@/resources";

export const runtime = "nodejs";

// Only page titles get an image, so the route can't be used to put arbitrary text next
// to your photo, and each image is rendered once then cached
const TITLES = [home.title, about.title, work.title, gallery.title];

/* Open Graph image for a page title, built from local files only */
export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get("title");

  if (!title || !TITLES.includes(title)) {
    return new Response("Not found", { status: 404 });
  }

  // Literal paths, so only these two files are bundled with the route. A path built from
  // person.image would bundle all of public/, so update this one if the avatar changes.
  const [font, avatar] = await Promise.all([
    readFile(join(process.cwd(), "src/app/api/og/generate/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "public/images/brand/avatar.jpg"), "base64"),
  ]);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: "6rem",
        background: "#151515",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "4rem",
          fontStyle: "normal",
          color: "white",
        }}
      >
        <span
          style={{
            padding: "1rem",
            fontSize: "6rem",
            lineHeight: "8rem",
            letterSpacing: "-0.05em",
            whiteSpace: "wrap",
            textWrap: "balance",
            overflow: "hidden",
          }}
        >
          {title}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "5rem",
          }}
        >
          {/* biome-ignore lint/performance/noImgElement: ImageResponse renders with Satori, can't use next/image. */}
          <img
            src={`data:image/jpeg;base64,${avatar}`}
            alt=""
            style={{
              width: "12rem",
              height: "12rem",
              objectFit: "cover",
              borderRadius: "100%",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <span
              style={{
                fontSize: "4.5rem",
                lineHeight: "4.5rem",
                whiteSpace: "pre-wrap",
                textWrap: "balance",
              }}
            >
              {person.name}
            </span>
            <span
              style={{
                fontSize: "2.5rem",
                lineHeight: "2.5rem",
                whiteSpace: "pre-wrap",
                textWrap: "balance",
                opacity: "0.6",
              }}
            >
              {person.role}
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1280,
      height: 720,
      fonts: [
        {
          name: "Geist",
          data: font,
          style: "normal",
        },
      ],
      // Browsers keep it for a day and Vercel's CDN until the next deploy
      headers:
        process.env.NODE_ENV === "production"
          ? { "Cache-Control": "public, max-age=86400, s-maxage=31536000" }
          : undefined,
    },
  );
}
