import {
  Card,
  Column,
  Heading,
  Line,
  Media,
  OgCard,
  ProgressBar,
  Row,
  Skeleton,
  TiltFx,
} from "@once-ui-system/core";
import { GitHubGraph, Loading } from "@/components";
import { getLastCommit, getOgData } from "@/lib";
import type { Entry, GitHubEntry } from "@/types";

interface DashboardProps {
  username: string;
  activity: Array<Entry | GitHubEntry>;
  gallery?: string;
}

/* Resolves entries into well-formed objects */
async function resolveItem(item: Entry | GitHubEntry): Promise<Omit<Entry, "type">> {
  if (!item.type) {
    return { title: item.title, message: item.message, progress: item.progress };
  }

  const message = await getLastCommit(item.name);
  return { title: item.title, message: message ?? "", progress: item.progress };
}

/* A dashboard component displaying what I'm working on */
export async function Dashboard({ username, activity, gallery }: DashboardProps) {
  const [items, og] = await Promise.all([
    Promise.all(activity.map(resolveItem)),
    gallery ? getOgData(gallery) : null,
  ]);

  return (
    <Column fillWidth gap="32">
      <Column gap="12">
        {/* Headings */}
        <Row center gap="16">
          <Row flex="2" paddingLeft="12">
            <Heading as="h2" variant="label-default-s" onBackground="neutral-weak">
              Title
            </Heading>
          </Row>
          <Row flex="4" paddingRight="24" s={{ hide: true }}>
            <Heading as="h2" variant="label-default-s" onBackground="neutral-weak">
              Message
            </Heading>
          </Row>
          <Row center flex="1" paddingRight="16">
            <Heading as="h2" variant="label-default-s" onBackground="neutral-weak">
              Progress
            </Heading>
          </Row>
        </Row>
        {/* Items */}
        {items.map((item) =>
          <Row
            key={item.title}
            center
            background="neutral-medium"
            radius="l"
            border="neutral-alpha-medium"
            padding="12"
          >
            <Column flex="2" overflow="hidden" style={{ contain: "inline-size" }}>
              <Heading
                as="h3"
                variant="body-default-s"
                onBackground="neutral-strong"
                wrap="nowrap"
                truncate
                marginRight="24"
              >
                {item.title}
              </Heading>
            </Column>
            <Column
              flex="4"
              overflow="hidden"
              style={{ contain: "inline-size" }}
              s={{ hide: true }}
            >
              <Heading
                as="p"
                variant="body-default-s"
                onBackground="neutral-medium"
                wrap="nowrap"
                truncate
                marginRight="24"
              >
                {item.message ?? ""}
              </Heading>
            </Column>
            <Column flex="1" textVariant="body-default-s">
              <Heading as="div" variant="body-default-s">
                <ProgressBar
                  value={item.progress}
                  labelPosition="right"
                  barBackground="accent-strong"
                  aria-label={`${item.title}`}
                  aria-valuenow={item.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                />
              </Heading>
            </Column>
          </Row>
        )}
      </Column>
      <Line background="brand-strong" height="1" radius="l" />
      <Column fillWidth gap="12" style={{ marginBottom: "-0.5rem" }}>
        <GitHubGraph username={username} />
      </Column>
      <Line background="brand-strong" height="1" radius="l" />
      {og?.image &&
        <Loading
          fallback={
            <Column overflow="hidden">
              <Card
                direction="row"
                vertical="center"
                width="s"
                border="neutral-alpha-medium"
                radius="xl"
                gap="4"
                s={{
                  direction: "column",
                  style: { width: "60vw" },
                }}
              >
                <Media
                  src=""
                  minWidth={16}
                  maxWidth={24}
                  aspectRatio="16/9"
                  radius="l"
                  border="neutral-alpha-weak"
                  loading
                />
                <Column fillWidth paddingX="32" paddingY="24" s={{ horizontal: "center" }}>
                  <Skeleton shape="line" height="s" marginY="4" />
                </Column>
              </Card>
            </Column>
          }
        >
          <TiltFx intensity={1}>
            <OgCard
              direction="row"
              ogData={og}
              favicon={false}
              description={false}
              width="s"
              size="l"
              border="neutral-alpha-medium"
              radius="xl"
              s={{
                direction: "column",
                style: { width: "60vw", textAlign: "center" },
              }}
            />
          </TiltFx>
        </Loading>
      }
    </Column>
  );
}
