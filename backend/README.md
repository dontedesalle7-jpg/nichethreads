# NicheThreads Hyper-Niche apparel POD API Backend

The NicheThreads Backend is a robust, production-ready Node.js Express API server that drives the hyper-niche apparel Print-On-Demand (POD) workflow. It integrates with Leonardo.ai for image generation, Remove.bg for automatic transparency, Supabase for cloud asset storage, Printify for mockup generation and automated order fulfillment, and Etsy/Shopify for listing publication.

---

## Features

1. **AI Prompt Builder Matrix** — Dynamically constructs high-performing image generation prompts by cross-referencing ultra-specific professional niches (e.g., Pediatric ICU Nurse) and aesthetic vibes (e.g., Watercolor, Retro, Chalkboard).
2. **Leonardo.ai Integration** — Automated high-quality image generation matching built prompts, with an async background polling engine.
3. **Remove.bg Pipeline** — Instant background removal to output transparent PNGs suitable for professional garment printing.
4. **Supabase Cloud Upload** — Automated upload of final transparent designs to Supabase Storage.
5. **Printify Integration** — Maps designs to product templates (e.g., Bella+Canvas 3001), triggers mockup generation, and prepares pricing.
6. **Etsy OpenAPI v3** — Creates fully optimized draft listings, uploads mockups, and structures tags.
7. **Shopify REST API** — Creates fully structured draft products with images, variants, and tags.
8. **Automated Webhook Order Fulfillment** — Listeners for incoming orders from Etsy and Shopify that extract buyer details, fetch product mapping, submit orders to Printify, and track completion states.
9. **Dynamic Settings DB Store** — Dynamic settings table in SQLite allowing full credential updates directly from the admin panel (or falling back to `.env`).

---

## File Structure

```text
/home/team/shared/nichethreads/backend/
├── src/
│   ├── db/
│   │   └── index.js            # SQLite database + schemas via better-sqlite3
│   ├── services/
│   │   ├── promptBuilder.js    # AI prompt-construction matrix
│   │   ├── leonardo.js         # Leonardo.ai image generation service
│   │   ├── removeBg.js         # Remove.bg transparent background removal
│   │   ├── supabase.js         # Supabase Storage asset uploader
│   │   ├── printify.js         # Printify product maps + order submitter
│   │   ├── etsy.js             # Etsy OpenAPI v3 listing draft creator
│   │   └── shopify.js          # Shopify REST draft product creator
│   ├── routes/
│   │   ├── designs.js          # /api/designs (generation, bg-removal)
│   │   ├── products.js         # /api/products (push to Printify/Etsy/Shopify)
│   │   ├── orders.js           # /api/orders (fetch/create orders)
│   │   ├── webhooks.js         # /api/webhook (Etsy/Shopify webhook fulfillment)
│   │   └── settings.js         # /api/settings (credential managers)
│   └── server.js               # Main Express app bound to port 8000
├── .env.example                # Template for environment keys
├── .env                        # Live config variables
├── nichethreads.db             # Local SQLite database file
├── package.json                # Project dependencies and startup script
└── start.sh                    # Server startup script
```

---

## Installation & Setup

1. Make sure you are inside the backend directory:
   ```bash
   cd /home/team/shared/nichethreads/backend
   ```

2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

3. Configure your API keys in the `.env` file or update them dynamically via the Settings API `/api/settings`.

---

## Running the Server

- To start the server in the foreground:
  ```bash
  npm start
  ```

- To start the server in the background (survives terminal exit):
  ```bash
  ./start.sh
  ```

The server binds publicly to `0.0.0.0` on port `8000`.

---

## API Documentation

### 1. Health & Status
- **GET** `/api/health`
  - Returns server uptime, database metrics (number of designs, products, orders).

### 2. Settings Configuration
- **GET** `/api/settings`
  - Returns configured settings keys with obscured credentials.
- **POST** `/api/settings`
  - Body: `{ "PRINTIFY_API_KEY": "new_key", "ETSY_ACCESS_TOKEN": "new_token" }`
  - Saves settings directly in the database.

### 3. Designs Generation
- **POST** `/api/designs/generate-design`
  - Body: `{ "niche": "Pediatric ICU Nurse", "vibe": "watercolor" }`
  - Instantly inserts design, triggers Leonardo generation, and starts async background polling.
- **POST** `/api/designs/remove-bg`
  - Body: `{ "designId": "<uuid>" }`
  - Removes background, uploads to Supabase, and updates status.
- **GET** `/api/designs`
  - List all generated designs.

### 4. Products Publication
- **POST** `/api/products`
  - Body:
    ```json
    {
      "designId": "<uuid>",
      "blueprintId": 71,
      "printProviderId": 2,
      "price": 24.99,
      "platforms": ["printify", "etsy", "shopify"]
    }
    ```
  - Creates the product on Printify, publishes draft listings on Etsy, and publishes draft products on Shopify.

### 5. Webhook Fulfillment
- **POST** `/api/webhook/order-fulfilled`
  - Processes Shopify or Etsy order events, performs product ID maps, inserts order, and pushes fulfillment request directly to Printify.
