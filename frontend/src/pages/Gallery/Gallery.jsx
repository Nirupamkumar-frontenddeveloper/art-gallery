import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { useProducts } from "../../context/productStore";
import "./Gallery.css";

function Gallery({ standaloneCategory }) {
  const { category } = useParams();
  const { products } = useProducts();
  const activeCategory = category || standaloneCategory;

  const filteredProducts = products.filter(
    (item) => item.category?.toLowerCase() === activeCategory?.toLowerCase()
  );

  const categoryTitle =
    activeCategory?.charAt(0).toUpperCase() +
    activeCategory?.slice(1);

  return (
    <div className="gallery-page">

      <div className="gallery-hero">
        <span>ARTIONARY COLLECTION</span>

        <h1>
          {categoryTitle}
        </h1>

        <p>
          Discover handcrafted artwork created
          with passion and attention to detail.
        </p>
      </div>

      <div className="gallery-grid">

        {filteredProducts.map((item) => (
          <div
            className="gallery-card"
            key={item.id}
          >

            <div className="gallery-image">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
              />
            </div>

            <div className="gallery-content">

              <h3>{item.title}</h3>

              <p className="gallery-desc">
                {item.description}
              </p>

              <div className="gallery-bottom">

                <span>
                  ₹{item.price}
                </span>

                <Link
                  to={`/product/${item.id}`}
                  className="art-btn"
                >
                  View Details
                </Link>

              </div>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Gallery;
