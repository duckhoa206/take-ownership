# Requirements: the Take Ownership web shop

## Problem

Take Ownership sells used laptops, phones and tablets that have been checked and refurbished. Today the shop sells through chat messages, and each device's condition and battery health live in a spreadsheet. Customers can't see for themselves how worn a device is, how healthy its battery is, or whether it's in stock. The owner has no clear view of the orders and of which devices have sold.

## Proposed outcome

A web shop running on the owner's computer, in two parts: the **store** for customers and **admin** for the owner. Clean, trustworthy and professional, following the brand in [`BRAND.md`](BRAND.md).

### Store

- **Home page**: a grid of products with photo, name, price, condition grade badge and battery percentage shown as a number (a bar alone isn't enough). Search by name, ignoring upper and lower case, filter by category and by grade. Sold-out devices show "Sold out".
- **Product page**: photo, description, price, condition grade with its meaning, a battery bar, stock, a quantity picker and add to cart.
- **Cart**: the number of items in the cart, counting every unit, always shows in the header. Change quantities, remove lines, see the subtotal, shipping and total.
- **Checkout**: the customer enters name, phone number, email and address and places the order, with no online payment. All four are required: an empty field shows an error and no order is created. Afterwards a confirmation page shows the order code and total.

### Admin

- **Products**: a table of products with grade and battery; add and edit products. A new product may have no photo, or use one of the images already in `seed/images/`.
- **Orders**: a table of orders, newest first, with order code, customer, total and status.

### Two kinds of record

- **Product**: name, category (Laptop, Phone, Tablet, Accessory), condition grade, battery percentage, price, stock, description, photo.
- **Order**: order code, customer details, lines (product, quantity, unit price), shipping fee, total, status (New, Shipping, Completed, Cancelled), created date. A new order starts as New.

### Rules

- **Condition grade**: A (Like new), B (Light wear), C (Visible wear), Parts (For parts). Each grade has its own badge color.
- **Battery**: an integer from 0 to 100, required for laptops, phones and tablets; accessories have none.
- **Money** is in Vietnamese dong (VND), shown like `190.000 ₫`. Shipping is free from a `500.000 ₫` subtotal, otherwise `30.000 ₫`. Total = subtotal + shipping.
- **Stock**: sold-out devices, or more than the stock, can't be bought. Placing an order lowers the stock.

### Sample data

On first run the shop has the 10 devices in `seed/seed-products.json`, with photos in `seed/images/`. Keep their id, name, category, grade, battery, price and stock as they are; product names and descriptions stay in Vietnamese, while interface labels, including category, grade and status names, may be in English or Vietnamese. The photo credits in `seed/images/CREDITS.md` go with the photos. There are no orders yet.

### Extras, if there's time

Each one done correctly earns bonus points:

- Sort products by price or by battery.
- The cart survives a browser refresh.
- Checkout shows an error and refuses the order when the phone number or email is invalid. A valid phone number is exactly 10 digits starting with `0` (for example `0901234567`). A valid email looks like `name@domain.com`.
- Delete a product in admin, asking for confirmation first.
- Change an order's status in admin. An order moved to Cancelled puts its items back in stock.
- Order lookup: a customer enters a phone number and sees their orders and their status.
- Admin overview: revenue (the total of every order not cancelled, shipping included), number of orders, devices running low (stock ≤ 3, sold-out devices included).
- One more feature of your own choosing, described in `SUBMISSION.md`.

## Affected users and systems

- Customers and one shop owner, on the same computer.
- No other systems.

## Constraints

- The stack in [`TECH_STACK.md`](TECH_STACK.md).
- Runs locally with `npm run dev`, with no internet connection needed. The one exception: fonts may load from Google Fonts.
- Data is stored server-side and is still there after a refresh and a restart.
- `npm run seed` resets to the sample data, `npm test` runs every test.
- Not needed: sign-in, online payment, discount codes, serial numbers per device, image upload, email, dark mode, a phone layout, deployment.

## Success criteria

1. `npm install` then `npm run dev` starts the app, and the home page shows all 10 sample devices with the right photo, price, grade and battery.
2. Search by name, filter by category and filter by grade give the right results.
3. A customer can buy end to end: add to cart, change the quantity, place the order, see the order code. Stock goes down and the order shows in admin.
4. Shipping and total follow the rules. Sold-out devices and quantities above stock can't be bought.
5. The owner can add and edit products, including grade and battery, and the store shows the change at once.
6. Every change survives a restart. `npm run seed` brings back the sample data.
7. `npm test` passes, with tests for shipping and for stock. The app causes no errors in the browser console.
8. The interface follows the brand in `docs/BRAND.md`.
