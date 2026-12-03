import "./Home.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { API_URL, useProducts } from "../../context/productStore";
import {
  FaWhatsapp,
  FaStar,
  FaPaintBrush,
  FaHeart,
  FaGem,
  FaShippingFast,
  FaArrowRight,
} from "react-icons/fa";

const optimizeCloudinaryImage = (url, width) =>
  url?.includes("/image/upload/")
    ? url.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`)
    : url;

const CLOUDINARY = "https://res.cloudinary.com/dcbvuidqn/image/upload";

// Add a new collection here and it shows up on the home page automatically.
const COLLECTIONS = [
  { title: "Bookmarks", to: "/paintings/bookmarks", image: `${CLOUDINARY}/v1789218625/ChatGPT_Image_Sep_12_2026_06_31_48_PM_wdcpky.png` },
  { title: "Prints", to: "/paintings/prints", image: `${CLOUDINARY}/v1789218616/ChatGPT_Image_Sep_12_2026_06_33_09_PM_bbys2o.png` },
  { title: "Journals", to: "/paintings/journals", image: `${CLOUDINARY}/v1789218617/ChatGPT_Image_Sep_12_2026_06_35_04_PM_t0xduw.png` },
  { title: "Notepad", to: "/paintings/notepad", image: `${CLOUDINARY}/v1789218615/ChatGPT_Image_Sep_12_2026_06_36_01_PM_urh0v9.png` },
  { title: "Planner", to: "/planner", image: `${CLOUDINARY}/v1796057543/ee2a72a1-5888-435d-8721-d468dd03e7ac_ljcbyr.png` },
  { title: "Paintings", to: "/paintings/paintings", image: `${CLOUDINARY}/v1789218618/ChatGPT_Image_Sep_12_2026_06_37_05_PM_umphse.png` },
  { title: "Posters", to: "/paintings/posters", image: `${CLOUDINARY}/v1789218620/ChatGPT_Image_Sep_12_2026_06_38_22_PM_izkgav.png` },
  { title: "Postcards", to: "/paintings/postcards", image: `${CLOUDINARY}/v1789218616/ChatGPT_Image_Sep_12_2026_06_39_41_PM_erhu0n.png` },
];

const REASONS = [
  { icon: FaPaintBrush, title: "Handcrafted", text: "Every artwork is carefully crafted with attention to detail and artistic excellence." },
  { icon: FaHeart, title: "Personalized", text: "Custom creations designed around your memories, stories and special moments." },
  { icon: FaGem, title: "Premium Quality", text: "High-quality materials and printing techniques ensure lasting beauty." },
  { icon: FaShippingFast, title: "Fast Delivery", text: "Safe packaging and reliable shipping right to your doorstep." },
];

const REVIEWS_PER_PAGE = 6;

const scrollToCollections = () =>
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });

function Stars({ value }) {
  return (
    <div className="stars" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <FaStar key={star} className={star <= value ? "review-star filled" : "review-star"} />
      ))}
    </div>
  );
}

function Home() {
  const { products, isLoadingProducts } = useProducts();
  const bestSellers = products.filter((item) => item.bestSeller);

  const [reviews, setReviews] = useState([]);
  const [visibleReviews, setVisibleReviews] = useState(REVIEWS_PER_PAGE);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState(null);

  // Arriving via a "/#products" link: jump to the collections
  useEffect(() => {
    if (window.location.hash === "#products") scrollToCollections();
  }, []);

  useEffect(() => {
    axios
      .get(`${API_URL}/reviews`)
      .then(({ data }) => setReviews(data))
      .catch((error) => console.error("Failed to fetch reviews:", error));
  }, []);

  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setSubmitting(true);
    setFormMessage(null);
    try {
      const { data } = await axios.post(`${API_URL}/reviews`, {
        name: name.trim(),
        rating,
        comment: comment.trim(),
      });

      if (data.success) {
        setReviews((prev) => [data.review, ...prev]);
        setName("");
        setComment("");
        setRating(5);
        setHoverRating(0);
        setFormMessage({ type: "success", text: "Thank you! Your review has been posted." });
      }
    } catch (error) {
      setFormMessage({
        type: "error",
        text: error.response?.data?.message || "Could not submit your review. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="home">
      <a
        href="https://wa.me/918796523785?text=I%20want%20to%20buy"
        className="whatsapp-button"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order on WhatsApp"
      >
        <FaWhatsapp className="whatsapp-icon" />
        <span>PLACE YOUR ORDER NOW</span>
      </a>

      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="hero-left">
          <span className="eyebrow">Handmade in India</span>
          <h1>
            Crafting Memories,
            <br />
            <em>Celebrating Life.</em>
          </h1>

          <p>
            Discover custom paintings, handcrafted gifts and beautiful artwork
            designed to transform your cherished moments into timeless keepsakes.
          </p>

          <div className="hero-buttons">
            <button type="button" className="art-btn" onClick={scrollToCollections}>
              Explore Collection <FaArrowRight />
            </button>
            <a
              href="https://wa.me/918796523785?text=Hi%2C%20I%20want%20a%20custom%20artwork"
              className="ghost-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              Request a Custom Piece
            </a>
          </div>

          <ul className="hero-stats">
            <li>
              <strong>{COLLECTIONS.length}</strong>
              <span>Collections</span>
            </li>
            <li>
              <strong>100%</strong>
              <span>Handcrafted</span>
            </li>
            {averageRating && (
              <li>
                <strong>{averageRating}★</strong>
                <span>{reviews.length} Reviews</span>
              </li>
            )}
          </ul>
        </div>

        <div className="hero-right">
          <div className="hero-frame">
            <img
              src={optimizeCloudinaryImage(`${CLOUDINARY}/v1788366402/ChatGPT_Image_Sep_2_2026_09_55_57_PM_qrydgd.png`, 1440)}
              alt="Handcrafted artwork by Artionary"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </div>
      </section>

      {/* ---------- COLLECTIONS ---------- */}
      <section className="featured-section" id="products">
        <div className="section-heading">
          <span>Our Collections</span>
          <h2>Art For Every Memory</h2>
          <p>Thoughtfully made pieces for your desk, your walls and the people you love.</p>
        </div>

        <div className="featured-grid">
          {COLLECTIONS.map((collection) => (
            <Link to={collection.to} className="featured-card" key={collection.title}>
              <img
                src={optimizeCloudinaryImage(collection.image, 900)}
                alt={collection.title}
                loading="lazy"
                decoding="async"
              />
              <div className="featured-overlay">
                <h3>{collection.title}</h3>
                <span className="collection-link">
                  Explore <FaArrowRight />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- BEST SELLERS ---------- */}
      {(isLoadingProducts || bestSellers.length > 0) && (
        <section className="best-selling-section">
          <div className="section-heading">
            <span>Best Sellers</span>
            <h2>Customer Favorites</h2>
          </div>

          <div className="products-grid">
            {isLoadingProducts && bestSellers.length === 0
              ? Array.from({ length: 4 }, (_, i) => <div className="product-card skeleton" key={i} />)
              : bestSellers.map((product) => (
                  <Link to={`/product/${product.id}`} className="product-card" key={product.id}>
                    <div className="product-image">
                      <img
                        src={optimizeCloudinaryImage(product.image, 800)}
                        alt={product.title}
                        loading="lazy"
                      />
                      <span className="product-badge">Bestseller</span>
                    </div>
                    <div className="product-content">
                      <span className="product-category">{product.category}</span>
                      <h3>{product.title}</h3>
                      <p className="product-price">₹{product.price}</p>
                    </div>
                  </Link>
                ))}
          </div>
        </section>
      )}

      {/* ---------- WHY US ---------- */}
      <section className="why-section">
        <div className="section-heading light">
          <span>Why Choose Us</span>
          <h2>More Than Just Art</h2>
        </div>

        <div className="why-grid">
          {REASONS.map(({ icon: Icon, title, text }, index) => (
            <div className="why-card" key={title}>
              <div className="why-top">
                <Icon className="why-icon" />
                <span className="why-number">0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- TESTIMONIALS ---------- */}
      <section className="testimonial-section">
        <div className="section-heading">
          <span>Testimonials</span>
          <h2>What Our Customers Say</h2>
        </div>

        <div className="testimonial-layout">
          <div>
            <div className="testimonial-grid">
              {reviews.length > 0 ? (
                reviews.slice(0, visibleReviews).map((review) => (
                  <figure className="testimonial-card" key={review.id}>
                    <Stars value={review.rating} />
                    <blockquote>“{review.comment}”</blockquote>
                    <figcaption>
                      <span className="avatar">{review.name?.charAt(0).toUpperCase()}</span>
                      {review.name}
                    </figcaption>
                  </figure>
                ))
              ) : (
                <p className="no-reviews">No reviews yet. Be the first to share your experience!</p>
              )}
            </div>

            {reviews.length > visibleReviews && (
              <button
                type="button"
                className="ghost-btn show-more"
                onClick={() => setVisibleReviews((count) => count + REVIEWS_PER_PAGE)}
              >
                Show more reviews
              </button>
            )}
          </div>

          <div className="review-form-wrapper">
            <h3>Share Your Experience</h3>
            <p>Bought something from us? We'd love to hear about it.</p>

            <form className="review-form" onSubmit={handleReviewSubmit}>
              <label>
                Your Name
                <input
                  type="text"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <div className="rating-input">
                <span>Your Rating</span>
                <div className="rating-stars" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className={star <= (hoverRating || rating) ? "interactive-star active" : "interactive-star"}
                    >
                      <FaStar />
                    </button>
                  ))}
                </div>
              </div>

              <label>
                Your Review
                <textarea
                  value={comment}
                  maxLength={600}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </label>

              {formMessage && (
                <p className={`form-message ${formMessage.type}`} role="status">
                  {formMessage.text}
                </p>
              )}

              <button type="submit" className="art-btn review-submit-btn" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
