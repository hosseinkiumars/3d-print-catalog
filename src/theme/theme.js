import { createTheme } from "@mui/material/styles";

/*
 * Design tokens — warm studio palette (plan [D2], section 6).
 *
 * One source of truth for both modes; the dark variant is a subtle warm
 * dark and follows prefers-color-scheme (no manual toggle). The orange
 * #e85d04 stays the single accent in both modes — in dark mode it is
 * lifted slightly for contrast, same hue family.
 */

export const brand = {
  accent: "#e85d04",
};

const palettes = {
  light: {
    background: "#f7f5f2",
    surface: "#ffffff",
    ink: "#141414",
    inkHover: "#2e2b27",
    textSecondary: "#6e6961",
    divider: "rgba(20, 17, 12, 0.10)",
    headerGlass: "rgba(247, 245, 242, 0.82)",
    accent: "#e85d04",
    accentHover: "#c94f03",
    primaryContrast: "#ffffff",
    cardShadow:
      "0 1px 2px rgba(20, 17, 12, 0.04), 0 12px 32px rgba(20, 17, 12, 0.07)",
    cardShadowHover:
      "0 2px 4px rgba(20, 17, 12, 0.05), 0 18px 44px rgba(20, 17, 12, 0.11)",
    tone1: "#f7f5f2",
    tone2: "#f2efe9",
    tone3: "#efe9e2",
  },

  dark: {
    background: "#16130f",
    surface: "#201c17",
    ink: "#f2ede4",
    inkHover: "#ddd5c8",
    textSecondary: "#a59d90",
    divider: "rgba(242, 237, 228, 0.12)",
    headerGlass: "rgba(22, 19, 15, 0.80)",
    accent: "#f0761c",
    accentHover: "#ff8a33",
    primaryContrast: "#17130f",
    cardShadow: "none",
    cardShadowHover:
      "0 2px 4px rgba(0, 0, 0, 0.3), 0 18px 44px rgba(0, 0, 0, 0.4)",
    tone1: "#16130f",
    tone2: "#1a1611",
    tone3: "#1e1913",
  },
};

export function makeTheme(mode = "light") {
  const t = palettes[mode] ?? palettes.light;

  return createTheme({
    direction: "rtl",

    palette: {
      mode,

      primary: {
        main: t.ink,
        contrastText: t.primaryContrast,
      },

      secondary: {
        main: t.accent,
        contrastText: "#ffffff",
      },

      background: {
        default: t.background,
        paper: t.surface,
      },

      text: {
        primary: t.ink,
        secondary: t.textSecondary,
      },

      divider: t.divider,
    },

    typography: {
      fontFamily: [
        "Vazirmatn",
        "Tahoma",
        "Arial",
        "sans-serif",
      ].join(","),

      h1: {
        fontWeight: 800,
        letterSpacing: "-0.02em",
        lineHeight: 1.2,
      },

      h2: {
        fontWeight: 800,
        letterSpacing: "-0.02em",
        lineHeight: 1.25,
      },

      h3: {
        fontWeight: 750,
        letterSpacing: "-0.015em",
      },

      h4: {
        fontWeight: 700,
      },

      h5: {
        fontWeight: 700,
      },

      h6: {
        fontWeight: 700,
      },

      body1: {
        lineHeight: 1.9,
      },

      body2: {
        lineHeight: 1.8,
      },

      button: {
        fontWeight: 600,
      },
    },

    shape: {
      borderRadius: 16,
    },

    spacing: 8,

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            scrollBehavior: "smooth",
          },

          body: {
            backgroundColor: t.background,
            /*
             * Header glass tint as a CSS variable so layout components
             * stay theme-agnostic; it flips with the mode automatically.
             */
            "--glass-header": t.headerGlass,
            "--img-placeholder": mode === "dark"
              ? "#26221c"
              : "#eeeae3",
            "--card-shadow-hover": t.cardShadowHover,

            /*
             * Ambient background tone stops (redesign v2 §9): the fixed
             * background layers crossfade between these as sections with
             * data-tone scroll into view. Same warm family, both modes.
             */
            "--tone-1": t.tone1,
            "--tone-2": t.tone2,
            "--tone-3": t.tone3,

            /*
             * Editorial display type scale (redesign v2 §2.2): oversized
             * clamp()-driven sizes for hero/section headings, plus the
             * tiny "mono-feel" label size. Huge and tiny in tension.
             */
            "--display-xl": "clamp(3.2rem, 8vw, 6.75rem)",
            "--display-lg": "clamp(2.25rem, 5vw, 4rem)",
            "--display-md": "clamp(1.55rem, 3vw, 2.4rem)",
            "--label-xs": "0.72rem",
          },

          "*": {
            boxSizing: "border-box",
          },

          "::selection": {
            backgroundColor: t.ink,
            color: t.background,
          },

          /* Shared keyframes — referenced by page/section components. */

          "@keyframes page-enter": {
            from: {
              opacity: 0,
              transform: "translateY(14px)",
            },
            to: {
              opacity: 1,
              transform: "none",
            },
          },

          "@keyframes fade-up": {
            from: {
              opacity: 0,
              transform: "translateY(18px)",
            },
            to: {
              opacity: 1,
              transform: "none",
            },
          },

          "@keyframes fade-in": {
            from: {
              opacity: 0,
            },
            to: {
              opacity: 1,
            },
          },

          "@keyframes fade-out": {
            from: {
              opacity: 1,
            },
            to: {
              opacity: 0,
            },
          },

          "@keyframes page-in": {
            from: {
              opacity: 0,
              transform: "translateY(14px)",
            },
            to: {
              opacity: 1,
              transform: "none",
            },
          },

          /*
           * Motion pass rule: everything animated on this site collapses
           * to near-instant when the user asks for reduced motion.
           */
          "@media (prefers-reduced-motion: reduce)": {
            "*, *::before, *::after": {
              animationDuration: "0.01ms !important",
              animationIterationCount: "1 !important",
              transitionDuration: "0.01ms !important",
              scrollBehavior: "auto !important",
            },
          },
        },
      },

      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },

        styleOverrides: {
          root: {
            minHeight: 44,
            paddingInline: 22,
            borderRadius: 12,
            textTransform: "none",
            fontWeight: 600,
          },

          containedPrimary: {
            backgroundColor: t.ink,
            color: t.primaryContrast,

            "&:hover": {
              backgroundColor: t.inkHover,
            },
          },

          containedSecondary: {
            backgroundColor: t.accent,

            "&:hover": {
              backgroundColor: t.accentHover,
            },
          },

          outlined: {
            borderColor: t.divider,

            "&:hover": {
              borderColor: t.ink,
              backgroundColor: isDark(t)
                ? "rgba(242, 237, 228, 0.06)"
                : "rgba(20, 17, 12, 0.04)",
            },
          },
        },
      },

      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            border: `1px solid ${t.divider}`,
            boxShadow: t.cardShadow,
            overflow: "hidden",
            backgroundColor: t.surface,
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
          },
        },
      },

      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: t.divider,
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },

      MuiContainer: {
        defaultProps: {
          maxWidth: "lg",
        },
      },
    },
  });
}

function isDark(t) {
  return t === palettes.dark;
}

export default makeTheme;
