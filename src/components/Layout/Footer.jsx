import {
  Box,
  Container,
  Typography,
  Divider,
  Stack,
} from "@mui/material";

import { Link } from "react-router-dom";

/*
 * Footer (plan T6a): always-dark band, works on top of both modes. The
 * dark band is intentionally identical in both modes — a footer anchor.
 */
function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: "#141210",
        color: "#f2ede4",
        pt: { xs: 5, md: 7 },
        pb: { xs: 3, md: 4 },
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{
            xs: "column",
            md: "row",
          }}
          justifyContent="space-between"
          spacing={4}
          sx={{ mb: { xs: 4, md: 6 } }}
        >
          <Box>
            <Typography
              fontWeight={800}
              sx={{
                letterSpacing: "0.08em",
                mb: 1,
              }}
            >
              گالری سه‌بعدی چاپ
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: "#a39c90",
                maxWidth: 350,
                lineHeight: 1.9,
              }}
            >
              طراحی و ساخت محصولات چاپ سه‌بعدی
              برای کاربردهای هنری، دکوراتیو و مهندسی.
            </Typography>
          </Box>

          <Stack spacing={1}>
            <Typography
              variant="subtitle2"
              fontWeight={700}
            >
              دسترسی سریع
            </Typography>

            <Typography
              component={Link}
              to="/products"
              sx={{
                color: "#a39c90",
                textDecoration: "none",
                "&:hover": {
                  color: "white",
                },
              }}
            >
              محصولات
            </Typography>

            <Typography
              component={Link}
              to="/order"
              sx={{
                color: "#a39c90",
                textDecoration: "none",
                "&:hover": {
                  color: "white",
                },
              }}
            >
              ارتباط با ما
            </Typography>
          </Stack>
        </Stack>

        <Divider
          sx={{
            borderColor: "rgba(242, 237, 228, 0.14)",
            mb: 3,
          }}
        />

        <Typography
          variant="caption"
          sx={{ color: "#7d766b" }}
        >
          © 2026 تمامی حقوق برای گالری سه‌بعدی چاپ محفوظ است.
        </Typography>
      </Container>
    </Box>
  );
}

export default Footer;
