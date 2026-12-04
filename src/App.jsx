import { Suspense, lazy } from "react";
import {
  Outlet,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { Box } from "@mui/material";

import Header from "./components/Layout/Header";
import Footer from "./components/Layout/Footer";
import BackgroundTone from "./components/Layout/BackgroundTone";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Order from "./pages/Order";

// Admin bundle stays out of the public site's initial payload.
const Admin = lazy(() => import("./pages/Admin"));

function SiteLayout() {
  /*
   * Keying <main> by pathname remounts it on every route change,
   * replaying the page-in animation — so navigation dissolves in
   * instead of jumping.
   */
  const location = useLocation();

  return (
    <>
      <BackgroundTone />
      <Header />

      <Box
        key={location.pathname}
        sx={{
          animation: "page-in 700ms ease both",
        }}
      >
        <Outlet />
      </Box>

      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/order" element={<Order />} />
      </Route>
    </Routes>
  );
}

export default App;
