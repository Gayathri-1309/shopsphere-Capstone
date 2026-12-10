const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const products = [
  { id: 1, name: "Minimal Everyday Backpack", category: "Accessories", price: 1299, oldPrice: 1699, rating: 4.8, emoji: "🎒", color: "#e9e3d8", description: "A lightweight everyday backpack with plenty of room for your essentials." },
  { id: 2, name: "Classic Wireless Headphones", category: "Electronics", price: 2499, oldPrice: 3299, rating: 4.7, emoji: "🎧", color: "#e4e8ef", description: "Comfortable wireless listening with a clean, timeless design." },
  { id: 3, name: "Ceramic Coffee Mug", category: "Home", price: 499, oldPrice: 699, rating: 4.6, emoji: "☕", color: "#eee2d7", description: "A simple ceramic mug for your favourite morning coffee." },
  { id: 4, name: "Everyday Running Shoes", category: "Fashion", price: 2199, oldPrice: 2799, rating: 4.9, emoji: "👟", color: "#e5e9df", description: "Versatile everyday shoes made for comfort and movement." },
  { id: 5, name: "Smart Watch Series", category: "Electronics", price: 3999, oldPrice: 4999, rating: 4.5, emoji: "⌚", color: "#e4e4eb", description: "Keep your day organised with useful smart features." },
  { id: 6, name: "Soft Cotton Tote Bag", category: "Accessories", price: 399, oldPrice: 549, rating: 4.7, emoji: "👜", color: "#eee6d8", description: "A reusable tote bag for errands, books and everyday plans." },
  { id: 7, name: "Desk Plant Pot", category: "Home", price: 599, oldPrice: 799, rating: 4.4, emoji: "🪴", color: "#e1e9df", description: "Add a little greenery to your desk or favourite corner." },
  { id: 8, name: "Modern Sunglasses", category: "Fashion", price: 899, oldPrice: 1199, rating: 4.6, emoji: "🕶️", color: "#e8e3df", description: "A versatile frame that completes a relaxed everyday look." }
];

app.get("/api/health", (_req, res) => res.json({ status: "ok", message: "ShopSphere API is running" }));

app.get("/api/products", (req, res) => {
  const { category, search, sort } = req.query;
  let result = [...products];
  if (category && category !== "All") result = result.filter(p => p.category === category);
  if (search) {
    const term = String(search).toLowerCase();
    result = result.filter(p => (p.name + " " + p.category + " " + p.description).toLowerCase().includes(term));
  }
  if (sort === "price-low") result.sort((a, b) => a.price - b.price);
  if (sort === "price-high") result.sort((a, b) => b.price - a.price);
  if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
  res.json({ count: result.length, products: result });
});

app.get("/api/products/:id", (req, res) => {
  const product = products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

app.use(express.static(path.join(__dirname, "../client/dist")));
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../client/dist/index.html"), err => {
    if (err) res.status(404).send("ShopSphere frontend not built yet. Run npm run build.");
  });
});

app.listen(PORT, () => console.log(`ShopSphere server running on port ${PORT}`));
