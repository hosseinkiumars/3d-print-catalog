import { useRef, useState } from "react";

import {
  Box,
  IconButton,
} from "@mui/material";

import {
  ArrowForwardIos,
  ArrowBackIosNew,
} from "@mui/icons-material";

import toPersianNumerals from "../../lib/persianNumerals";

/*
 * Gallery v2 — detail-page editorial gallery (redesign v2 plan §5 / R5).
 *
 * Image-first: one dominant stage (4/5), no card surface. An
 * index-numbered counter chip (۰۱ / ۰۴ — the catalog feel of §2) sits on
 * the stage; arrows are quiet translucent circles instead of white boxes;
 * the thumbnail strip below uses ghost outlines with an ink border for
 * the selected thumb (same language as the CategoryChips, accent stays
 * reserved for imagery/hover moments).
 *
 * The stage is a focusable group and handles keyboard (arrow keys,
 * RTL-mapped: ArrowRight = previous) and touch swipe, per the R5
 * done-when "gallery keyboard + swipe navigable".
 */

function ProductGallery({ product }) {
  const images = product.images || [];

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const touchStartX = useRef(null);

  const selectedImage =
    images[selectedIndex];

  const previousImage = () => {
    setSelectedIndex((current) =>
      current === 0
        ? images.length - 1
        : current - 1
    );
  };

  const nextImage = () => {
    setSelectedIndex((current) =>
      current === images.length - 1
        ? 0
        : current + 1
    );
  };

  /*
   * RTL mapping: ArrowRight walks toward the gallery start (previous),
   * ArrowLeft walks toward the end (next) — same geometry as the
   * on-image arrows.
   */
  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      previousImage();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      nextImage();
    }
  };

  const handleTouchStart = (event) => {
    touchStartX.current =
      event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) {
      return;
    }

    const deltaX =
      event.changedTouches[0].clientX -
      touchStartX.current;

    if (Math.abs(deltaX) > 48) {
      if (deltaX > 0) {
        previousImage();
      } else {
        nextImage();
      }
    }

    touchStartX.current = null;
  };

  // اگر محصول هیچ تصویری نداشت
  if (images.length === 0) {
    return (
      <Box
        sx={{
          aspectRatio: "4 / 5",

          borderRadius: "18px",

          backgroundColor: "var(--img-placeholder)",

          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          color: "text.secondary",
        }}
      >
        تصویری برای این محصول موجود نیست
      </Box>
    );
  }

  const counter = `${toPersianNumerals(
    String(selectedIndex + 1).padStart(2, "0")
  )} / ${toPersianNumerals(
    String(images.length).padStart(2, "0")
  )}`;

  return (
    <Box>
      {/* Main stage — focusable, keyboard + swipe navigable */}
      <Box
        component="div"
        tabIndex={0}
        role="group"
        aria-label={`گالری تصاویر ${product.name}`}
        className="gallery-stage"
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        sx={{
          position: "relative",

          width: "100%",

          aspectRatio: "4 / 5",

          overflow: "hidden",

          borderRadius: "18px",

          backgroundColor: "var(--img-placeholder)",

          outline: "none",

          "&:focus-visible": {
            boxShadow: (theme) =>
              `0 0 0 2px ${theme.palette.primary.main}`,
          },
        }}
      >
        <Box
          component="img"
          src={selectedImage}
          alt={product.name}
          loading="eager"
          key={selectedIndex}
          sx={{
            width: "100%",
            height: "100%",

            objectFit: "cover",

            display: "block",

            animation:
              "fade-in 350ms ease both",
          }}
        />

        {/* Index counter (۰۱ / ۰۴) */}
        {images.length > 1 && (
          <Box
            aria-live="polite"
            sx={{
              position: "absolute",

              top: 16,

              insetInlineStart: 16,

              px: 1.5,
              py: 0.75,

              borderRadius: "999px",

              backgroundColor:
                "rgba(20,17,12,0.45)",

              backdropFilter: "blur(6px)",

              color: "#fff",

              fontSize: "var(--label-xs)",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            {counter}
          </Box>
        )}

        {/* Navigation — quiet translucent circles */}
        {images.length > 1 && (
          <>
            {/* Previous — inline start (right in RTL) */}
            <IconButton
              onClick={previousImage}
              aria-label="تصویر قبلی"
              sx={{
                position: "absolute",

                top: "50%",

                insetInlineStart: 16,

                transform:
                  "translateY(-50%)",

                width: 42,
                height: 42,

                borderRadius: "50%",

                backgroundColor:
                  "rgba(20,17,12,0.35)",

                color: "#fff",

                backdropFilter: "blur(6px)",

                "&:hover": {
                  backgroundColor:
                    "rgba(20,17,12,0.55)",
                },

                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor:
                    "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              <ArrowBackIosNew
                fontSize="small"
              />
            </IconButton>

            {/* Next — inline end (left in RTL) */}
            <IconButton
              onClick={nextImage}
              aria-label="تصویر بعدی"
              sx={{
                position: "absolute",

                top: "50%",

                insetInlineEnd: 16,

                transform:
                  "translateY(-50%)",

                width: 42,
                height: 42,

                borderRadius: "50%",

                backgroundColor:
                  "rgba(20,17,12,0.35)",

                color: "#fff",

                backdropFilter: "blur(6px)",

                "&:hover": {
                  backgroundColor:
                    "rgba(20,17,12,0.55)",
                },

                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor:
                    "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              <ArrowForwardIos
                fontSize="small"
              />
            </IconButton>
          </>
        )}
      </Box>

      {/* Thumbnails — ghost outlines, ink selected border */}
      {images.length > 1 && (
        <Box
          sx={{
            display: "flex",

            gap: 1.5,

            mt: 2,

            overflowX: "auto",

            pb: 1,

            "&::-webkit-scrollbar": {
              height: 4,
            },

            "&::-webkit-scrollbar-thumb": {
              backgroundColor:
                "var(--img-placeholder)",

              borderRadius: 10,
            },
          }}
        >
          {images.map(
            (image, index) => (
              <Box
                key={`${image}-${index}`}
                component="button"
                type="button"
                onClick={() =>
                  setSelectedIndex(index)
                }
                aria-label={`نمایش تصویر ${
                  index + 1
                }`}
                aria-current={
                  selectedIndex === index
                }
                sx={{
                  flexShrink: 0,

                  width: {
                    xs: 64,
                    sm: 76,
                  },

                  height: {
                    xs: 64,
                    sm: 76,
                  },

                  padding: 0,

                  border: "2px solid",

                  borderColor:
                    selectedIndex === index
                      ? "text.primary"
                      : "transparent",

                  borderRadius: "10px",

                  overflow: "hidden",

                  backgroundColor:
                    "var(--img-placeholder)",

                  cursor: "pointer",

                  transition:
                    "border-color 180ms ease",

                  "&:hover": {
                    borderColor:
                      "primary.main",
                  },

                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor:
                      "primary.main",
                    outlineOffset: 2,
                  },
                }}
              >
                <Box
                  component="img"
                  src={image}
                  alt={`${product.name} - تصویر ${
                    index + 1
                  }`}
                  loading="lazy"
                  sx={{
                    width: "100%",
                    height: "100%",

                    objectFit: "cover",

                    display: "block",
                  }}
                />
              </Box>
            )
          )}
        </Box>
      )}
    </Box>
  );
}

export default ProductGallery;
