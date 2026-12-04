import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";

import { useSearchParams } from "react-router-dom";

import ProductGrid from "../components/Product/ProductGrid";
import CategoryChips from "../components/Category/CategoryChips";
import toPersianNumerals from "../lib/persianNumerals";

function Products() {
  const [products, setProducts] = useState([]);

  const searchParams = useSearchParams()[0];

  /*
   * Category is derived directly from the URL — no mirror state, no
   * setState-in-effect (react-hooks/set-state-in-effect).
   */
  const category = searchParams.get("category") || "all";

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/products.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        return response.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  const setSearchParams = useSearchParams()[1];

  const handleCategoryChange = (newCategory) => {
    if (newCategory === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: newCategory });
    }
  };

  const filteredProducts =
    category === "all"
      ? products
      : products.filter((product) => product.category === category);

  return (
    <Box
      component="main"
      sx={{
        minHeight: "calc(100vh - 72px)",
        py: { xs: 7, md: 10 },
        animation: "page-enter 500ms ease both",
      }}
    >
      <Container maxWidth="lg">
        {/*
         * Editorial header (§6-R4): huge display title, count as a tiny
         * quiet label in Persian numerals — the huge/tiny tension of §2.2.
         */}
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="overline"
            component="p"
            sx={{
              color: "text.secondary",
              fontWeight: 700,
              fontSize: "var(--label-xs)",
              letterSpacing: "0.12em",
            }}
          >
            کاتالوگ
          </Typography>

          <Typography
            variant="h2"
            component="h1"
            sx={{
              mt: 1,
              fontWeight: 800,
              fontSize: "var(--display-xl)",
              lineHeight: 1.15,
            }}
          >
            محصولات
          </Typography>

          <Box
            sx={{
              mt: 3,
              display: "flex",
              alignItems: "baseline",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Typography
              color="text.secondary"
              sx={{
                maxWidth: 600,
                lineHeight: 1.9,
              }}
            >
              مجموعه‌ای از محصولات چاپ سه‌بعدی طراحی و تولید شده برای کاربردهای
              هنری و مهندسی.
            </Typography>

            <Typography
              aria-label={`تعداد محصولات نمایش داده شده: ${filteredProducts.length}`}
              sx={{
                fontSize: "var(--label-xs)",
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "text.secondary",
                whiteSpace: "nowrap",
              }}
            >
              {toPersianNumerals(filteredProducts.length)} محصول
            </Typography>
          </Box>
        </Box>

        {/* Category filter — pill chips (§6-R4) */}
        <CategoryChips category={category} onChange={handleCategoryChange} />

        {/* Loading */}
        {loading && (
          <Box
            sx={{
              minHeight: 400,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress size={32} thickness={3} />
          </Box>
        )}

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mt: 4 }}>
            دریافت اطلاعات محصولات با مشکل مواجه شد.
          </Alert>
        )}

        {/* Products */}
        {!loading && !error && (
          <Box sx={{ mt: 5 }}>
            {filteredProducts.length === 0 ? (
              <Alert severity="info">
                محصولی در این دسته‌بندی وجود ندارد.
              </Alert>
            ) : (
              /*
               * key={category}: switching filters remounts the grid, so the
               * fade-up stagger replays on every filter change (§6-R4
               * done-when: "filter switching animates tiles") instead of the
               * tiles just snapping into place. The grid keeps its height
               * (tiles remount in place) — no layout jump.
               */
              <ProductGrid
                key={category}
                products={filteredProducts}
              />
            )}
          </Box>
        )}
      </Container>
    </Box>
  );
}

export default Products;
