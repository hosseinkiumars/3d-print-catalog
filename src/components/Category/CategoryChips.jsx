import { Box, Typography } from "@mui/material";

/*
 * Category filter as pill chips (redesign v2 plan §6-R4) — replaces the
 * v1 MUI Tabs underline control. Editorial-quiet: unselected chips are
 * ghost outlines, the selected chip is filled with ink (mode-agnostic —
 * text.primary/background.paper flip with the color scheme). Accent stays
 * reserved for imagery/hover moments, not navigation state.
 *
 * Category value lives in the URL (?category=) — this component is pure
 * presentation over Products' derived state.
 */

const CATEGORIES = [
  { value: "all", label: "همه محصولات" },
  { value: "art", label: "محصولات هنری" },
  { value: "engineering", label: "محصولات مهندسی" },
];

function CategoryChips({ category, onChange }) {
  return (
    <Box
      component="nav"
      aria-label="فیلتر دسته‌بندی"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 1.5,
      }}
    >
      {CATEGORIES.map(({ value, label }) => {
        const selected = category === value;

        return (
          <Typography
            key={value}
            component="button"
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={selected}
            sx={{
              px: 2.5,
              py: 1,
              borderRadius: 999,
              border: "1px solid",
              borderColor: selected ? "text.primary" : "divider",
              backgroundColor: selected ? "text.primary" : "transparent",
              color: selected ? "background.paper" : "text.secondary",
              fontSize: "0.85rem",
              fontWeight: 600,
              lineHeight: 1.6,
              cursor: "pointer",
              fontFamily: "inherit",

              transition:
                "background-color 250ms ease, color 250ms ease, border-color 250ms ease",

              "&:hover": {
                borderColor: "text.primary",
                color: selected ? "background.paper" : "text.primary",
              },

              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "secondary.main",
                outlineOffset: 2,
              },
            }}
          >
            {label}
          </Typography>
        );
      })}
    </Box>
  );
}

export default CategoryChips;
