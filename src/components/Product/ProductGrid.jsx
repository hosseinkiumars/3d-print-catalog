import EditorialGrid from "../Layout/EditorialGrid";

import ProductCard from "./ProductCard";

/*
 * Editorial product grid (redesign v2 plan §4/§6-R1): 12-column CSS grid,
 * NOT MUI Grid. First two tiles are featured (span 6, taller presence);
 * the rest span 4. Staggered vertical offsets alternate on desktop for
 * editorial rhythm. Each tile carries its --stagger-index as a CSS
 * variable so the entrance delay lives in CSS, not JS.
 *
 * Card anatomy itself (scrim, hover chip, insets) is R2 — ProductCard
 * is untouched here.
 */
function ProductGrid({ products }) {
  return (
    <EditorialGrid>
      {products.map((product, index) => {
        const featured = index < 2;

        return (
          <EditorialGrid.Tile
            key={product.id}
            index={index}
            span={featured ? 6 : 4}
            offset={
              !featured && index % 2 === 1
                ? 32
                : 0
            }
          >
            <ProductCard
              product={product}
              featured={featured}
              index={index}
            />
          </EditorialGrid.Tile>
        );
      })}
    </EditorialGrid>
  );
}

export default ProductGrid;
