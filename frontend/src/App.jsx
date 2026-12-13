import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import ScrollToTop from "./components/ScrollToTop";
import BackButton from "./components/BackButton/BackButton";
import ChristmasEffects from "./components/ChristmasEffects/ChristmasEffects";

const Home = lazy(() => import("./pages/Home/Home"));
const Gallery = lazy(() => import("./pages/Gallery/Gallery"));
const Cart = lazy(() => import("./pages/Cart/Cart"));
const ProductDetails = lazy(() => import("./pages/ProductDetails/ProductDetails"));
const MyOrders = lazy(() => import("./pages/MyOrders/MyOrders"));
const Checkout = lazy(() => import("./pages/Checkout/Checkout"));
const OrderDetails = lazy(() => import("./pages/OrderDetails/OrderDetails"));
const AdminOrders = lazy(() => import("./pages/AdminOrders/AdminOrders"));
const AdminProducts = lazy(() => import("./pages/AdminProducts/AdminProducts"));

function App() {
  return (
    <>
      <Navbar />
      <ScrollToTop />
      <BackButton />
      <ChristmasEffects />
      <Suspense fallback={<main className="page-loading" aria-live="polite">Loading page...</main>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/paintings/:category" element={<Gallery />} />
          <Route path="/planner" element={<Gallery standaloneCategory="planner" />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderDetails />} />
          <Route path="/admin-orders" element={<AdminOrders />} />
          <Route path="/admin/products" element={<AdminProducts />} />
        </Routes>
      </Suspense>
      <Footer />
    </>
  );
}

export default App;
