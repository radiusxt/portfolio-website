import 'server-only';
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";

export type Post = {
  metadata: Metadata;
  slug: string;
  content: string;
}

export type Team = {
  name: string;
  linkedIn?: string;
};

type Metadata = {
  title: string;
  subtitle?: string;
  publishedAt: string;
  summary: string;
  image: string;
  tags?: string[];
  team: Team[];
  link?: string;
};

/* Returns an mdx file from a path */
function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) {
    notFound();
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

/* Returns content inside an mdx file */
function readMDXFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);
  const metadata: Metadata = {
    title: data.title || "",
    subtitle: data.subtitle || "",
    publishedAt: data.publishedAt,
    summary: data.summary || "",
    image: data.image || "",
    tags: data.tags || [],
    team: data.team || [],
    link: data.link || "",
  };

  return { metadata, content };
}

/* Replaces [slug] with page title */
function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir);
  
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));
    return { metadata, slug, content };
  });
}

/* Return all projects inside of ${CWD}/src/app/work/projects */
export function getPosts() {
  const postsDir = path.join(process.cwd(), "src", "app", "work", "projects");
  return getMDXData(postsDir);
}

/* Reads the pixel size of a PNG or JPEG from its header */
function getImageSize(buffer: Buffer): { width: number; height: number } | undefined {
  // PNG: the IHDR chunk always comes first, with width and height after its type
  if (buffer.toString("hex", 0, 8) === "89504e470d0a1a0a") {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }

  // JPEG: walk the segments until a start-of-frame marker, which holds the size
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;

    while (offset + 9 < buffer.length && buffer[offset] === 0xff) {
      const marker = buffer[offset + 1];

      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return {
          width: buffer.readUInt16BE(offset + 7),
          height: buffer.readUInt16BE(offset + 5),
        };
      }

      offset += 2 + buffer.readUInt16BE(offset + 2);
    }
  }

  return undefined;
}

/* Aspect ratio of each local Markdown image in MDX content, keyed by src */
export function getImageRatios(content: string) {
  const ratios: Record<string, string> = {};

  for (const [, src] of content.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)) {
    try {
      const size = getImageSize(fs.readFileSync(path.join(process.cwd(), "public", src)));

      if (size?.width && size.height) {
        ratios[src] = `${size.width}/${size.height}`;
      }
    } catch {
      // Missing images keep the default skeleton ratio
    }
  }

  return ratios;
}
