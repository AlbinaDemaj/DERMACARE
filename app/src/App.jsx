import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar, Footer, CartDrawer } from "./components/Common";
import Home from "./pages/Home";
import Treatments from "./pages/Treatments";
import Treatment from "./pages/Treatment";
import Book from "./pages/Book";
import Appointment from "./pages/Appointment";
import Quiz from "./pages/Quiz";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import GiftCards from "./pages/GiftCards";
import Results from "./pages/Results";
import About from "./pages/About";
import Account from "./pages/Account";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const Admin = lazy(() => import("./pages/admin/Admin"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [cart, setCart] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  useEffect(() => {
    setCart(false);
  }, [pathname]);
  useEffect(() => {
    const open = () => setCart(true);
    window.addEventListener("dermacare:bag", open);
    return () => window.removeEventListener("dermacare:bag", open);
  }, []);
  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar onCart={() => setCart(true)} />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/treatments" element={<Treatments />} />
          <Route path="/treatments/:id" element={<Treatment />} />
          <Route path="/book" element={<Book />} />
          <Route path="/appointment/:id" element={<Appointment />} />
          <Route path="/skin-quiz" element={<Quiz />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<Order />} />
          <Route path="/gift-cards" element={<GiftCards />} />
          <Route path="/results" element={<Results />} />
          <Route path="/about" element={<About />} />
          <Route path="/account" element={<Account />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin/*" element={<Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-ink text-cream">Loading…</div>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <CartDrawer open={cart} onClose={() => setCart(false)} />
    </>
  );
}
