# Jain Scientific Industries

A 3D product catalogue and quotation workflow for schools, universities and industrial labs. Built by [Upmanyu Sharma](https://github.com/upmanyu2004).

**[Download the offline demo](https://github.com/upmanyu2004/upmanyu2004/raw/refs/heads/main/freelance-projects/jain-scientific-industries/catalogue-demo.zip)** · Unzip the file and open `catalogue.html` in a modern browser. No installation or account is needed.

![The scientific catalogue homepage with an interactive hardcover book](screenshots/home.jpg)

## The project

Purchasing a new lab setup can mean checking separate supplier catalogues for a microscope, glassware and pipettes. I built a single catalogue where the buyer can explore the products visually, look up a particular code and collect quantities for one quotation.

The private project indexed 251,668 listings across 14 distinct supplier catalogues. Pack sizes and model variants count separately. I used Python to extract catalogue rows and retain their source page references. A browser worker searches the catalogue, while the institutional accounts, quotes and inventory use Cloudflare D1.

## Try a purchase

1. Select **Open catalogue** and turn a page with the arrow keys, scroll wheel or a swipe. Choose **Contents** to jump to a department.
2. Open an item from the book or search for `DEMO-002`. Save it to the wishlist, compare items or change the quantity.
3. Select **Request a quote** and submit the sample request. Enter a test total as the seller.
4. Approve the quote as the buyer, then move the order through processing, dispatch and delivery. Open **My account** to revisit requests or reset the demo.

![Two-page reader with sample items, contents and page controls](screenshots/reader.jpg)

## Public demo

The book and store share 24 illustrative records across six departments. The cover, studio backdrop and department illustrations use AI-generated artwork. The project includes no supplier documents, commercial prices, credentials or customer records.

This version simulates both roles locally. Use fictional information only. Browser storage keeps the cart, wishlist, comparisons and sample requests where available. The demo never sends an enquiry, processes a payment or creates a real order.

## Run from source

Use Node.js 22.13 or later and npm. From the root of the profile repository, run the following commands.

```sh
cd freelance-projects/jain-scientific-industries
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create the web app and a self-contained `dist/catalogue.html` with the artwork, fonts and third-party notices embedded. Run `npm run preview` to serve the web build. To update the download after a change, zip just `dist/catalogue.html` at the archive root as `catalogue-demo.zip`.

| File | Purpose |
| --- | --- |
| [main.jsx](main.jsx) | React reader, store, wishlist, comparison and quote screens |
| [store.css](store.css) | Hardcover construction, page-turn animations and responsive layouts |
| [catalogue.js](catalogue.js) | Sample data, search, filters and order transitions |
| [catalogue.test.js](catalogue.test.js) | Tests for page coverage, lookups and valid quote transitions |
| [offline.js](offline.js) | Packs the Vite build into the portable HTML file |
