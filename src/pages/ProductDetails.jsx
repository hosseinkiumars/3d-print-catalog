import { useEffect, useState } from "react";

import {
  Box,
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
 * Detail page v2 — editorial detail (redesign v2 plan §5 / R5).
 *
 * Image-first composition: a 12-col grid with the gallery stage spanning
 * 8 columns (bleeding toward the viewport start edge on md+) and the
 * order info as a sticky 4-column editorial block — eyebrow category
 * label, huge --display-lg product name, quiet description, then the
 * CTA stack. The MUI Chip/Divider/price-free anatomy of v1 is replaced
 * by type hierarchy; no card surfaces.
 *
 * The info column sticks (top = 72px header + 24px clearance) inside the
 * grid while the gallery column scrolls; since it is a grid item with
 * `align-items: start` it cannot reach the footer — the R5 done-when
 * "sticky column doesn't overlap footer".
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
        px: { xs: 2.5, md: 5 },

        pt: 3,
        pb: 8,

        animation:
          "page-enter 500ms ease both",
      }}
    >
      {/* Back — quiet text link */}
      <Button
        component={Link}
        to="/products"
        startIcon={<ArrowForward />}
        sx={{
          mb: 3,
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
            md: 6,
          },

          alignItems: "start",
        }}
      >
        {/* Gallery — span 8, bleeds toward the viewport start edge on md+ */}
        <Box
          sx={{
            gridColumn: {
              md: "span 8",
            },

            marginInlineStart: {
              md: "-24px",
            },
          }}
        >
          <ProductGallery
            product={product}
          />
        </Box>

        {/* Order info — sticky editorial column */}
        <Box
          sx={{
            gridColumn: {
              md: "span 4",
            },

            position: {
              md: "sticky",
            },

            top: {
              md: 96,
            },

            alignSelf: "start",
          }}
        >
          <Typography
            component="p"
            sx={{
              color: "text.secondary",
              fontWeight: 700,
              fontSize: "var(--label-xs)",
              letterSpacing: "0.12em",
              mb: 1.5,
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
              mb: 3,
            }}
          >
            {product.name}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              lineHeight: 2,
              mb: product.fulldesc ? 2.5 : 4,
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
                mb: 4,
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
    </Box>
  );
}

export default ProductDetails;
