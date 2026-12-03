import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes, FaShoppingBag } from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import "./Navbar.css";

function CartLink({ count }) {
  return (
    <Link to="/cart" className="cart-icon" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
      <FaShoppingBag />
      {count > 0 && <span className="cart-count">{count}</span>}
    </Link>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  // Close the mobile menu whenever the page changes
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // Add a shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const scrollToProducts = () => {
    let tries = 0;
    // Home is lazy-loaded, so wait for the section to exist before scrolling
    const attempt = () => {
      const section = document.getElementById("products");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (tries++ < 20) setTimeout(attempt, 100);
    };
    attempt();
  };

  const handleProductsClick = () => {
    setMenuOpen(false);
    if (location.pathname !== "/") navigate("/");
    scrollToProducts();
  };

  const links = (
    <>
      <NavLink to="/" end>
        Home
      </NavLink>
      <button type="button" className="nav-btn" onClick={handleProductsClick}>
        Products
      </button>
      <NavLink to="/my-orders">Orders</NavLink>
    </>
  );

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <Link to="/" className="brand-link">
          <div className="brand">
            <h1>Artionary</h1>
            <span className="brand-tagline">Handcrafted • Personalized • Premium</span>
          </div>
        </Link>

        <nav className="desktop-menu" aria-label="Main">
          {links}
        </nav>

        <div className="nav-icons">
          <CartLink count={cartCount} />
        </div>
      </div>

      <div
        className={`mobile-backdrop ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <nav className={`mobile-menu ${menuOpen ? "active" : ""}`} aria-label="Mobile">
        {links}
      </nav>
    </header>
  );
}

export default Navbar;
