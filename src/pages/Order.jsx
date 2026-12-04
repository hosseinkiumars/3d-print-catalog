import {
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";

import {
  EmailOutlined,
  PhoneOutlined,
  ArrowBack,
} from "@mui/icons-material";

import { useEffect, useState } from "react";

import { Link, useSearchParams } from "react-router-dom";

import toPersianNumerals from "../lib/persianNumerals";

/*
 * Order / contact page v2 (redesign v2 plan §5 / R6): simplified
 * single-column composition, gallery-consistent styling — editorial
 * header (eyebrow + --display-lg title), quiet copy, then two borderless
 * contact rows separated by dividers (no boxed cards). If the visitor
 * arrived from a product (/?product=ID → /order?product=ID), the product
 * name is quoted into the mail subject/body so the request arrives
 * pre-filled.
 */

function Order() {
  const email = "order@chop3d.ir";
  const phone = "09305086005";

  const [searchParams] =
    useSearchParams();

  const productId = searchParams.get("product");

  const [productName, setProductName] =
    useState(null);

  useEffect(() => {
    if (!productId) {
      return;
    }

    fetch("/products.json")
      .then((response) => response.json())
      .then((products) => {
        const found = products.find(
          (product) =>
            String(product.id) === productId
        );

        setProductName(
          found ? found.name : null
        );
      })
      .catch(() => setProductName(null));
  }, [productId]);

  const subject = productName
    ? `درخواست سفارش: ${productName}`
    : "درخواست سفارش";

  const body = productName
    ? `سلام،\nمی‌خواهم محصول «${productName}» را سفارش دهم.`
    : "";

  const mailto = `mailto:${email}?subject=${encodeURIComponent(
    subject
  )}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

  return (
    <Box
      component="main"
      sx={{
        minHeight: "calc(100vh - 72px)",
        px: { xs: 2.5, md: 5 },
        py: { xs: 6, md: 9 },
        animation:
          "page-enter 500ms ease both",
      }}
    >
      <Box
        sx={{
          maxWidth: 640,
          mx: "auto",
          textAlign: "center",
        }}
      >
        {/* Editorial header */}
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
          ارتباط با ما
        </Typography>

        <Typography
          component="h1"
          sx={{
            fontWeight: 800,
            fontSize: "var(--display-lg)",
            lineHeight: 1.25,
            mb: 3,
          }}
        >
          سفارش و ارتباط
        </Typography>

        <Typography
          color="text.secondary"
          sx={{
            lineHeight: 2,
            mb: 6,
          }}
        >
          برای سفارش محصولات، دریافت اطلاعات بیشتر
          یا بررسی امکان ساخت یک محصول اختصاصی،
          از طریق ایمیل یا تلفن با ما در ارتباط باشید.
        </Typography>

        {productName && (
          <Typography
            sx={{
              mb: 4,
              lineHeight: 2,
              borderInlineStart: "2px solid",
              borderColor: "secondary.main",
              paddingInlineStart: 2,
            }}
          >
            محصول انتخاب‌شده:{" "}
            <Box
              component="strong"
              sx={{ fontWeight: 800 }}
            >
              {productName}
            </Box>
          </Typography>
        )}

        {/* Contact rows — borderless, divider-separated */}
        <Box>
          <Box
            component="a"
            href={mailto}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,

              py: 3,

              textDecoration: "none",
              color: "inherit",

              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                display: "flex",

                alignItems: "baseline",

                gap: 1.5,

                flexWrap: "wrap",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                ایمیل
              </Typography>

              <Typography
                sx={{
                  fontWeight: 700,
                  direction: "ltr",
                }}
              >
                {email}
              </Typography>
            </Box>

            <EmailOutlined sx={{ color: "text.primary" }} />
          </Box>

          <Box
            component="a"
            href={`tel:${phone}`}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,

              py: 3,

              textDecoration: "none",
              color: "inherit",

              borderTop: "1px solid",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                display: "flex",

                alignItems: "baseline",

                gap: 1.5,

                flexWrap: "wrap",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                تلفن تماس
              </Typography>

              <Typography
                sx={{
                  fontWeight: 700,
                  direction: "ltr",
                }}
              >
                {toPersianNumerals(phone)}
              </Typography>
            </Box>

            <PhoneOutlined sx={{ color: "text.primary" }} />
          </Box>
        </Box>

        {/* CTA */}
        <Button
          component="a"
          href={mailto}
          variant="contained"
          color="primary"
          size="large"
          startIcon={<EmailOutlined />}
          sx={{ mt: 5 }}
        >
          ارسال درخواست سفارش
        </Button>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            mt: 3,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Button
            component={Link}
            to="/products"
            startIcon={<ArrowBack />}
            sx={{
              color: "text.secondary",
              "&:hover": {
                backgroundColor:
                  "transparent",
              },
            }}
          >
            مشاهده محصولات
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

export default Order;
