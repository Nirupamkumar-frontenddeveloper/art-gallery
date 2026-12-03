const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const db = require("../firebase");
const { requireAdmin } = require("../middleware/adminAuth");

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Must match the status options in frontend/src/pages/AdminOrders/AdminOrders.jsx
const ORDER_STATUSES = ["Order Placed", "In Packing", "Shipped", "Out For Delivery", "Delivered"];

/**
 * Work out the price on the server from the product IDs and quantities.
 * Never trust a price sent by the browser: a customer can edit it.
 */
const priceItems = async (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    throw Object.assign(new Error("Your cart is empty"), { status: 400 });
  }

  // Merge duplicates and clamp quantities to 1–20
  const quantities = new Map();
  for (const item of rawItems) {
    const id = String(item?.id || "").trim();
    const quantity = Math.min(20, Math.max(1, Math.floor(Number(item?.quantity) || 1)));
    if (id) quantities.set(id, (quantities.get(id) || 0) + quantity);
  }

  const docs = await Promise.all(
    [...quantities.keys()].map((id) => db.collection("products").doc(id).get())
  );

  return docs.map((doc) => {
    if (!doc.exists || doc.data().deleted) {
      throw Object.assign(new Error("A product in your cart is no longer available"), { status: 400 });
    }
    const product = doc.data();
    return {
      productId: doc.id,
      title: product.title,
      image: product.image,
      price: Number(product.price),
      quantity: quantities.get(doc.id),
    };
  });
};

const applyCoupon = async (couponCode, productIds, subtotalPaise) => {
  if (!couponCode) return { code: null, discountPaise: 0 };

  const code = String(couponCode).trim().toUpperCase();
  const couponDoc = await db.collection("coupons").doc(code).get();
  const coupon = couponDoc.data();

  if (!couponDoc.exists || coupon.active === false) {
    throw Object.assign(new Error("This coupon is no longer valid"), { status: 400 });
  }
  if (coupon.productId && !productIds.includes(coupon.productId)) {
    throw Object.assign(new Error("This coupon applies to a different product"), { status: 400 });
  }
  const percent = Number(coupon.discountPercent);
  if (!Number.isFinite(percent) || percent <= 0 || percent > 90) {
    throw Object.assign(new Error("This coupon has an invalid discount"), { status: 400 });
  }
  return { code, discountPaise: Math.round((subtotalPaise * percent) / 100) };
};

router.post("/create-order", async (req, res) => {
  try {
    const { couponCode, items } = req.body;

    const pricedItems = await priceItems(items);
    const subtotalPaise = Math.round(
      pricedItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100
    );
    const { code, discountPaise } = await applyCoupon(
      couponCode,
      pricedItems.map((item) => item.productId),
      subtotalPaise
    );
    const finalPaise = subtotalPaise - discountPaise;

    if (finalPaise < 100) {
      return res.status(400).json({ success: false, message: "Order total must be at least ₹1" });
    }

    const order = await razorpay.orders.create({
      amount: finalPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // Remember what the server priced, so /verify-payment can save exactly that.
    await db.collection("pendingOrders").doc(order.id).set({
      items: pricedItems,
      subtotalAmount: subtotalPaise / 100,
      discountAmount: discountPaise / 100,
      couponCode: code,
      totalAmount: finalPaise / 100,
      createdAt: new Date().toISOString(),
    });

    res.json({
      success: true,
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      couponCode: code,
      discountAmount: discountPaise / 100,
      totalAmount: finalPaise / 100,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(error.status || 500).json({
      success: false,
      message: error.status ? error.message : "Order creation failed",
    });
  }
});

router.post("/verify-payment", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      phone,
      address,
      pincode,
      city,
      state,
    } = req.body;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureOk =
      typeof razorpay_signature === "string" &&
      razorpay_signature.length === expectedSignature.length &&
      crypto.timingSafeEqual(Buffer.from(razorpay_signature), Buffer.from(expectedSignature));

    if (!signatureOk) {
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    const pendingRef = db.collection("pendingOrders").doc(razorpay_order_id);
    const pending = await pendingRef.get();
    if (!pending.exists) {
      return res.status(400).json({ success: false, message: "Order not found for this payment" });
    }

    const orderData = {
      orderId: "ORD-" + Date.now(),
      customerName: String(customerName || "").trim(),
      phone: String(phone || "").trim(),
      address: String(address || "").trim(),
      pincode: String(pincode || "").trim(),
      city: String(city || "").trim(),
      state: String(state || "").trim(),
      ...pending.data(), // items and amounts as priced by the server
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: "Paid",
      orderStatus: "Order Placed",
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("orders").add(orderData);
    await pendingRef.delete();

    res.json({ success: true, orderId: docRef.id });
  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({ success: false, message: "Verification failed" });
  }
});

// Admin only: every customer's name, phone and address
router.get("/orders", requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.collection("orders").orderBy("createdAt", "desc").get();
    res.json(snapshot.docs.map((doc) => ({ _id: doc.id, ...doc.data() })));
  } catch (error) {
    console.error("Fetch orders error:", error);
    res.status(500).json({ success: false });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const doc = await db.collection("orders").doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    res.json({ _id: doc.id, ...doc.data() });
  } catch (error) {
    console.error("Fetch order error:", error);
    res.status(500).json({ success: false });
  }
});

router.get("/orders-by-phone/:phone", async (req, res) => {
  try {
    const snapshot = await db.collection("orders").where("phone", "==", req.params.phone).get();
    const orders = snapshot.docs
      .map((doc) => ({ _id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(orders);
  } catch (error) {
    console.error("Fetch orders by phone error:", error);
    res.status(500).json({ success: false });
  }
});

// Admin only
router.put("/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const { orderStatus } = req.body;
    if (!ORDER_STATUSES.includes(orderStatus)) {
      return res.status(400).json({ success: false, message: "Unknown order status" });
    }

    await db.collection("orders").doc(req.params.id).update({
      orderStatus,
      updatedAt: new Date().toISOString(),
    });
    res.json({ success: true, message: "Status Updated" });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ success: false });
  }
});

module.exports = router;
