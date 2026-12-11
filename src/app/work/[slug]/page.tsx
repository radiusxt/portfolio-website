import { notFound } from "next/navigation";
import {
  Animation,
  Column,
  Heading,
  Icon,
  IconButton,
  Line,
  Media,
  Meta,
  RevealFx,
  Row,
  Schema,
  SmartLink,
  Tag,
} from "@once-ui-system/core";
import { Loading, MDX, Reveal, Scroll } from "@/components";
import { about, baseURL, person, work } from "@/resources";
import { getImageRatios, getPosts } from "@/utils";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPosts().find((post) => post.slug === slug);

  if (!post) {
    return {};
  }

  return Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL: baseURL,
    image: post.metadata.image || `/api/og/generate?title=${encodeURIComponent(work.title)}`,
    path: `${work.path}/${post.slug}`,
  });
}

/* Case Study Page Layout */
export default async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = getPosts().sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  const index = posts.findIndex((post) => post.slug === slug);
  const post = posts[index];

  if (!post) {
    notFound();
  }

  const prev = posts[(index - 1 + posts.length) % posts.length];
  const next = posts[(index + 1) % posts.length];

  return (
    <Column maxWidth="l" direction="column" horizontal="center">
      <Schema
        as="article"
        baseURL={baseURL}
        path={`${work.path}/${post.slug}`}
        title={post.metadata.title}
        description={post.metadata.summary}
        datePublished={post.metadata.publishedAt}
        dateModified={post.metadata.publishedAt}
        image={post.metadata.image || `/api/og/generate?title=${encodeURIComponent(work.title)}`}
        author={{ name: person.name, url: `${baseURL}${about.path}`, image: `${baseURL}${person.image}` }}
      />
      <RevealFx translateY="16" fillWidth delay={0.1}>
        <Column fill maxWidth="l" horizontal="center" align="center" gap="56" paddingBottom="64">
          <Row fillWidth center gap="40">
            {posts.length > 1 &&
              <Scroll
                href={`${work.path}/${prev.slug}`}
                label={`Previous case study: ${prev.metadata.title}`}
              >
                <Animation triggerType="hover" slideRight={0.5} fade={1} reverse touch="disable">
                  <IconButton variant="ghost" size="xl" aria-hidden>
                    <Icon name="chevronLeft" size="l" />
                  </IconButton>
                </Animation>
              </Scroll>
            }
            <Heading variant="display-default-m" wrap="balance" style={{ lineHeight: "1.3" }}>
              {post.metadata.title}
            </Heading>
            {posts.length > 1 &&
              <Scroll
                href={`${work.path}/${next.slug}`}
                label={`Next case study: ${next.metadata.title}`}
              >
                <Animation triggerType="hover" slideLeft={0.5} fade={1} reverse touch="disable">
                  <IconButton variant="ghost" size="xl" aria-hidden>
                    <Icon name="chevronRight" size="l" />
                  </IconButton>
                </Animation>
              </Scroll>
            }
          </Row>
          <Row gap={post.metadata.publishedAt && post.metadata.link ? "64" : "0"}>
            <Heading as="h2" variant="heading-default-m" onBackground="neutral-weak">
              {post.metadata.publishedAt &&
                // US dates are displayed in "Month DD, YYYY"
                new Date(post.metadata.publishedAt).toLocaleString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              }
            </Heading>
            <Heading as="h3" variant="heading-default-m" onBackground="neutral-weak">
              {post.metadata.link &&
                <SmartLink href={post.metadata.link} unstyled>
                  {work.link}
                  <Icon name="arrowUpRight" size="s" />
                </SmartLink>
              }
            </Heading>
          </Row>
          <Heading
            as="h3"
            variant="heading-default-m"
            onBackground="neutral-weak"
            wrap="balance"
            style={{ lineHeight: 1.5 }}
          >
            {/* Inserts 2 spaces before and after '|' */}
            {post.metadata.team.map((member) => member.name).join("\u00A0 | \u00A0")}
          </Heading>
          {post.metadata.tags && post.metadata.tags.length > 0 && 
            <Row horizontal="center" gap="16" wrap>
              {post.metadata.tags.map((tag) => 
                <Tag key={tag} border="neutral-alpha-weak">
                  <Row vertical="center" gap="8">
                    <Icon
                      name={tag.toLowerCase().replace(/\./g, "")}
                      onBackground="neutral-weak"
                      size="s"
                      padding="2"
                    />
                    <Heading as="h4" variant="label-default-m" onBackground="neutral-weak" padding="2">
                      {tag}
                    </Heading>
                  </Row>
                </Tag>
              )}
            </Row>
          }
          <Loading
            fallback={
              <Media
                src=""
                maxWidth="m"
                aspectRatio="16/9"
                radius="xl-8"
                border="transparent"
                marginBottom="24"
                loading
              />
            }
          >
            <Media
              src={post.metadata.image}
              alt={post.metadata.title}
              maxWidth="m"
              radius="xl-8"
              border="neutral-medium"
              priority
              marginBottom="24"
            />
          </Loading>
          <Line maxWidth="40%" height="2" radius="m" />
        </Column>
      </RevealFx>
      <Reveal>
        <Column as="article" fill maxWidth="s" gap="xs" paddingBottom="48">
          <MDX source={post.content} imageRatios={getImageRatios(post.content)} />
        </Column>
      </Reveal>
    </Column>
  );
}
