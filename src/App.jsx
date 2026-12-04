import { Suspense, lazy } from "react";
import { Outlet, Routes, Route } from "react-router-dom";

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
  return (
    <>
      <BackgroundTone />
      <Header />
      <Outlet />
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
