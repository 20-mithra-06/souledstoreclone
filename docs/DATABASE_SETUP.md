# Database setup (Supabase)

1. Create a project at supabase.com.
2. Open **SQL Editor** and run, in this order:
   1. `supabase/schema.sql`
   2. `supabase/policies.sql`
   3. `supabase/seed.sql`
3. Make yourself an admin: sign up in the app, then run
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');`
4. Storage: `policies.sql` creates a public bucket named `product-images`. Upload photos there if you prefer hosting them on Supabase instead of `frontend/public/assets/`.
5. Authentication: in **Authentication → Providers**, keep Email enabled. For local work, turn off "Confirm email" so new accounts can sign in straight away.

Keys: copy the Project URL and the anon key into `frontend/.env`. Copy the service-role key into `backend/.env`. Never put the service-role key in the frontend.
