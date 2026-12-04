import { Box, Typography } from "@mui/material";

import { Link } from "react-router-dom";

import toPersianNumerals from "../../lib/persianNumerals";

/*
 * Product card v2 — gallery anatomy (redesign v2 plan §4 / R2).
 *
 * The image IS the card: no Card surface, no text below. Product name and
 * category label sit overlaid on the image bottom over an always-on
 * gradient scrim (dark fade → rgba(20,17,12,0.55)) so white text stays
 * legible on any photo — decided in §8. Hover reveals the "مشاهده محصول"
 * chip sliding up from the bottom edge and tints the category label with
 * the accent. Description is gone (it lives on the detail page).
 *
 * RTL inset fix: text uses a real inset padding (p: 2.5) — the v1 px:0
 * bug (text flush against the card border in RTL) dies here.
 *
 * Featured tiles (art pieces, decided by ProductGrid) get a larger name
 * and a 4/5 portrait stage; engineering gets 1/1.
 */

function ProductCard({ product, featured = false, index = 0 }) {
  const isArt = product.category === "art";

  const categoryLabel = isArt
    ? "محصول هنری"
    : "محصول مهندسی";

  return (
    <Box
      component={Link}
      to={`/products/${product.id}`}
      sx={{
        position: "relative",
        display: "block",
        textDecoration: "none",
        color: "inherit",
        borderRadius: "18px",
        overflow: "hidden",
        backgroundColor: "var(--img-placeholder)",

        aspectRatio: isArt ? "4 / 5" : "1 / 1",

        animation: "fade-up 600ms ease both",
        animationDelay:
          "calc(var(--stagger-index, 0) * 70ms)",

        /*
         * Soft layered shadow on hover only (§8 image presentation
         * rules) — no resting shadow, the image is the card.
         */
        transition:
          "box-shadow 350ms ease, transform 350ms ease",

        "&:hover": {
          boxShadow:
            "0 2px 4px rgba(20, 17, 12, 0.05), 0 24px 56px rgba(20, 17, 12, 0.14)",

          "& .pcv2-img": {
            transform: "scale(1.06)",
          },

          "& .pcv2-chip": {
            transform: "translateY(0)",
            opacity: 1,
          },

          "& .pcv2-cat": {
            color: "secondary.main",
          },
        },
      }}
    >
      {/* Image */}
      <Box
        component="img"
        src={product.images[0]}
        alt={product.name}
        loading="lazy"
        decoding="async"
        className="pcv2-img"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",

          transition:
            "transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1)",
        }}
      />

      {/* Always-on bottom gradient scrim (§8) */}
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(20, 17, 12, 0.7) 0%, rgba(20, 17, 12, 0.28) 45%, rgba(20, 17, 12, 0) 72%)",
        }}
      />

      {/* Quiet index numeral — tiny label against the huge type (§2.2) */}
      <Typography
        aria-hidden="true"
        sx={{
          position: "absolute",
          top: 16,
          insetInlineStart: 20,
          fontSize: "var(--label-xs)",
          fontWeight: 700,
          letterSpacing: "0.12em",
          color: "rgba(255, 255, 255, 0.85)",
          textShadow: "0 1px 4px rgba(20, 17, 12, 0.4)",
        }}
      >
        {toPersianNumerals(
          String(index + 1).padStart(2, "0")
        )}
      </Typography>

      {/* Overlaid info — real inset padding, RTL-correct */}
      <Box
        sx={{
          position: "absolute",
          insetInlineStart: 0,
          insetInlineEnd: 0,
          bottom: 0,
          p: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        {/* Hover chip — first row of the info block: rises + fades in above
            the category label, so it can never collide with the name (§4) */}
        <Typography
          component="span"
          className="pcv2-chip"
          sx={{
            px: 1.75,
            py: 0.75,
            mb: 1,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            color: "#141414",
            fontSize: "0.8rem",
            fontWeight: 700,
            whiteSpace: "nowrap",

            transform: "translateY(10px)",
            opacity: 0,

            transition:
              "transform 350ms cubic-bezier(0.2, 0.7, 0.2, 1), opacity 350ms ease",
          }}
        >
          مشاهده محصول ←
        </Typography>

        <Typography
        className="pcv2-cat"
        sx={{
            display: "block",
            color: "rgba(255, 255, 255, 0.8)",
            fontWeight: 600,
            fontSize: "var(--label-xs)",
            letterSpacing: "0.06em",
            mb: 0.75,

            transition: "color 250ms ease",
          }}
        >
          {categoryLabel}
        </Typography>

        <Typography
          component="h2"
          sx={{
            color: "#ffffff",
            fontWeight: featured ? 800 : 700,
            fontSize: featured
              ? "var(--display-md)"
              : "1.3rem",
            lineHeight: 1.45,
            textShadow:
              "0 1px 6px rgba(20, 17, 12, 0.35)",
          }}
        >
          {product.name}
        </Typography>
      </Box>

    </Box>
  );
}

export default ProductCard;
