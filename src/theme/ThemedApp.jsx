import { useMemo } from "react";

import {
  CssBaseline,
  ThemeProvider,
  useMediaQuery,
} from "@mui/material";

import { makeTheme } from "./theme";

/*
 * Dark mode follows prefers-color-scheme (plan [D2] — subtle dark
 * variant, no manual toggle). One theme instance per mode, switched by
 * media query. Extracted from main.jsx so main stays a pure bootstrap
 * file (react-refresh rule: files with components must export them).
 */
export function ThemedApp({ children }) {
  const prefersDark = useMediaQuery(
    "(prefers-color-scheme: dark)"
  );

  const theme = useMemo(
    () => makeTheme(prefersDark ? "dark" : "light"),
    [prefersDark]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {children}
    </ThemeProvider>
  );
}
