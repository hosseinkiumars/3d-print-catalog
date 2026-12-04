import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
} from "@mui/material";

import {
  Engineering,
  Palette,
} from "@mui/icons-material";

import { Link } from "react-router-dom";

import EditorialGrid from "../components/Layout/EditorialGrid";
import Hero from "../components/Hero/Hero";

function Home() {
  return (
    <>
      {/* HERO */}
      <Hero />

      {/* CATEGORIES */}
      <Box
        component="section"
        data-tone="2"
        sx={{
          py: {
            xs: 4,
            md: 12,
          },
          backgroundColor:
            "transparent",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: { xs: 4, md: 6 } }}>
            {/* <Typography
              variant="overline"
              color="secondary"
              fontWeight={700}
            >
              دسته‌بندی
            </Typography> */}

            <Typography
              variant="h3"
              component="h2"
              sx={{
                mt: 1,
                fontWeight: 800,
                textAlign: "center",
                fontSize: { xs: "1.75rem", sm: "2.4rem", md: "auto" },
                lineHeight: { xs: 1.4, md: "auto" },
              }}
            >
              برای هر ایده،
              <br />
              یک امکان ساخت.
            </Typography>
          </Box>

          <EditorialGrid>
            <EditorialGrid.Tile
              span={6}
              sx={{
                gridColumn: {
                  xs: "span 2",
                  sm: "span 1",
                  md: "span 6",
                },
              }}
            >
              <Paper
                component={Link}
                to="/products?category=art"
                elevation={0}
                sx={{
                  display: "block",
                  p: {
                    xs: 4,
                    md: 6,
                  },
                  minHeight: 300,
                  textDecoration:
                    "none",
                  color: "inherit",
                  border:
                    "1px solid",
                  borderColor:
                    "divider",
                  position:
                    "relative",
                  overflow: "hidden",
                  transition:
                    "all 0.25s ease",

                  "&:hover": {
                    borderColor:
                      "secondary.main",
                    transform:
                      "translateY(-4px)",
                  },
                }}
              >
                <Palette
                  sx={{
                    fontSize: 42,
                    color:
                      "secondary.main",
                    mb: 5,
                  }}
                />

                <Typography
                  variant="h4"
                  fontWeight={800}
                  gutterBottom
                >
                  محصولات هنری
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{
                    maxWidth: 400,
                    lineHeight: 1.9,
                  }}
                >
                  اشیای دکوراتیو،
                  مجسمه‌ها و محصولات
                  خلاقانه برای فضاهای
                  متفاوت.
                </Typography>

                {/* <Typography
                  sx={{
                    position:
                      "absolute",
                    bottom: 30,
                    left: 30,
                    fontWeight: 700,
                    color:
                      "secondary.main",
                  }}
                >
                  مشاهده محصولات ←
                </Typography> */}
              </Paper>
            </EditorialGrid.Tile>

            <EditorialGrid.Tile
              span={6}
              sx={{
                gridColumn: {
                  xs: "span 2",
                  sm: "span 1",
                  md: "span 6",
                },
              }}
            >
              <Paper
                component={Link}
                to="/products?category=engineering"
                elevation={0}
                sx={{
                  display: "block",
                  p: {
                    xs: 4,
                    md: 6,
                  },
                  minHeight: 300,
                  textDecoration:
                    "none",
                  color: "inherit",
                  border:
                    "1px solid",
                  borderColor:
                    "divider",
                  position:
                    "relative",
                  overflow: "hidden",
                  transition:
                    "all 0.25s ease",

                  "&:hover": {
                    borderColor:
                      "primary.main",
                    transform:
                      "translateY(-4px)",
                  },
                }}
              >
                <Engineering
                  sx={{
                    fontSize: 42,
                    color:
                      "primary.main",
                    mb: 5,
                  }}
                />

                <Typography
                  variant="h4"
                  fontWeight={800}
                  gutterBottom
                >
                  محصولات مهندسی
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{
                    maxWidth: 400,
                    lineHeight: 1.9,
                  }}
                >
                  قطعات کاربردی،
                  ابزارها و راهکارهای
                  چاپ سه‌بعدی برای
                  پروژه‌های فنی.
                </Typography>

                {/* <Typography
                  sx={{
                    position:
                      "absolute",
                    bottom: 30
                    left: 30,
                    fontWeight: 700,
                    color:
                      "primary.main",
                  }}
                >
                  مشاهده محصولات ←
                </Typography> */}
              </Paper>
            </EditorialGrid.Tile>
          </EditorialGrid>
        </Container>
      </Box>

      {/* CTA */}
      <Box
        component="section"
        sx={{
          py: {
            xs: 6,
            md: 12,
          },
          backgroundColor:
            "#141210",
          color: "white",
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            textAlign: "center",
          }}
        >
          <Typography
            variant="h3"
            fontWeight={800}
            gutterBottom
            sx={{ fontSize: { xs: "1.9rem", md: "auto" } }}
          >
            چیزی که می‌خواهید
            <br />
            هنوز ساخته نشده؟
          </Typography>

          <Typography
            sx={{
              color: "#a39c90",
              lineHeight: 2,
              maxWidth: 550,
              mx: "auto",
              mb: 4,
            }}
          >
            برای سفارش محصول یا بررسی امکان
            ساخت یک قطعه اختصاصی، با ما
            در ارتباط باشید.
          </Typography>

          <Button
            component={Link}
            to="/order"
            variant="contained"
            color="secondary"
            size="large"
          >
            شروع یک پروژه
          </Button>
        </Container>
      </Box>
    </>
  );
}

export default Home;