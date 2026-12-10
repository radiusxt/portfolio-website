export interface OgData {
  title: string;
  image: string;
  url: string;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/* Returns the content of a <meta> tag by its property or name, in either attribute order */
function getMeta(html: string, key: string) {
  const match =
    html.match(new RegExp(
      `<meta[^>]*(?:property|name)="${key}"[^>]*content="([^"]+)"`, "i"
    )) ??
    html.match(new RegExp(
      `<meta[^>]*content="([^"]+)"[^>]*(?:property|name)="${key}"`, "i"
    ));

  return match?.[1].trim() ?? "";
}

/* Decodes the named and numeric HTML entities that appear in page titles */
function decodeEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, entity: string) => {
    if (!entity.startsWith("#")) {
      return ENTITIES[entity.toLowerCase()] ?? match;
    }

    const hex = entity[1].toLowerCase() === "x";
    const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}

/* Fetches a page's Open Graph title and image on the server, cached for a day */
export async function getOgData(url: string): Promise<OgData | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "bot" },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 60 * 60 * 24 },
    });

    if (!response.ok) {
      return null;
    }

    const html = await response.text();
    const image = getMeta(html, "og:image");
    const title = getMeta(html, "og:title") ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];

    return {
      title: decodeEntities(title ?? "")
        .replace(/\s*by\s+Hyperdrive\s+Media/gi, "")
        .trim(),
      image: image && new URL(image, url).toString(),
      url,
    };
  } catch {
    return null;
  }
}
