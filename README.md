# Bharat Gadgets — Discover Indian Brands. Compare Gadgets. Shop Smart.

Bharat Gadgets is a full-stack Indian electronics e-commerce storefront and AI shopping platform built for Indian customers. It highlights **Indian-origin electronics brands** separately from **International brands available in India**, uses Indian Rupees (`₹`) and Indian English throughout, and features **Chartbot Shopping Assistant** powered by Google Gemini.

## Key Features

- **10 Gadget Categories**: Smartphones, Laptops, Smartwatches, Earphones, Headphones, Tablets, Bluetooth Speakers, Power Banks, Chargers, and Electronics Accessories.
- **Brand Origin Transparency**: Clearly separates Indian-origin brands (Primebook, Micromax, iBall, RDP, boAt, Noise, Fire-Boltt, Fastrack, Boult, Mivi, Zebronics, Portronics, Ambrane, Syska, URBN) from International brands sold in India (Samsung, Apple, Xiaomi, OPPO, vivo, OnePlus, HP, Dell, Lenovo, ASUS, Acer).
- **Search & Multi-Criteria Filtering**: Live autocomplete search suggestions plus filters for Brand, Origin, Category, Min/Max Price (`₹`), Availability, and Minimum Rating.
- **Admin Catalogue Editor**: Add, edit, delete, export JSON, or reset gadget listings locally (synced with Chartbot Shopping Assistant).
- **Wishlist, Cart, Local Login & Dark/Light Mode**: All persisted in browser Local Storage.
- **Chartbot Shopping Assistant**: Natural-language product discovery, budget recommendations, side-by-side comparisons, English/Kannada support, voice input, and TTS.

## Environment Setup & Running

Configure `GEMINI_API_KEY` in `.env` or **Settings > Secrets**, then run:

```bash
npm install
npm run dev
```
