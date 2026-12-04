import { Grid } from "@mui/material";

import ProductCard from "./ProductCard";

/*
 * Product grid (plan T6b): staggered entrance — each card gets its
 * --stagger-index as a CSS variable so the delay lives in CSS, not JS.
 */
function ProductGrid({ products }) {
  return (
    <Grid container spacing={3}>
      {products.map((product, index) => (
        <Grid
          key={product.id}
          size={{
            xs: 12,
            sm: 6,
            md: 4,
            lg: 3,
          }}
          sx={{
            "--stagger-index": Math.min(index, 8),
          }}
        >
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
}

export default ProductGrid;
