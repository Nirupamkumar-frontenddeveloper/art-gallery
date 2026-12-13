import { Link } from "react-router-dom";
import { FaWhatsapp, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";
import "./Footer.css";

const SHOP_LINKS = [
  // ["Bookmarks", "/paintings/bookmarks"],
  // ["Prints", "/paintings/prints"],
  ["Paintings", "/paintings/paintings"],
  ["Calendars", "/paintings/calendars"],
  ["Planner", "/planner"],
  // ["Journals", "/paintings/journals"],
  // ["Postcards", "/paintings/postcards"],
];

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <h2>Artionary</h2>
          <p>Transforming memories into timeless works of art.</p>
          <a
            href="https://wa.me/918796523785"
            className="footer-whatsapp"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp /> Chat with us
          </a>
        </div>

        <div className="footer-col">
          <h3>Shop</h3>
          <ul>
            {SHOP_LINKS.map(([label, to]) => (
              <li key={to}>
                <Link to={to}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3>Help</h3>
          <ul>
            <li><Link to="/my-orders">Track Order</Link></li>
            <li><Link to="/cart">Your Cart</Link></li>
          </ul>
        </div>

        <div className="footer-col footer-contact">
          <h3>Contact</h3>
          <ul>
            <li>
              <a href="mailto:Artionary.support@gmail.com"><FaEnvelope /> Artionary.support@gmail.com</a>
            </li>
            <li>
              <a href="tel:+918796523785"><FaPhoneAlt /> +91 87965 23785</a>
            </li>
            <li>
              <span><FaMapMarkerAlt /> India</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Artionary. All Rights Reserved.</p>
        <p>Made with care, by hand.</p>
      </div>
    </footer>
  );
}

export default Footer;
