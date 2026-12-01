import { themeBootstrap } from "../lib/theme";

export default function ThemeHead() {
  return (
    <>
      {/* These stay in the root layout, outside route-specific Next metadata.
          The bootstrap intentionally changes only their media attributes. */}
      <meta name="theme-color" content="#f8f9fc" media="(prefers-color-scheme: light)" data-feed-theme-color="light" suppressHydrationWarning />
      <meta name="theme-color" content="#0a0a0a" media="(prefers-color-scheme: dark)" data-feed-theme-color="dark" suppressHydrationWarning />
      <script id="feed-theme-bootstrap" dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
    </>
  );
}
