const router = require("express").Router();
const Product = require("../models/Product");

router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = { available: true };
    if (category && category !== "All") filter.category = category;
    if (search) filter.name = { $regex: search.trim(), $options: "i" };

    const products = await Product.find(filter).sort({ category: 1, name: 1 });
    res.json(products);
  } catch {
    res.status(500).json({ message: "Could not load menu" });
  }
});

module.exports = router;
