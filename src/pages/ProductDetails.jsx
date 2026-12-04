import { useEffect, useState } from "react";

import {
  Box,
  Container,
  Button,
  CircularProgress,
  Typography,
  Alert,
  Stack,
} from "@mui/material";

import {
  ArrowForward,
  ShoppingCartOutlined,
} from "@mui/icons-material";

import {
  Link,
  useParams,
} from "react-router-dom";

import ProductGallery from "../components/Product/ProductGallery";

/*
 * Detail page v3 — gallery plaque (2026-12).
 *
 * Desktop: a single centered composition like a framed artwork —
 * the photo at its natural ratio inside a white mat (handled by
 * ProductGallery), thumbnails centered beneath it, then the info
 * as a centered "museum plaque": category label, name, description,
 * CTAs. No side-by-side columns, no overlap, no fixed-ratio stage —
 * any picture ratio composes cleanly.
 *
 * Mobile is unchanged: back link, 4/5 stage, then the info stack.
 */

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  useEffect(() => {
    fetch("/products.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error();
        }

        return response.json();
      })
      .then((products) => {
        const foundProduct =
          products.find(
            (product) =>
              String(product.id) === id
          );

        setProduct(foundProduct);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",

          /*
           * Reserve the product page's height while the data is
           * loading — without it, the spinner is swapped for the
           * full content and the layout visibly jumps.
           */
          minHeight: "70vh",
          py: 10,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Box
        sx={{
          px: { xs: 2.5, md: 5 },
          py: 6,
        }}
      >
        <Alert severity="error">
          محصول مورد نظر پیدا نشد.
        </Alert>

        <Button
          component={Link}
          to="/products"
          sx={{ mt: 2 }}
        >
          بازگشت به محصولات
        </Button>
      </Box>
    );
  }

  const isArt = product.category === "art";

  const categoryLabel = isArt
    ? "محصول هنری"
    : "محصول مهندسی";

  return (
    <Box
      component="main"
      sx={{
        pt: 3,
        pb: 8,

        animation:
          "page-enter 500ms ease both",
      }}
    >
      {/* Same container as the header — content edges align with it */}
      <Container maxWidth="lg">
      {/* Back — quiet text link */}
      <Button
        component={Link}
        to="/products"
        startIcon={<ArrowForward />}
        sx={{
          mb: 1.5,
          color: "text.secondary",
          "&:hover": {
            color: "text.primary",
            backgroundColor: "transparent",
          },
        }}
      >
        بازگشت به محصولات
      </Button>

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(12, 1fr)",
          },

          gap: {
            xs: 4,
            md: 4,
          },

          alignItems: "start",
        }}
      >
        {/* Gallery — album column on md+ (left in RTL) */}
        <Box
          sx={{
            gridColumn: {
              md: "6 / -1",
            },

            order: {
              md: 2,
            },
          }}
        >
          <ProductGallery
            product={product}
          />
        </Box>

        {/* Info — beside the album on md+ (right in RTL): label, title,
            description, CTAs, centered against the photo */}
        <Box
          sx={{
            gridColumn: {
              md: "1 / 6",
            },

            order: {
              md: 1,
            },

            display: {
              md: "flex",
            },

            flexDirection: {
              md: "column",
            },

            justifyContent: {
              md: "center",
            },

            minHeight: {
              md: "100%",
            },
          }}
        >
          <Typography
            component="p"
            sx={{
              color: "text.secondary",
              fontWeight: 700,
              fontSize: "var(--label-xs)",
              letterSpacing: "0.12em",
              mb: 1,
            }}
          >
            {categoryLabel}
          </Typography>

          <Typography
            variant="h1"
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: "var(--display-lg)",
              lineHeight: 1.25,
              mb: 2,
            }}
          >
            {product.name}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              lineHeight: 2,
              mb: product.fulldesc ? 1.5 : 3,
            }}
          >
            {product.description}
          </Typography>

          {product.fulldesc && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 2,
                mb: 3,
              }}
            >
              {product.fulldesc}
            </Typography>
          )}

          <Stack
            direction={{
              xs: "column",
              sm: "row",
            }}
            spacing={2}
          >
            <Button
              component={Link}
              to={`/order?product=${product.id}`}
              variant="contained"
              color="primary"
              size="large"
              startIcon={
                <ShoppingCartOutlined />
              }
            >
              درخواست سفارش
            </Button>

            <Button
              component={Link}
              to="/products"
              variant="outlined"
              size="large"
            >
              مشاهده سایر محصولات
            </Button>
          </Stack>
        </Box>
      </Box>
      </Container>
    </Box>
  );
}

export default ProductDetails;
