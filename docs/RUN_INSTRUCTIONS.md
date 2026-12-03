# Run instructions (Windows PowerShell)

Requires Node.js 18.17 or newer.

## 1. Backend
```powershell
cd SoulStore-AI\backend
copy .env.example .env      # then edit .env with your keys
npm install
npm run dev                 # http://localhost:5000  (health: /api/health)
```

## 2. Frontend (new PowerShell window)
```powershell
cd SoulStore-AI\frontend
copy .env.example .env      # then edit .env with your Supabase URL and anon key
npm install
npm run dev                 # http://localhost:5173
```

## 3. Production build check
```powershell
cd SoulStore-AI\frontend
npm run build
```

## Troubleshooting
- **"Cannot reach the SoulStore server"**: the backend isn't running, or it's on a different port.
- **"AI is not configured"**: set `GEMINI_API_KEY` in `backend/.env`, then restart the backend.
- **"Virtual try-on is not configured"**: expected until you choose a try-on provider and set `TRYON_API_URL` and `TRYON_API_KEY`.
- **Images show a labelled grey-gradient box**: the file named in the box is missing. See `docs/ASSET_MANIFEST.md`.
- **Admin page sends you home**: your profile role isn't `admin` yet. See `docs/DATABASE_SETUP.md`, step 3.
