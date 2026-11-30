# zéleń

**Live site: [zelen-flower.vercel.app](https://zelen-flower.vercel.app)**

Storefront for a flower and gift shop in Minsk. A shopper browses in Russian or English, builds a cart, and sends an order request. The request does not charge a card. The shop confirms the order first, and payment opens only after that.

## Screenshots

![Home page with the shop name, a flower illustration, and bouquets from the catalog](docs/screenshots/home.jpg)![Catalog with filters for bouquet type and price](docs/screenshots/catalog.jpg)

![Product page with a photo, price, composition, and an add-to-cart button](docs/screenshots/product.jpg)![Checkout with contact fields, delivery choice, and the order summary](docs/screenshots/checkout.jpg)

## What a shopper can do

- Filter the catalog by type and price, open a product page, or preview it without leaving the grid.
- Keep a cart in the header and on its own page, save favorites, and keep the checkout draft if they leave the page.
- Send a request with contact details, courier delivery, Yandex Delivery, or pickup, plus a date, a time window, a gift recipient, and a card message. Prices are taken on the server, not from the browser.
- After the request, the shop gets a Telegram message. The shopper sees the order number and the payment methods that open once the shop confirms.
- Read delivery, contacts, and about pages. Opening hours follow Minsk time.
- Switch language. Russian has no URL prefix. English lives under `/en`.

## Stack

|                         |                                                 |
| ----------------------- | ----------------------------------------------- |
| Language                | TypeScript, strict                              |
| UI                      | React 19, Next.js 16 (App Router)               |
| Styles                  | Tailwind CSS 4                                  |
| Server data             | TanStack Query                                  |
| Cart and checkout draft | Zustand, `localStorage`                         |
| Forms                   | React Hook Form and Zod                         |
| Copy                    | next-intl                                       |
| Motion                  | Motion, CSS animations, `@formkit/auto-animate` |
| Orders in production    | Vercel Blob                                     |
| Shop notification       | Telegram Bot API                                |
| Checks                  | ESLint, Prettier, Husky                         |

## How it is built

Pages are server components. They read the catalog and orders and pass that data into the UI. Client code does not import `server/` and does not call `fetch` itself. Requests go through `apps/web/src/api`, and Zod checks the responses.

The API is Next.js route handlers under `/api/v1`. A later separate service can replace the origin without rewriting the pages.

## Deployment

The production site is [https://zelen-flower.vercel.app](https://zelen-flower.vercel.app), hosted on Vercel.

To deploy the same app:

1. Import the repository and set the root directory to `apps/web`.
2. Variables are listed in [`apps/web/.env.example`](apps/web/.env.example).
   - `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL` are the public site origin. The browser calls the API there, and the server checks that an order came from that origin. On the default `*.vercel.app` host they can be left empty: the deployment host is used. Set them when the site uses its own domain.
   - A private Vercel Blob store. Connecting it adds `BLOB_READ_WRITE_TOKEN`. Orders are stored there, because a serverless host has no durable disk.
   - `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are the shop bot and chat. They stay on the server. Without them the order is still saved, and the chat message is skipped.
3. The build command is `npm run build`.

## Run locally

Node.js 20 or newer.

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
npm run dev
```

The dev server is [http://localhost:3000](http://localhost:3000).

Without a Blob token, orders are written to `apps/web/data/orders.json`. That file is not in git, because it holds names and phone numbers. Without the Telegram token, the order is still created and the shop message is skipped.
