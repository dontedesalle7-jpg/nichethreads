import express from 'express';

const router = express.Router();

// GET /api/printify/products - Returns list of available products and default POD pricing
router.get('/products', (req, res) => {
  const products = [
    {
      blueprint_id: 71,
      name: "Bella+Canvas 3001 Unisex T-Shirt",
      description: "The classic unisex jersey short sleeve tee. Soft cotton and quality print make users fall in love with it over and over again.",
      estimated_wholesale_cost: 9.11,
      recommended_retail_price: 24.99,
      variants_count: 54,
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      colors: ["Black", "White", "Navy", "Athletic Heather", "Dark Grey Heather"]
    },
    {
      blueprint_id: 484,
      name: "Gildan 18000 Unisex Sweatshirt",
      description: "A sturdy and warm sweatshirt bound to keep you warm in the colder months. A pre-shrunk, classic fit sweater that's made with air-jet spun yarn.",
      estimated_wholesale_cost: 13.52,
      recommended_retail_price: 34.99,
      variants_count: 36,
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      colors: ["Black", "White", "Navy", "Sport Grey", "Forest Green"]
    },
    {
      blueprint_id: 5,
      name: "Gildan 5000 Heavy Cotton Tee",
      description: "The specialty spun fibers provide a smooth surface for premium printing vividity and sharpness. No side seams mean there are no itchy interruptions under the arms.",
      estimated_wholesale_cost: 7.95,
      recommended_retail_price: 19.99,
      variants_count: 62,
      sizes: ["S", "M", "L", "XL", "2XL", "3XL", "4XL"],
      colors: ["Black", "White", "Royal Blue", "Red", "Grey"]
    },
    {
      blueprint_id: 104,
      name: "Gildan 18500 Unisex Hoodie",
      description: "Relaxed fit unisex hoodie featuring a spacious kangaroo pocket and durable double-needle stitching, perfect for daily cozy wear.",
      estimated_wholesale_cost: 16.20,
      recommended_retail_price: 39.99,
      variants_count: 40,
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      colors: ["Black", "White", "Navy", "Sport Grey", "Red"]
    }
  ];

  res.json(products);
});

export default router;
