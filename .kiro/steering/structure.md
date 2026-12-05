---
inclusion: always
---
# Structure

```
package.json          root npm scripts: dev, seed, test; frontend/ is a workspace
pyproject.toml        Python project for backend/, managed by uv
uv.lock
backend/
  app/                FastAPI app: main.py, db.py, models, routes, rules (shipping, stock)
  seed.py             loads seed/seed-products.json into a fresh database
  tests/              pytest
frontend/
  src/
    pages/            Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders
    components/       shared UI: header with cart count, grade badge, battery bar, money
    api.ts            calls to the backend's JSON API
  tests/              Vitest
e2e/                  Playwright test for placing an order
docs/                 requirements, tech stack, brand (read only)
seed/                 sample data and device photos (read only)
SUBMISSION.md         written at the end
```

- Keep files short and named for what they do.
- Don't edit `docs/` or `seed/`.
