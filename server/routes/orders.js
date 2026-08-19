const router = require("express").Router();
const auth = require("../middleware/auth");
const Order = require("../models/Order");
const Product = require("../models/Product");

const makeOrderId = () => `FDZ${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`;

router.post("/", auth, async (req, res) => {
  try {
    const { customer, items, paymentMethod } = req.body;

    if (!customer?.name || !customer?.phone || !customer?.email ||
        !customer?.address || !customer?.city || !customer?.pincode) {
      return res.status(400).json({ message: "Complete delivery details are required" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }
    if (!["cod", "upi", "card"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Invalid payment method" });
    }

    const ids = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: ids }, available: true });
    const byId = new Map(products.map(p => [String(p._id), p]));

    const normalizedItems = [];
    let total = 0;

    for (const item of items) {
      const p = byId.get(String(item.productId));
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      if (!p) return res.status(400).json({ message: "One or more products are unavailable" });

      normalizedItems.push({
        product: p._id,
        name: p.name,
        image: p.image,
        price: p.price,
        quantity: qty
      });
      total += p.price * qty;
    }

    const order = await Order.create({
      orderId: makeOrderId(),
      user: req.user._id,
      customer,
      items: normalizedItems,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid"
    });

    res.status(201).json(order);
  } catch {
    res.status(500).json({ message: "Could not place order" });
  }
});

router.get("/", auth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

router.get("/:orderId", auth, async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

module.exports = router;
