import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from "react";
import { type MDXRemoteProps, MDXRemote } from "next-mdx-remote/rsc";
import { slugify as transliterate } from "transliteration";
import {
  Accordion,
  AccordionGroup,
  Button,
  Card,
  CodeBlock,
  Column,
  Feedback,
  Grid,
  Heading,
  Icon,
  InlineCode,
  Line,
  List,
  ListItem,
  Media,
  type MediaProps,
  Row,
  SmartLink,
  Table,
  Text,
  type TextProps
} from "@once-ui-system/core";
import { Loading } from "@/components";

type CustomLinkProps = ComponentPropsWithoutRef<"a"> & { href: string };

interface PreElementProps extends ComponentPropsWithoutRef<"pre"> {
  children?: ReactElement<{
    className?: string;
    children?: string
  }>;
}

function CustomLink({ href, children, ...props }: CustomLinkProps) {
  if (href.startsWith("/")) {
    return (
      <SmartLink href={href} {...props}>
        {children}
      </SmartLink>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

function createImage(imageRatios: Record<string, string> = {}) {
  // biome-ignore lint/correctness/noComponentHookFactories: Only called in server-rendered MDX components
  return function MDXImage({ alt, src, ...props }: MediaProps & { src: string }) {
    if (!src) {
      console.error("Media requires a valid 'src'.");
      return;
    }

    return (
      <Loading
        fallback={
          <Media
            src=""
            width="m"
            radius="xl"
            border="transparent"
            aspectRatio={imageRatios[src] ?? "16/9"}
            marginBottom="4"
            loading
          />
        }
      >
        <Media
          src={src}
          alt={alt}
          width="m"
          radius="xl"
          border="neutral-medium"
          marginBottom="4"
          priority
          enlarge
          {...props}
        />
      </Loading>
    );
  };
}

function slugify(str: string): string {
  // Replace & with 'and'
  const strWithAnd = str.replace(/&/g, " and ");
  return transliterate(strWithAnd, { lowercase: true, separator: "-" }).replace(/--+/g, "-");
}

function createHeading(as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") {
  // biome-ignore lint/correctness/noComponentHookFactories: Called once per heading level at module scope, so each component is created only once.
  const CustomHeading = ({ children }: Omit<React.ComponentProps<typeof Heading>, "as" | "id">) => {
    const slug = slugify(children as string);
    
    return (
      <Heading
        as={as}
        id={slug}
        variant="display-default-s"
        align="center"
        marginY="12"
      >
        {children}
      </Heading>
    );
  };

  CustomHeading.displayName = `${as}`;
  return CustomHeading;
}

function createParagraph({ children }: TextProps) {
  return (
    <Heading
      as="h6"
      variant="body-default-l"
      wrap="wrap"
      marginY="12"
      style={{ lineHeight: "2" }}
    >
      {children}
    </Heading>
  );
}

function createInlineCode({ children }: { children: ReactNode }) {
  return <InlineCode>{children}</InlineCode>
}

function createCodeBlock(props: PreElementProps) {
  // For pre tags that contain code blocks
  if (props.children?.props?.className) {
    const { className, children } = props.children.props;

    // Extract language from className (format: language-xxx)
    const language = className.replace("language-", "");
    const label = language.charAt(0).toUpperCase() + language.slice(1);

    return (
      <CodeBlock
        marginY="12"
        codes={[{
          code: children ?? "",
          language,
          label,
        }]}
        copyButton={true}
      />
    );
  }

  // Fallback for other pre tags or empty code blocks
  return <pre {...props} />;
}

function createList({ children }: { children: ReactNode }) {
  return <List>{children}</List>;
}

function createListItem({ children }: { children: ReactNode }) {
  return (
    <Heading
      as="p"
      variant="body-default-l"
      wrap="wrap"
      marginY="4"
      style={{ lineHeight: "2" }}
    >
      <ListItem>
        {children}
      </ListItem>
    </Heading>
  );
}

function createHR() {
  return (
    <Row fillWidth horizontal="center">
      <Line maxWidth="40" />
    </Row>
  );
}

const components = {
  p: createParagraph,
  h1: createHeading("h1"),
  h2: createHeading("h2"),
  h3: createHeading("h3"),
  h4: createHeading("h4"),
  h5: createHeading("h5"),
  h6: createHeading("h6"),
  img: createImage(),
  a: CustomLink,
  code: createInlineCode,
  pre: createCodeBlock,
  ol: createList,
  ul: createList,
  li: createListItem,
  hr: createHR,
  Heading,
  Text,
  CodeBlock,
  InlineCode,
  Accordion,
  AccordionGroup,
  Table,
  Feedback,
  Button,
  Card,
  Grid,
  Row,
  Column,
  Icon,
  Media,
  SmartLink,
};

type MDXProps = MDXRemoteProps & {
  components?: Partial<typeof components>;
  imageRatios?: Record<string, string>;
};

export function MDX({ imageRatios, ...props }: MDXProps) {
  return (
    <MDXRemote
      {...props}
      components={{
        ...components,
        img: createImage(imageRatios),
        ...(props.components || {})
      }}
    />
  );
}
