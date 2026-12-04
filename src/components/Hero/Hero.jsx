import { Box, Container, Typography, Stack, Button } from "@mui/material";
import { Link } from "react-router-dom";
import { ArrowBack } from "@mui/icons-material";
import EditorialGrid from "../Layout/EditorialGrid";
import InteractivePrinter from "./InteractivePrinter";

/*
 * R3 — Hero split (redesign v2 plan §3): oversized display headline on the
 * right (RTL start), meta strip + CTA under it; a large portrait product
 * stage on the left (span 4/12) with a small meta card overlapping its top
 * corner. The frameless 3D printer canvas occupies the stage position.
 * Note: Tile `offset` is a downward push; the negative top margin here
 * lifts the stage into deliberate misalignment with the headline.
 */

function Hero() {
  return (
    <Box
      component="section"
      className="page-section"
      data-tone="1"
      sx={{
        pt: { xs: 4, md: 12 },
        pb: { xs: 2, md: 10 },
        animation: "page-enter 700ms ease both",
      }}
    >
      <Container maxWidth="lg">
        <EditorialGrid sx={{ alignItems: "start" }}>
          {/* Headline block — spans 7 of 12 on desktop, full width on mobile */}
          <EditorialGrid.Tile span={7} index={0}>
            <Typography
              component="p"
              sx={{
                mb: 4,
                fontSize: "var(--label-xs)",
                fontWeight: 700,
                letterSpacing: "0.22em",
                color: "secondary.main",
              }}
            >
              استودیو چاپ سه‌بعدی
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontSize: "var(--display-xl)",
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                maxWidth: 720,
              }}
            >
              ایده‌ها را
              <br />
              <Box component="span" sx={{ color: "secondary.main" }}>
                به واقعیت
              </Box>{" "}
              تبدیل می‌کنیم.
            </Typography>

            <Typography
              variant="h6"
              color="text.secondary"
              sx={{
                mt: 4,
                maxWidth: 620,
                lineHeight: 2,
                fontWeight: 400,
              }}
            >
              طراحی و ساخت محصولات چاپ سه‌بعدی با تمرکز بر فرم، کاربرد و کیفیت.
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ mt: 5 }}
            >
              <Button
                component={Link}
                to="/products"
                variant="contained"
                color="primary"
                size="large"
                endIcon={<ArrowBack />}
              >
                مشاهده محصولات
              </Button>

              <Button
                component={Link}
                to="/order"
                variant="outlined"
                size="large"
              >
                ثبت سفارش
              </Button>
            </Stack>
          </EditorialGrid.Tile>

          {/* Printer canvas — frameless, sits directly on the page background
           * like the pre-R3 hero, lifted into slight overlap with the headline */}
          <EditorialGrid.Tile
            span={4}
            offset={{ xs: 0, md: "-64px" }}
            index={1}
            sx={{ gridColumn: { xs: "span 2", md: "9 / span 4" } }}
          >
            <InteractivePrinter />
          </EditorialGrid.Tile>

        </EditorialGrid>
      </Container>
    </Box>
  );
}

export default Hero;
