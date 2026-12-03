import { Link, useParams } from "react-router-dom";
import { FaCheck, FaShoppingBag } from "react-icons/fa";
import { useProducts } from "../../context/productStore";
import { useCart } from "../../context/CartContext";
import "./Gallery.css";

function Gallery({ standaloneCategory }) {
  const { category } = useParams();
  const { products, isLoadingProducts } = useProducts();
  const { addToCart, isInCart } = useCart();
  const activeCategory = category || standaloneCategory;

  const filteredProducts = products.filter(
    (item) => item.category?.toLowerCase() === activeCategory?.toLowerCase()
  );

  const categoryTitle = activeCategory?.charAt(0).toUpperCase() + activeCategory?.slice(1);

  return (
    <main className="gallery-page">
      <header className="gallery-hero">
        <span>Artionary Collection</span>
        <h1>{categoryTitle}</h1>
        <p>Discover handcrafted artwork created with passion and attention to detail.</p>
        {filteredProducts.length > 0 && (
          <small className="gallery-count">
            {filteredProducts.length} piece{filteredProducts.length === 1 ? "" : "s"}
          </small>
        )}
      </header>

      {isLoadingProducts && filteredProducts.length === 0 && (
        <div className="gallery-grid">
          {Array.from({ length: 4 }, (_, i) => (
            <div className="gallery-card skeleton" key={i} />
          ))}
        </div>
      )}

      {!isLoadingProducts && filteredProducts.length === 0 && (
        <div className="empty-state">
          <h2>Nothing here yet</h2>
          <p>New {categoryTitle?.toLowerCase()} pieces are on their way. Check back soon.</p>
          <Link to="/" className="art-btn">Back to Home</Link>
        </div>
      )}

      <div className="gallery-grid">
        {filteredProducts.map((item) => {
          const inCart = isInCart(item.id);
          return (
            <article className="gallery-card" key={item.id}>
              <Link to={`/product/${item.id}`} className="gallery-image">
                <img src={item.image} alt={item.title} loading="lazy" decoding="async" />
                {item.bestSeller && <span className="gallery-badge">Bestseller</span>}
              </Link>

              <div className="gallery-content">
                <h3>
                  <Link to={`/product/${item.id}`}>{item.title}</Link>
                </h3>
                <p className="gallery-desc">{item.description}</p>

                <div className="gallery-bottom">
                  <span className="gallery-price">₹{item.price}</span>
                  <button
                    type="button"
                    className={`gallery-add ${inCart ? "added" : ""}`}
                    onClick={() => addToCart(item)}
                    disabled={inCart}
                    aria-label={inCart ? `${item.title} is in your cart` : `Add ${item.title} to cart`}
                  >
                    {inCart ? <><FaCheck /> Added</> : <><FaShoppingBag /> Add</>}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

export default Gallery;
