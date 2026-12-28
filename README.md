# HomelyHub

## Live demo

[Open live demo ↗](https://homelyhub-madhu.onrender.com)

A MERN property-booking portfolio recreation, not the original EMERTXE internship submission. All property listings are fictional, with original illustrative SVG artwork. No real accommodation, payments, or guest personal data are collected.

## Stack
React + Vite, Node.js + Express, MongoDB + Mongoose. Search and filter six sample properties, sort by price, save favorites locally, estimate stay cost, check availability, make a persistent demo reservation, retrieve a reservation using its private random receipt code. A single-document conditional MongoDB update prevents double-booking of the same property/night. The inventory is deliberately small and the embedded booking model is a demo architecture, not a production hotel service. No user accounts or cancellation flow are implemented.

## Run locally
Use Node 22 and a local MongoDB instance or an Atlas cluster. Copy `.env.example` to `.env` and set `MONGODB_URI` (never commit this secret).
```
npm install
npm test
npm run api
```
In a second terminal, run `npm run dev`, then visit the URL shown by Vite. Without MongoDB you can browse, but reservations are disabled. `npm run build` creates the frontend bundle.

## Deploy on Vercel (not Render)
1. The source is available at https://github.com/Madhukumar-SR/homelyhub on the main branch.
2. Create or connect a MongoDB Atlas cluster and database user with read/write privileges limited to the application database. Configure Atlas network access appropriately for Vercel. Keep the URI secret.
3. Import the GitHub repository at https://vercel.com/new; select Vite. The included `vercel.json` specifies the build command and output directory. The Express function is `api/hub.js`.
4. Set `MONGODB_URI` as a Vercel server-side environment variable, and deploy. Use Vercel Hobby for an eligible personal, noncommercial demo. Review Atlas and Vercel quotas before provisioning.
5. Test browsing, check availability for valid future dates, reserve, look up the receipt, then confirm a second overlapping reservation returns HTTP 409. No actual payment or personal details should be used.

## Testing
`npm test` checks date validity, checkout boundaries, price calculation, guest capacity and overlap logic. A live MongoDB integration test and deployed-browser checks are required before claiming end-to-end verification.