const express = require("express");
const router = express.Router();
const Registration = require("../models/Registration");
const Dashboard = require("../models/Dashboard");
const passport = require("passport");

// GET Signup Page
router.get("/signup", (req, res) => {
  res.render("signup");
});

// POST Signup Request
router.post("/signup", async (req, res) => {
  const { fullName, email, phoneNumber, password } = req.body;
  try {
    const user = new Registration({ fullName, email, phoneNumber });
    await Registration.register(user, password);
    res.render("signup", { success: true });
  } catch (err) {
    console.error(err);
    res.render("signup", { formData: req.body });
  }
});

// GET Login Page
router.get("/login", (req, res) => {
  res.render("login");
});

// POST Login Request
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.render("login", { email: req.body.email });
    
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return res.redirect("/after");
    });
  })(req, res, next);
});

// GET Dashboard Page
router.get("/dashboard", async (req, res) => {
  try {
    const products = await Dashboard.find();
    
    // Calculate the total inventory value dynamically
    // Use (item.price * item.quantity) if you want stock valuation, 
    // or just item.price if you strictly want a sum of individual unit prices.
    const totalInStock = products.reduce((sum, product) => {
      const price = Number(product.price) || 0;
      const quantity = Number(product.quantity) || 1; // Default to 1 if quantity is empty
      return sum + (price * quantity); 
    }, 0);
    
    // 1. Read the temporary success state from the session
    const success = req.session.productSuccess || false;
    
    // 2. IMMEDIATELY wipe it from the session storage memory
    req.session.productSuccess = false; 
    
    // 3. Pass products AND totalInStock to the Pug template
    res.render("dashboard", { products, success, totalInStock, formData: null });
  } catch (err) {
    console.error("Error fetching products:", err);
    res.render("dashboard", { products: [], success: false, totalInStock: 0, formData: null });
  }
});

// POST Dashboard Page
router.post("/dashboard", async (req, res) => {
  const { product_name, category, price, quantity, color } = req.body;
  try {
    const newProduct = new Dashboard({ product_name, category, price, quantity, color });
    await newProduct.save();
    console.log("Product saved successfully");
    
    // 1. Store the success state temporarily in the user's session
    req.session.productSuccess = true;
    
    // 2. Redirect to a completely clean URL string (/dashboard)
    res.redirect("/dashboard");
  } catch (err) {
    console.error("Error saving product:", err);
    const products = await Dashboard.find().catch(() => []);
    res.render("dashboard", { products, success: false, formData: req.body });
  }
});

router.get("/after", (req, res) => {
  res.render("after");
});

module.exports = router;