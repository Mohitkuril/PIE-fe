import { ThemeProvider } from "@pie/ui";
import New2 from "./views/New2";

export function PublicPage() {
  return <ThemeProvider defaultTheme="dark"><New2 /></ThemeProvider>;
}
