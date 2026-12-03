import {
  useState,
  useEffect,
} from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import axios from "axios";

import {
  FaBoxOpen,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaLock,
} from "react-icons/fa";

import { useCart } from "../../context/CartContext";
import { API_URL } from "../../context/productStore";

import "./Checkout.css";

let razorpayScriptPromise;

const loadRazorpay = () => {
  if (window.Razorpay) return Promise.resolve();
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        razorpayScriptPromise = null;
        reject(new Error("Could not load payment checkout"));
      };
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
};


function Checkout() {

  const location = useLocation();
  const navigate = useNavigate();

  const { clearCart } = useCart();

  const checkoutData = location.state;


  const [formData, setFormData] =
    useState({
      fullName: "",
      phone: "",
      pincode: "",
      city: "",
      state: "",
      address: "",
    });


  const [isProcessing, setIsProcessing] =
    useState(false);

  const [status, setStatus] =
    useState("");

  const [isLoadingPincode, setIsLoadingPincode] =
    useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);

  useEffect(() => {
    loadRazorpay().catch(() => {});
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/coupons`).then(({ data }) => setAvailableCoupons(data)).catch(() => setAvailableCoupons([]));
  }, []);


  // ================= PINCODE API =================

  useEffect(() => {

    const fetchPincodeDetails =
      async () => {

        if (
          formData.pincode.length !== 6
        ) {
          return;
        }

        try {

          setIsLoadingPincode(true);

          const response =
            await axios.get(
              `https://api.postalpincode.in/pincode/${formData.pincode}`
            );

          const data =
            response.data[0];

          if (
            data.Status === "Success" &&
            data.PostOffice &&
            data.PostOffice.length > 0
          ) {

            const postOffice =
              data.PostOffice[0];

            setFormData((prev) => ({
              ...prev,

              city:
                postOffice.District ||
                "",

              state:
                postOffice.State ||
                "",
            }));

          } else {

            setStatus(
              "Invalid pincode"
            );

          }

        } catch (error) {

          console.log(
            "Pincode error:",
            error
          );

        } finally {

          setIsLoadingPincode(false);

        }

      };


    fetchPincodeDetails();

  }, [formData.pincode]);


  // ================= HANDLE INPUT =================

  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;

    if (
      name === "phone"
    ) {

      const phone =
        value.replace(/\D/g, "")
          .slice(0, 10);

      setFormData({
        ...formData,
        phone,
      });

      return;
    }


    if (
      name === "pincode"
    ) {

      const pincode =
        value.replace(/\D/g, "")
          .slice(0, 6);

      setFormData({
        ...formData,

        pincode,

        city:
          pincode.length < 6
            ? ""
            : formData.city,

        state:
          pincode.length < 6
            ? ""
            : formData.state,
      });

      return;
    }


    setFormData({
      ...formData,
      [name]: value,
    });

  };


  // ================= EMPTY CHECKOUT =================

  if (!checkoutData) {

    return (

      <div className="checkout-empty">

        <div>

          <h2>
            No Product Selected
          </h2>

          <button
            onClick={() =>
              navigate("/")
            }
          >
            Continue Shopping
          </button>

        </div>

      </div>

    );

  }


  // ================= TOTAL =================

  const totalAmount =
    checkoutData.type === "single"
      ? Number(
          checkoutData.product.price
        )
      : Number(
          checkoutData.total
        );

  const couponPercent = Math.min(90, Math.max(0, Number(appliedCoupon?.discountPercent) || 0));
  const discountAmount = Math.round((totalAmount * couponPercent / 100) * 100) / 100;
  const payableAmount = Math.max(0, totalAmount - discountAmount);
  const productIds = checkoutData.type === "single" ? [checkoutData.product.id] : checkoutData.items.map((item) => item.id);

  const applyCoupon = async (codeToApply = couponCode) => {
    if (!codeToApply.trim()) {
      setCouponMessage("Enter a coupon code first");
      return;
    }

    try {
      setIsApplyingCoupon(true);
      const { data } = await axios.post(`${API_URL}/coupons/validate`, {
        code: codeToApply,
        subtotal: totalAmount,
        productIds,
      });
      setAppliedCoupon(data);
      setCouponCode(data.code);
      setCouponMessage(`${data.discountPercent}% discount applied`);
    } catch (error) {
      setAppliedCoupon(null);
      setCouponMessage(error.response?.data?.message || "Could not apply coupon");
    } finally {
      setIsApplyingCoupon(false);
    }
  };


  // ================= VALIDATE FORM =================

  const validateForm = () => {

    if (
      !formData.fullName.trim()
    ) {

      setStatus(
        "Please enter your full name"
      );

      return false;

    }


    if (
      formData.phone.length !== 10
    ) {

      setStatus(
        "Please enter a valid 10 digit phone number"
      );

      return false;

    }


    if (
      formData.pincode.length !== 6
    ) {

      setStatus(
        "Please enter a valid 6 digit pincode"
      );

      return false;

    }


    if (
      !formData.city.trim()
    ) {

      setStatus(
        "Please enter your city"
      );

      return false;

    }


    if (
      !formData.state.trim()
    ) {

      setStatus(
        "Please enter your state"
      );

      return false;

    }


    if (
      !formData.address.trim()
    ) {

      setStatus(
        "Please enter your complete address"
      );

      return false;

    }


    return true;

  };


  // ================= PAYMENT =================

  const handlePayment =
    async () => {

      if (!validateForm()) {
        return;
      }


      setStatus("");
      setIsProcessing(true);


      try {

        await loadRazorpay();

        // CREATE RAZORPAY ORDER

        const { data } =
          await axios.post(
            `${API_URL}/create-order`,
            {
              amount:
                Math.round(
                  totalAmount * 100
                ),
              couponCode: appliedCoupon?.code,
              productIds,
              // The server prices the order from these, not from `amount`
              items:
                checkoutData.type === "single"
                  ? [{ id: checkoutData.product.id, quantity: 1 }]
                  : checkoutData.items.map((item) => ({ id: item.id, quantity: item.quantity })),
            }
          );


        const options = {

          key:
            import.meta.env
              .VITE_RAZORPAY_KEY_ID,


          amount:
            data.amount,


          currency:
            data.currency,


          order_id:
            data.id,


          name:
            "ARTIONARY",


          description:
            "Artwork Purchase",


          prefill: {

            name:
              formData.fullName,

            contact:
              formData.phone,

          },


          theme: {
            color: "#b08d57",
          },


          handler:
            async (response) => {

              try {

                const verify =
                  await axios.post(
                    `${API_URL}/verify-payment`,
                    {

                      ...response,


                      customerName:
                        formData.fullName,


                      phone:
                        formData.phone,


                      address:
                        formData.address,


                      pincode:
                        formData.pincode,


                      city:
                        formData.city,


                      state:
                        formData.state,


                      items:

                        checkoutData.type ===
                        "single"

                          ? [

                              {
                                productId:
                                  checkoutData
                                    .product.id,

                                title:
                                  checkoutData
                                    .product.title,

                                image:
                                  checkoutData
                                    .product.image,

                                quantity:
                                  1,

                                price:
                                  checkoutData
                                    .product.price,
                              },

                            ]

                          : checkoutData.items.map(
                              (item) => ({

                                productId:
                                  item.id,

                                title:
                                  item.title,

                                image:
                                  item.image,

                                quantity:
                                  item.quantity,

                                price:
                                  item.price,

                              })
                            ),


                      subtotalAmount: totalAmount,
                      discountAmount: data.discountAmount || discountAmount,
                      couponCode: data.couponCode || appliedCoupon?.code || null,
                      totalAmount: data.totalAmount || payableAmount,

                    }
                  );


                if (
                  verify.data.success
                ) {

                  setStatus(
                    "Payment Successful"
                  );


                  // =========================
                  // CLEAR CART AFTER PAYMENT
                  // =========================

                  clearCart();


                  setTimeout(() => {

                    navigate(
                      "/my-orders",
                      {
                        state: {
                          phone:
                            formData.phone,
                        },
                      }
                    );

                  }, 700);

                }


              } catch (error) {

                console.log(
                  "Verification Error:",
                  error
                );

                setStatus(
                  "Payment Verification Failed"
                );

                setIsProcessing(false);

              }

            },


          modal: {

            ondismiss: () => {

              setStatus(
                "Payment Cancelled"
              );

              setIsProcessing(false);

            },

          },

        };


        const razorpay =
          new window.Razorpay(
            options
          );


        razorpay.on(
          "payment.failed",
          () => {

            setStatus(
              "Payment Failed"
            );

            setIsProcessing(false);

          }
        );


        razorpay.open();


      } catch (error) {

        console.log(
          "Payment Error:",
          error
        );

        setStatus(
          error.response?.data?.message ||
          "Payment Failed"
        );

        setIsProcessing(false);

      }

    };


  return (

    <section className="checkout-page">

      <div className="checkout-wrapper">


        {/* HEADER */}

        <div className="checkout-header">

          <div>

            <span>
              SECURE CHECKOUT
            </span>

            <h1>
              Complete Your Order
            </h1>

          </div>


        </div>


        {/* MAIN CONTENT */}

        <div className="checkout-container">


          {/* ORDER SUMMARY */}

          <div className="checkout-left">

            <div className="checkout-section-title">

              <div className="title-icon">
                <FaBoxOpen />
              </div>

              <div>

                <span>
                  YOUR ORDER
                </span>

                <h2>
                  Order Summary
                </h2>

              </div>

            </div>


            <div className="checkout-products">


              {checkoutData.type ===
              "single"

                ? (

                  <div className="checkout-product">

                    <img
                      src={
                        checkoutData
                          .product.image
                      }
                      alt={
                        checkoutData
                          .product.title
                      }
                    />


                    <div className="checkout-product-info">

                      <h3>
                        {
                          checkoutData
                            .product.title
                        }
                      </h3>


                      {checkoutData
                        .product.description && (

                        <p>
                          {
                            checkoutData
                              .product.description
                          }
                        </p>

                      )}


                      <div className="product-meta">

                        <span>
                          Qty: 1
                        </span>


                        <h4>
                          ₹
                          {
                            checkoutData
                              .product.price
                          }
                        </h4>

                      </div>

                    </div>

                  </div>

                )

                : (

                  checkoutData.items.map(
                    (item) => (

                      <div
                        className="checkout-product"
                        key={item.id}
                      >

                        <img
                          src={item.image}
                          alt={item.title}
                        />


                        <div className="checkout-product-info">

                          <h3>
                            {item.title}
                          </h3>


                          <div className="product-meta">

                            <span>
                              Qty:
                              {" "}
                              {item.quantity}
                            </span>


                            <h4>
                              ₹
                              {
                                item.price *
                                item.quantity
                              }
                            </h4>

                          </div>

                        </div>

                      </div>

                    )
                  )

                )}

            </div>


            {/* PRICE SUMMARY */}

            <div className="checkout-price-summary">

              <div>

                <span>
                  Subtotal
                </span>

                <strong>
                  ₹{totalAmount}
                </strong>

              </div>


              <div>

                <span>
                  Shipping
                </span>

                <strong className="free-shipping">
                  FREE
                </strong>

              </div>


              <div className="coupon-row">
                <label htmlFor="coupon-code">Discount code</label>
                <div className="coupon-controls">
                  <input
                    id="coupon-code"
                    value={couponCode}
                    onChange={(event) => {
                      setCouponCode(event.target.value.toUpperCase());
                      setAppliedCoupon(null);
                      setCouponMessage("");
                    }}
                    placeholder="e.g. FESTIVE10"
                  />
                  <button type="button" onClick={applyCoupon} disabled={isApplyingCoupon}>
                    {isApplyingCoupon ? "Applying..." : "Apply"}
                  </button>
                </div>
                {couponMessage && <small className={appliedCoupon ? "coupon-success" : "coupon-error"}>{couponMessage}</small>}
                {availableCoupons.length > 0 && <div className="coupon-options"><span>Available offers</span><div>{availableCoupons.map((coupon) => <button type="button" key={coupon.code} onClick={() => { setCouponCode(coupon.code); applyCoupon(coupon.code); }}>{coupon.code} · {coupon.discountPercent}% off</button>)}</div></div>}
              </div>

              {appliedCoupon && (
                <div className="discount-row">
                  <span>Discount ({appliedCoupon.code})</span>
                  <strong>-₹{discountAmount}</strong>
                </div>
              )}

              {appliedCoupon && <p className="coupon-calculation">₹{totalAmount} − {couponPercent}% (₹{discountAmount}) = ₹{payableAmount}</p>}

              <div className="total-row">

                <span>
                  Total
                </span>

                <strong>
                  ₹{payableAmount}
                </strong>

              </div>

            </div>

          </div>


          {/* DELIVERY DETAILS */}

          <div className="checkout-right">

            <div className="checkout-section-title">

              <div className="title-icon">
                <FaMapMarkerAlt />
              </div>


              <div>

                <span>
                  DELIVERY ADDRESS
                </span>

                <h2>
                  Delivery Details
                </h2>

              </div>

            </div>


            <div className="checkout-form">


              {/* NAME */}

              <div className="form-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={
                    formData.fullName
                  }
                  onChange={
                    handleChange
                  }
                />

              </div>


              {/* PHONE */}

              <div className="form-group">

                <label>
                  Phone Number
                </label>


                <div className="input-wrapper">

                  <FaPhoneAlt />

                  <input
                    type="tel"
                    name="phone"
                    placeholder="10 digit mobile number"
                    value={
                      formData.phone
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

              </div>


              {/* PINCODE */}

              <div className="form-group">

                <label>
                  Pincode
                </label>

                <input
                  type="text"
                  name="pincode"
                  placeholder="Enter 6 digit pincode"
                  value={
                    formData.pincode
                  }
                  onChange={
                    handleChange
                  }
                />

                {isLoadingPincode && (
                  <small>
                    Fetching location...
                  </small>
                )}

              </div>


              {/* CITY STATE */}

              <div className="form-row">

                <div className="form-group">

                  <label>
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={
                      formData.city
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>


                <div className="form-group">

                  <label>
                    State
                  </label>

                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={
                      formData.state
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

              </div>


              {/* ADDRESS */}

              <div className="form-group">

                <label>
                  Complete Address
                </label>

                <textarea
                  name="address"
                  placeholder="House No., Building, Street, Area"
                  value={
                    formData.address
                  }
                  onChange={
                    handleChange
                  }
                />

              </div>


              {/* STATUS */}

              {status && (

                <div className="checkout-status">
                  {status}
                </div>

              )}


              {/* PAYMENT */}

              <button
                className="checkout-btn"
                onClick={
                  handlePayment
                }
                disabled={
                  isProcessing
                }
              >

                {isProcessing
                  ? "Processing..."
                  : `Pay ₹${payableAmount}`}

              </button>


              <div className="secure-payment">

                <FaLock />

                Secure payment powered by Razorpay

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  );

}


export default Checkout;
