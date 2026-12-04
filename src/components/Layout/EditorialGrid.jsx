import { Box } from "@mui/material";

/*
 * Editorial grid (redesign v2 plan §4/§6-R1): a plain 12-column CSS grid
 * replacing MUI Grid on public pages. Desktop = 12 columns with varied
 * tile spans for asymmetry; mobile = clean 2-column stack.
 *
 * Tiles: <EditorialGrid.Tile span={6} offset={32}> — span is columns on
 * md+ (mobile always spans the full row), offset is a downward push in
 * px applied on md+ only for the staggered rhythm.
 */

function EditorialGrid({ children, sx }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          md: "repeat(12, minmax(0, 1fr))",
        },
        gap: {
          xs: 2.5,
          md: 4,
        },
        alignItems: "start",
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

function Tile({ span = 4, offset = 0, index = 0, children, sx }) {
  return (
    <Box
      sx={{
        gridColumn: {
          xs: "span 2",
          md: `span ${span}`,
        },

        /*
         * Staggered vertical offsets (desktop only) — deliberate rhythm,
         * not uniform alignment.
         */
        mt: {
          xs: 0,
          md: offset,
        },

        "--stagger-index": Math.min(index, 8),
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

EditorialGrid.Tile = Tile;

export default EditorialGrid;
