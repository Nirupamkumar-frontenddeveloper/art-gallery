import { Link, useNavigate } from "react-router-dom";
import { FaMinus, FaPlus, FaTrashAlt, FaArrowRight, FaShoppingBag } from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();
  const { cartItems, cartCount, removeFromCart, increaseQty, decreaseQty } = useCart();

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    navigate("/checkout", {
      state: { type: "cart", items: cartItems, total },
    });
  };

  return (
    <main className="cart-page">
      <header className="cart-header">
        <span>Your Selections</span>
        <h1>Shopping Cart</h1>
      </header>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <FaShoppingBag className="empty-cart-icon" />
          <h2>Your cart is empty</h2>
          <p>Add some beautiful artwork to get started.</p>
          <Link to="/" className="art-btn">Start Shopping</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-items">
            {cartItems.map((item) => (
              <li className="cart-item" key={item.id}>
                <Link to={`/product/${item.id}`} className="cart-thumb">
                  <img src={item.image} alt={item.title} />
                </Link>

                <div className="cart-info">
                  <span className="cart-category">{item.category}</span>
                  <h3>
                    <Link to={`/product/${item.id}`}>{item.title}</Link>
                  </h3>
                  <p className="item-price">₹{item.price} each</p>

                  <div className="cart-controls">
                    <div className="quantity-box">
                      <button
                        type="button"
                        onClick={() => decreaseQty(item.id)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        <FaMinus />
                      </button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button type="button" onClick={() => increaseQty(item.id)} aria-label="Increase quantity">
                        <FaPlus />
                      </button>
                    </div>

                    <button type="button" className="remove-btn" onClick={() => removeFromCart(item.id)}>
                      <FaTrashAlt /> Remove
                    </button>
                  </div>
                </div>

                <p className="item-total">₹{item.price * item.quantity}</p>
              </li>
            ))}
          </ul>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <dl>
              <div>
                <dt>Items ({cartCount})</dt>
                <dd>₹{total}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>Calculated at checkout</dd>
              </div>
              <div className="summary-total">
                <dt>Total</dt>
                <dd>₹{total}</dd>
              </div>
            </dl>

            <button type="button" className="cart-checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout <FaArrowRight />
            </button>

            <Link to="/#products" className="continue-link">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
