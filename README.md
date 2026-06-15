# NicheThreads 🧵✨

**Automated Hyper-Niche Print-on-Demand Apparel System**

Generate, mockup, and publish micro-professional niche designs to Etsy/Shopify with zero manual design work. AI-powered from prompt to fulfillment.

## Architecture

```
nichethreads/
├── backend/          # Node.js Express API server
│   ├── src/
│   │   ├── server.js          # Entry point (port 3001)
│   │   ├── db/index.js        # SQLite schema + helpers
│   │   ├── routes/            # Express route handlers
│   │   │   ├── designs.js     # AI generation + background removal
│   │   │   ├── products.js    # Product creation + marketplace push
│   │   │   ├── orders.js      # Order CRUD
│   │   │   ├── settings.js    # API key management
│   │   │   ├── printify.js    # Printify catalog endpoint
│   │   │   ├── publish.js     # Dedicated publish endpoints
│   │   │   └── webhooks.js    # Order fulfillment automation
│   │   └── services/          # Integration services
│   │       ├── promptBuilder.js  # 8-vibe prompt matrix
│   │       ├── leonardo.js       # AI image generation
│   │       ├── removeBg.js       # Background removal
│   │       ├── supabase.js       # Cloud storage
│   │       ├── printify.js       # Printify API
│   │       ├── etsy.js           # Etsy Open API v3
│   │       └── shopify.js        # Shopify REST API
│   ├── .env.example
│   └── package.json
├── frontend/         # Next.js 14 admin dashboard
│   └── src/app/(dashboard)/
│       ├── page.tsx           # Design Studio
│       ├── publish/page.tsx   # Publish Panel
│       ├── orders/page.tsx    # Order Dashboard
│       └── settings/page.tsx  # Settings
└── package.json      # Root orchestrator
```

## Quick Start

```bash
# 1. Install all dependencies
cd backend && npm install && cd ../frontend && npm install && cd ..

# 2. Configure API keys
cp backend/.env.example backend/.env
# Edit backend/.env with your API keys

# 3. Start the backend
cd backend && npm start

# 4. In another terminal, start the frontend
cd frontend && npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/designs/generate-design | Generate AI design from niche + vibe |
| POST | /api/designs/remove-bg | Remove background from generated image |
| POST | /api/products | Create product on Printify + publish to stores |
| GET | /api/orders | List all orders with profit metrics |
| POST | /api/webhook/order-fulfilled | Webhook for automated fulfillment |
| GET | /api/printify/products | Get Printify product catalog + pricing |
| POST | /api/publish/etsy | Publish design to Etsy |
| POST | /api/publish/shopify | Publish design to Shopify |

## Core Features

### AI Prompt Matrix
8 design vibes with optimized prompt engineering:
- Watercolor, Retro, Minimalist, Cyberpunk, Distressed Text, Kawaii, Chalkboard, Corporate Humor

### Print-on-Demand Integration
Maps transparent designs to product templates:
- Bella+Canvas 3001 (Unisex Tee)
- Gildan 18000 (Sweatshirt)
- Gildan 5000 (Cotton Tee)
- Gildan 18500 (Hoodie)

### Marketplace Publishing
One-click push to Etsy & Shopify with auto-generated:
- SEO-optimized titles & descriptions
- Relevant tags (capped at Etsy's 13-tag limit)
- Mockup images from Printify

### Automated Fulfillment
Webhook captures purchases → saves order → pushes to Printify → updates status
