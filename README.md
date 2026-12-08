# Power2Go website (Next.js)

## Run locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
```

## Deploy to Vercel

Import the repository into Vercel or run `npx vercel` from the project root. Vercel detects Next.js automatically and uses `npm run build`; no `vercel.json` or custom output directory is required.

The app uses Next.js's native build output so Vercel can provide its built-in image optimization and deployment features. Application code is in `app/` (`.tsx` and `.ts`), with styling in `app/globals.css`.

## Admin website content

The admin portal at `/admin` uses Supabase to publish homepage copy, route-page copy, and the product catalogue to the public website. Project and enquiry data in the dashboard is sample data and is not published.

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. Set the same values in the live deployment environment. Never expose or use a service-role key in the browser.
3. Run `supabase/migrations/202612050001_site_content.sql` and then `supabase/migrations/202612050002_product_image_storage.sql` in the Supabase SQL Editor. If the first migration was already applied, only run the new `202612050002_product_image_storage.sql` migration.
4. Create an administrator in Supabase Authentication, then grant that account portal access by running the following SQL with its email:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@example.com'
   on conflict (user_id) do nothing;
   ```

5. Restart the local server, then sign in at `/admin/login`. Changes made in the website content editor and product catalogue are saved to Supabase and served to the public site on subsequent requests. Product categories are HV Racks, LV Racks, Portable Battery, and Residential; the public catalogue gives each category its own responsive section. Older products keep their current category until edited and appear under “Other products.” Each Residential product has a separate `/en/products/{slug}` detail page with its own image, summary, availability, and quantity. Product images are uploaded to the public `product-images` bucket; only website admins can upload or delete them. Images are limited to JPG, PNG, WebP, or AVIF and 5 MB. Product forms provide a live frame preview with fill/contain and horizontal/vertical position controls, defaulting to show the full image, plus an optional two-color gradient; transparent images show the gradient through the image.

Without Supabase configuration, the live website uses its bundled default content and the admin portal remains closed.
