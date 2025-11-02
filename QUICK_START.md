# Quick Start Guide

Get your Campus Lost & Found app running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] Supabase account created
- [ ] Google Gemini API key obtained

## Step 1: Supabase Setup (2 minutes)

1. **Create Project**
   - Go to https://supabase.com
   - Click "New Project"
   - Fill in details and wait for creation

2. **Get Credentials**
   - Go to Settings → API
   - Copy:
     - Project URL
     - Anon Public Key

3. **Create Storage Bucket**
   - Go to Storage
   - Create bucket named `items`
   - Make it public
   - Add policies (see SETUP_GUIDE.md for details)

## Step 2: Gemini API Setup (1 minute)

1. Go to https://aistudio.google.com/app/apikey
2. Create API key
3. In Supabase:
   - Go to Edge Functions
   - Click `image-search`
   - Go to Secrets
   - Add: `GEMINI_API_KEY` = your API key

## Step 3: Configure App (1 minute)

Edit `app.json`:

```json
{
  "expo": {
    "extra": {
      "supabaseUrl": "YOUR_SUPABASE_URL",
      "supabaseAnonKey": "YOUR_SUPABASE_ANON_KEY"
    }
  }
}
```

## Step 4: Install & Run (1 minute)

```bash
npm install
npm run dev
```

Press `w` for web or scan QR code with Expo Go app.

## Test It Out

1. Create an account
2. Post a lost/found item with photo
3. Use image search to find it
4. Check matches tab

## Common Issues

**Database tables not found?**
- The migration should auto-run. Check Supabase Dashboard → Database → Tables

**Image upload fails?**
- Ensure storage bucket `items` exists and is public

**Image search not working?**
- Verify GEMINI_API_KEY is set in Edge Functions secrets

## Need Help?

See full SETUP_GUIDE.md for detailed instructions.
