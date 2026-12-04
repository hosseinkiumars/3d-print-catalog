import { useEffect, useRef } from "react";

import { useLocation } from "react-router-dom";

import { Box } from "@mui/material";

/*
 * Ambient background tone shift (redesign v2 plan §9, folded into R1).
 *
 * The page drifts between 2-3 tone stops of the warm palette family as
 * the user scrolls. Implementation: three fixed background layers whose
 * opacity crossfades based on which section is in view — driven by
 * IntersectionObserver class toggles, NO scroll handlers / rAF loops,
 * zero layout shift.
 *
 * Sections opt in with data-tone="1|2|3". Reduced motion: the global
 * reduced-motion block kills the transition AND this component never
 * activates the layers (the plain body background stop stays).
 */

export default function BackgroundTone() {
  const rootRef = useRef(null);

  /*
   * Toned sections live inside routed pages and unmount on navigation —
   * re-scan (and re-observe) whenever the route changes.
   */
  const location = useLocation();

  useEffect(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return undefined;
    }

    const root = rootRef.current;

    if (!root) {
      return undefined;
    }

    const layers = Array.from(
      root.querySelectorAll(".bg-tone-layer")
    );

    const sections = Array.from(
      document.querySelectorAll(
        "[data-tone]:not(.bg-tone-layer)"
      )
    );

    if (sections.length === 0) {
      return undefined;
    }

    let activeTone = 1;

    const setActive = (tone) => {
      if (tone === activeTone) {
        return;
      }

      activeTone = tone;

      layers.forEach((layer) => {
        layer.classList.toggle(
          "bg-tone-active",
          layer.dataset.tone === String(tone)
        );
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        /* Pick the currently most-visible toned section. */
        let best = null;

        entries.forEach((entry) => {
          if (
            entry.isIntersecting &&
            (!best ||
              entry.intersectionRatio >
                best.intersectionRatio)
          ) {
            best = entry;
          }
        });

        if (best) {
          setActive(
            Number(best.target.dataset.tone) || 1
          );
        }
      },
      {
        threshold: [0.15, 0.4, 0.75],
      }
    );

    sections.forEach((section) =>
      observer.observe(section)
    );

    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <Box
      ref={rootRef}
      aria-hidden="true"
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",

        "& .bg-tone-layer": {
          position: "absolute",
          inset: 0,
          opacity: 0,
          transition: "opacity 900ms ease",
        },

        "& .bg-tone-layer.bg-tone-active": {
          opacity: 1,
        },
      }}
    >
      <div
        className="bg-tone-layer bg-tone-active"
        data-tone="1"
        style={{ backgroundColor: "var(--tone-1)" }}
      />
      <div
        className="bg-tone-layer"
        data-tone="2"
        style={{ backgroundColor: "var(--tone-2)" }}
      />
      <div
        className="bg-tone-layer"
        data-tone="3"
        style={{ backgroundColor: "var(--tone-3)" }}
      />
    </Box>
  );
}
