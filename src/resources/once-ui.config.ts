import { Geist_Mono, Rubik } from "next/font/google";
import { home } from "@/resources";
import type {
  DataStyleConfig,
  FontsConfig,
  RoutesConfig,
  SchemaConfig,
  StyleConfig,
} from "@/types";

export const baseURL: string = "https://hyperdrivemedia.co";

export const dataStyle: DataStyleConfig = {
  // flat | gradient | outline
  variant: "gradient",
  // categorical | divergent | sequential
  mode: "categorical",
  height: 24,
  axis: { stroke: "var(--neutral-alpha-weak)" },
  tick: {
    fill: "var(--neutral-on-background-weak)",
    fontSize: 11,
    line: false,
  },
};

export const heading = Rubik({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export const body = Rubik({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const label = Rubik({
  variable: "--font-label",
  subsets: ["latin"],
  display: "swap",
});

export const code = Geist_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
});

export const fonts: FontsConfig = {
  heading: heading,
  body: body,
  label: label,
  code: code,
};

export const routes: RoutesConfig = {
  "/": true,
  "/about": true,
  "/work": true,
  "/gallery": true,
};

export const schema: SchemaConfig = {
  logo: "",
  type: "Organization",
  name: "Hyperdrive Media",
  description: home.description,
  email: process.env.EMAIL_ADDRESS ?? "",
};

export const style: StyleConfig = {
  // dark | light | system
  theme: "dark",
  // sand | gray | slate | custom
  neutral: "gray",
  // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan | custom
  brand: "cyan",
  // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan | custom
  accent: "blue",
  // color | contrast
  solid: "contrast",
  // flat | plastic
  solidStyle: "flat",
  // rounded | playful | conservative
  border: "conservative",
  // filled | translucent
  surface: "translucent",
  // all | micro | macro
  transition: "all",
  // 90 | 95 | 100 | 105 | 110
  scaling: "100",
};
