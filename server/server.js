require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ ok: true, service: "FoodZone API" }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders", require("./routes/orders"));

if (process.env.NODE_ENV === "production") {
  const dist = path.join(__dirname, "../client/dist");
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
  }
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

async function seedProducts() {
  if (await Product.countDocuments()) return;
  const data = [
    ["Cheese Burger","Burger","Loaded with fresh cheese and crispy veggies.",149,"/images/burgers/burger1.png"],
    ["Veg Burger","Burger","Fresh veggie patty with cheese and crunchy salad.",99,"/images/burgers/burger2.png"],
    ["Chicken Burger","Burger","Juicy chicken burger with fresh toppings.",169,"/images/burgers/burger3.png"],
    ["Jumbo Burger","Burger","A large, filling burger for big appetites.",199,"/images/burgers/burger4.png"],
    ["Capsicum Pizza","Pizza","Cheesy pizza topped with fresh capsicum.",149,"/images/pizza/Pizza.png"],
    ["Onion Pizza","Pizza","Classic cheesy onion pizza.",99,"/images/pizza/pizza2.png"],
    ["Paneer Pizza","Pizza","Paneer tikka pizza with herbs and cheese.",199,"/images/pizza/—Pngtree—paneer tikka pizza with coriander_21194490.png"],
    ["Italian Pizza","Pizza","Italian-style pizza with a rich cheesy topping.",199,"/images/pizza/pizza4.png"],
    ["French Fries","Fries","Crispy golden fries.",69,"/images/fries/small fries.png"],
    ["Fries with Extra Sauce","Fries","Crispy fries with extra sauce.",99,"/images/fries/—Pngtree—3d realistic angled french fries_23497871.png"],
    ["Pizza Puff","Fries","Crispy pizza puff snack.",49,"/images/fries/pizzapuff.png"],
    ["Sandwich","Fries","Fresh and tasty loaded sandwich.",79,"/images/fries/sandwich.png"],
    ["Sprite","Drinks","Fresh chilled lemon-lime drink.",79,"/images/drinks/420-4204331_glass-of-sprite-sprite-in-a-cup-hd.png"],
    ["Fanta","Drinks","Fresh orange cold drink.",99,"/images/drinks/5bbc00ed121ae-40f4f3b9cb58a64542e7e59c613be03d.png"],
    ["Coca-Cola","Drinks","Chilled cola served with ice.",109,"/images/drinks/—Pngtree—iced coca-cola glass_23904076.png"],
    ["Cold Coffee","Drinks","Creamy chilled cold coffee.",199,"/images/drinks/coldcoffee.png"]
  ].map(([name,category,description,price,image]) => ({name,category,description,price,image}));
  await Product.insertMany(data);
  console.log("Menu seeded");
}

connectDB()
  .then(seedProducts)
  .then(() => app.listen(PORT, () => console.log(`FoodZone API running on http://localhost:${PORT}`)))
  .catch(err => {
    console.error("MongoDB connection failed:", err.message);
    console.error("Check server/.env and make sure MongoDB is running or Atlas is configured.");
    process.exit(1);
  });
