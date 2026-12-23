# KHADELLE

A responsive React + TypeScript storefront for considered fashion, with product discovery, a persistent shopping bag, and direct WhatsApp ordering. No online payment or customer account is required.

## Run locally

```sh
npm install
npm run dev
```

The storefront runs with a sample collection when Supabase is not configured. The bag, wishlist, and newsletter signups are saved in the current browser. The studio dashboard stays unavailable in this mode rather than exposing insecure admin controls.

## Connect Supabase

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the project's API settings.
3. Create the owner's account using Supabase Auth, then run the commented profile insert at the bottom of the schema with the owner's email. The database row grants admin role; RLS policies enforce product and image writes.
4. Restart the dev server. Public products and newsletter signups now use Supabase; the studio sign-in is at the bottom of the page. Uploads are restricted to the admin role and image files are limited to 5 MB.

Do not expose a Supabase `service_role` key in this frontend. Only use the public anon key; authorization is enforced by database and storage policies.

## WhatsApp ordering

The storefront opens `https://wa.me/2348107313510` with an encoded message containing product, price, selected size, colour, quantity, and the complete cart total. Update `WA_NUMBER` in `src/App.tsx` if the store contact changes.

## Build

```sh
npm run build
```
