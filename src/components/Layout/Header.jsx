import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
} from "@mui/material";

import {
  Menu as MenuIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

import InstagramIcon from '@mui/icons-material/Instagram';

import {
  Link,
  useLocation,
} from "react-router-dom";

import toPersianNumerals from "../../lib/persianNumerals";

import { useEffect, useRef, useState } from "react";

/*
 * Sticky glass header (plan T6a) + R6 editorial menu overlay.
 *
 * The v1 MUI dropdown Menu is replaced by a full-width overlay panel with
 * large editorial nav type (§5: "hamburger opens an editorial menu, not a
 * dropdown"). Accessibility per the R6 done-when: Esc closes and returns
 * focus to the hamburger, Tab is trapped inside the overlay, and body
 * scroll is locked while it is open. The glass blur, brand tokenized
 * Instagram URL and desktop navigation are unchanged.
 */

const NAV_ITEMS = [
  { to: "/", label: "خانه" },
  { to: "/products", label: "محصولات" },
  { to: "/order", label: "ارتباط با ما" },
];

function isActivePath(pathname, path) {
  if (path === "/") {
    return pathname === "/";
  }

  return pathname.startsWith(path);
}


function Header() {
  const location = useLocation();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const burgerRef = useRef(null);
  const overlayRef = useRef(null);

  const handleMenuClose = () => {
    setMenuOpen(false);

    if (burgerRef.current) {
      burgerRef.current.focus();
    }
  };

  /* Lock body scroll while the overlay is open. */
  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [menuOpen]);

  /* Esc closes + focus trap inside the overlay (R6 done-when). */
  const handleOverlayKeyDown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      handleMenuClose();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const overlay = overlayRef.current;

    if (!overlay) {
      return;
    }

    const focusable = overlay.querySelectorAll(
      "a[href], button"
    );

    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {
      event.preventDefault();
      first.focus();
    }
  };

  const isActive = (path) =>
    isActivePath(location.pathname, path);

  return (
    <>
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{
        backgroundColor: "var(--glass-header)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{
            height: 72,
            minHeight: "72px !important",
          }}
        >
          <IconButton
            component={Link}
            to="https://instagram.com/chop3d?xtok=MWdxa2x4YXBrbXlsNg%3D%3D"
            color="secondary"
          >
            <InstagramIcon />
          </IconButton>

          {/* Brand */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              textDecoration: "none",
              color: "text.primary",
              mr: "auto",
            }}
          >
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor:
                  "secondary.main",
              }}
            />

            <Typography
              sx={{
                fontSize: "1.05rem",
                fontWeight: 800,
                letterSpacing: "0.08em",
              }}
            >
              گالری سه‌بعدی چاپ
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          <Box
            sx={{
              display: {
                xs: "none",
                md: "flex",
              },
              alignItems: "center",
              gap: 1,
              mr: 4,
            }}
          >
            {NAV_ITEMS.map((item) => (
              <Button
                key={item.to}
                component={Link}
                to={item.to}
                sx={{
                  color: isActive(item.to)
                    ? "secondary.main"
                    : "text.primary",
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* Desktop CTA */}
          <Button
            component={Link}
            to="/order"
            variant="contained"
            color="primary"
            sx={{
              display: {
                xs: "none",
                md: "inline-flex",
              },
            }}
          >
            ثبت سفارش
          </Button>

          {/* Mobile menu toggle */}
          <IconButton
            ref={burgerRef}
            onClick={() =>
              setMenuOpen((open) => !open)
            }
            sx={{
              display: {
                xs: "inline-flex",
                md: "none",
              },
              mr: 1,
            }}
            aria-label={
              menuOpen ? "بستن منو" : "باز کردن منو"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-menu-overlay"
          >
            {menuOpen ? (
              <CloseIcon />
            ) : (
              <MenuIcon />
            )}
          </IconButton>
        </Toolbar>
      </Container>
    </AppBar>

    <MenuOverlay
      open={menuOpen}
      onClose={handleMenuClose}
      overlayRef={overlayRef}
      onKeyDown={handleOverlayKeyDown}
    />
    </>
  );
}

/*
 * Editorial menu overlay (mobile only) — rendered OUTSIDE the AppBar on
 * purpose: the AppBar's backdrop-filter makes it the containing block for
 * fixed-position descendants, which would collapse the overlay to the
 * 72px toolbar height. As a sibling it resolves against the viewport.
 */
function MenuOverlay({
  open,
  onClose,
  overlayRef,
  onKeyDown,
}) {
  const location = useLocation();

  if (!open) {
    return null;
  }

  return (
    <Box
      ref={overlayRef}
      id="mobile-menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="منوی ناوبری"
      onKeyDown={onKeyDown}
      sx={{
        position: "fixed",
        top: 72,
        insetInline: 0,
        bottom: 0,
        zIndex: (theme) =>
          theme.zIndex.appBar - 1,

        display: {
          xs: "block",
          md: "none",
        },

        backgroundColor:
          "background.default",

        px: { xs: 2.5, sm: 5 },
        pt: 3,
        pb: 5,

        overflowY: "auto",

        animation:
          "fade-in 220ms ease both",
      }}
    >
      <nav>
        {NAV_ITEMS.map((item, index) => (
          <Box
            key={item.to}
            component={Link}
            to={item.to}
            onClick={onClose}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent:
                "space-between",

              py: 2.5,

              textDecoration: "none",
              color: "text.primary",

              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography
              sx={{
                fontSize:
                  "var(--display-md)",
                fontWeight: 800,
                lineHeight: 1.3,
                opacity:
                  isActivePath(location.pathname, item.to) ? 1 : 0.55,
              }}
            >
              {item.label}
            </Typography>

            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "var(--label-xs)",
                fontWeight: 700,
                letterSpacing: "0.12em",
                direction: "ltr",
              }}
            >
              {toPersianNumerals(
                String(index + 1).padStart(2, "0")
              )}
            </Typography>
          </Box>
        ))}
      </nav>

      <Button
        component={Link}
        to="/order"
        onClick={onClose}
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        sx={{ mt: 4 }}
      >
        ثبت سفارش
      </Button>
    </Box>
  );
}

export default Header;
