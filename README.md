# ShopNest

A portfolio MERN e-commerce demo using React, Redux Toolkit, Express, MongoDB, JWT role-based authentication, and Cloudinary image upload.

## Live demo

- Storefront: https://shopnest-azure.vercel.app/
- API health: https://shopnest-api-sigma.vercel.app/api/health

The demo uses a dedicated free MongoDB Atlas cluster. Registration, login, product browsing, cart, demo order placement, and order history were tested on Vercel. Admin access requires an authorized admin account; do not publish admin credentials.

## Run locally

Install dependencies with `npm ci --prefix backend` and `npm ci --prefix frontend`. Configure backend/.env privately with MONGO_URI (or MONGODB_URI) and JWT_SECRET. Start the API using `npm run dev --prefix backend` and the client using `npm start --prefix frontend`.

To add sample catalog products, run `npm run seed --prefix backend` or set SEED_DEMO_PRODUCTS=true in an isolated demo database. In deployment, configure the environment variables in Vercel (never commit actual credentials). Cloudinary uploads require CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET. Email verification requires EMAIL_USER (Gmail address) and EMAIL_PASS (Gmail App Password). Configure them directly as sensitive variables in the backend Vercel project, never in GitHub. Registration sends a 6-digit OTP valid for 5 minutes; resend is limited to once per minute and five times per hour, with five verification attempts per code. Login and protected API access require a verified email. Existing accounts created before this feature must verify their email the next time they sign in.

Checkout records demo orders only and collects no payment. Please use fictional shipping details and a valid email for verification; do not reuse a password from another service. Sandbox Razorpay endpoints require test-mode credentials; real payment processing is not enabled.

API health: GET /api/health. The frontend uses same-origin /api requests; local development proxies these to port 8000.
