# Customer Kiosk (Grazia / Geek Restaurant)

Customer-facing ordering app built with React and Vite. Customers browse the menu, build a cart, place an order and receive an order number.

## Features

- Menu loaded from the API (not hard-coded), with category filters
- Add to cart, change quantity, remove item
- Empty cart cannot be submitted, and the button is disabled while an order is being sent (no double orders)
- Order is sent through Kong and the returned order number is shown in a confirmation card
- Clear error messages if the menu or the order request fails

## Prerequisites

Node.js 20 or newer, plus the backend and Kong running (see the kong-gateway repository). ERPNext supplies the menu images.

## Install and start

```bash
npm install
npm run dev
```
Open http://localhost:5173

## Stop

Press Ctrl + C in the terminal running `npm run dev`.

## Configuration

The addresses are constants at the top of `src/App.jsx`:

- `API_URL`: menu endpoint, `http://localhost:8000/api/v1/menu`
- `ORDERS_URL`: order endpoint, `http://localhost:8000/api/v1/orders`
- `ERP_URL`: ERPNext address used only for menu images, `http://localhost:8080`

To run the kiosk on another laptop, replace `localhost` in `API_URL` and `ORDERS_URL` with the Kong host's Wi-Fi IP address.

## API used

- `GET /api/v1/menu`
- `POST /api/v1/orders` with `{"items":[{"id":"Cheese","quantity":1}]}`. The server uses ERPNext prices and ignores prices sent by the client.

## Troubleshooting

- "Our kitchen needs a moment": Docker, ERPNext or Kong is not running. Check `curl http://localhost:8000/api/v1/menu`.
- Order card does not appear: check the browser console and the network tab for the `orders` request status.
- Images missing: ERPNext on port 8080 is not reachable from this browser.

## Security notes

The kiosk needs no staff key and has no secrets. It can only read the menu and create orders. Do not add API keys to this project.
