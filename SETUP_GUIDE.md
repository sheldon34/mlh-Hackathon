# Campus Lost & Found - Setup Guide

A cross-platform mobile application for campus lost and found items with AI-powered image search using Google Gemini.

## Features

- **User Authentication**: Secure email/password authentication with Supabase
- **Post Items**: Report lost or found items with photos, descriptions, and locations
- **AI Image Search**: Search for items using photos with Google Gemini's vision capabilities
- **Smart Matching**: Automatic matching between lost and found items
- **Real-time Updates**: Live updates using Supabase subscriptions
- **Cross-Platform**: Works on iOS, Android, and Web

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- A Supabase account
- A Google Cloud account with Gemini API access

## 1. Supabase Setup

### Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in your project details:
   - Project Name: `campus-lost-found`
   - Database Password: (create a strong password)
   - Region: (choose closest to your users)
4. Wait for the project to be created (takes 1-2 minutes)

### Step 2: Get Your Supabase Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Anon Public Key** (starts with `eyJhbGc...`)

### Step 3: Configure Database

The database schema is already created. You should see the following tables in your Supabase dashboard under **Database** → **Tables**:
- `profiles` - User profiles
- `items` - Lost and found items
- `matches` - AI-generated matches between items

### Step 4: Create Storage Bucket

1. In Supabase dashboard, go to **Storage**
2. Click "Create a new bucket"
3. Name it `items`
4. Set it to **Public bucket** (check the box)
5. Click "Create bucket"

### Step 5: Set Storage Policies

1. Click on the `items` bucket
2. Go to **Policies** tab
3. Create a new policy:
   - Policy Name: "Users can upload their own files"
   - Allowed operations: INSERT
   - Target roles: authenticated
   - USING expression: `(bucket_id = 'items' AND auth.uid()::text = (storage.foldername(name))[1])`
4. Create another policy:
   - Policy Name: "Anyone can view files"
   - Allowed operations: SELECT
   - Target roles: public, authenticated
   - USING expression: `true`

### Step 6: Disable Email Confirmation (Optional)

For development:
1. Go to **Authentication** → **Providers** → **Email**
2. Toggle OFF "Confirm email"
3. Click "Save"

## 2. Google Gemini API Setup

### Step 1: Get Gemini API Key

1. Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Select "Create API key in new project" or choose an existing project
5. Copy your API key (starts with `AIza...`)

**Important**: Keep this key secure and never commit it to version control!

### Step 2: Configure Gemini API in Supabase

The Gemini API key needs to be configured as an environment variable in your Supabase Edge Function:

1. In your Supabase dashboard, go to **Edge Functions**
2. You should see the `image-search` function
3. Click on it and go to **Secrets**
4. Add a new secret:
   - Name: `GEMINI_API_KEY`
   - Value: Your Gemini API key (the one starting with `AIza...`)
5. Click "Save"

## 3. Application Configuration

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Environment Variables

Update `app.json` with your Supabase credentials:

```json
{
  "expo": {
    ...
    "extra": {
      "supabaseUrl": "https://xxxxx.supabase.co",
      "supabaseAnonKey": "eyJhbGc..."
    }
  }
}
```

Replace:
- `https://xxxxx.supabase.co` with your **Project URL**
- `eyJhbGc...` with your **Anon Public Key**

## 4. Running the Application

### Development Mode

```bash
npm run dev
```

This will start the Expo development server. You can then:
- Press `w` to open in web browser
- Press `i` to open iOS simulator (Mac only)
- Press `a` to open Android emulator
- Scan QR code with Expo Go app on your phone

### Web Build

```bash
npm run build:web
```

## 5. Testing the Application

### Test User Authentication

1. Open the app
2. Click "Sign Up"
3. Create a test account with:
   - Full Name: Test User
   - Email: test@example.com
   - Password: test123
4. You should be redirected to the home screen

### Test Posting Items

1. Go to the "Post" tab
2. Select "Lost Item" or "Found Item"
3. Fill in the details:
   - Title: "Blue iPhone 13"
   - Description: "Found in library"
   - Category: Electronics
   - Location: "Library 2nd Floor"
   - Date: Today's date
4. Take a photo or choose from library
5. Click "Post Item"

### Test Image Search

1. Go to the "Search" tab
2. Take a photo or choose an image from your library
3. Click "Search"
4. The app will use Google Gemini to find similar items
5. Results will show matching items with similarity scores

### Test Matches

1. Post several items (both lost and found)
2. Use the image search feature
3. Go to the "Matches" tab to see AI-generated matches
4. Click on any match to view details

## 6. Environment Variables Reference

### app.json Configuration

```json
{
  "expo": {
    "extra": {
      "supabaseUrl": "YOUR_SUPABASE_PROJECT_URL",
      "supabaseAnonKey": "YOUR_SUPABASE_ANON_KEY"
    }
  }
}
```

### Supabase Edge Function Secrets

These are configured in the Supabase dashboard:
- `GEMINI_API_KEY` - Your Google Gemini API key
- `SUPABASE_URL` - Auto-configured by Supabase
- `SUPABASE_SERVICE_ROLE_KEY` - Auto-configured by Supabase

## 7. Architecture Overview

### Frontend (React Native + Expo)
- **Authentication**: Supabase Auth with email/password
- **Database**: Supabase PostgreSQL with Row Level Security
- **Storage**: Supabase Storage for images
- **Navigation**: Expo Router with tabs
- **UI**: Custom components with StyleSheet

### Backend (Supabase)
- **Database**: PostgreSQL with RLS policies
- **Edge Functions**: Serverless functions for image matching
- **Storage**: Object storage for item images
- **Real-time**: Supabase subscriptions for live updates

### AI Integration
- **Image Comparison**: Google Gemini 2.0 Flash
- **Matching Algorithm**: Compares uploaded images with database items
- **Similarity Scoring**: 0.0 to 1.0 scale
- **Match Threshold**: 0.5 minimum, 0.7 for auto-matching

## 8. Database Schema

### profiles
- `id` - User ID (references auth.users)
- `email` - User email
- `full_name` - User's full name
- `campus_id` - Student/staff ID (optional)
- `phone` - Contact number (optional)

### items
- `id` - Item ID
- `user_id` - Owner ID (references profiles)
- `type` - 'lost' or 'found'
- `title` - Item title
- `description` - Detailed description
- `category` - Item category
- `location` - Where item was lost/found
- `date` - When item was lost/found
- `image_url` - Photo URL
- `status` - 'active', 'claimed', or 'returned'

### matches
- `id` - Match ID
- `lost_item_id` - Lost item reference
- `found_item_id` - Found item reference
- `similarity_score` - AI similarity score (0-1)
- `status` - 'pending', 'contacted', or 'resolved'

## 9. Security

### Row Level Security (RLS)

All tables have RLS enabled with the following policies:

**Profiles**:
- Anyone can view profiles
- Users can insert their own profile
- Users can update their own profile only

**Items**:
- Anyone can view active items
- Users can create items
- Users can update/delete their own items only

**Matches**:
- Users can view matches involving their items
- Users can create matches
- Users can update matches for their items

### Authentication

- Email/password authentication
- Session management with automatic refresh
- Secure token storage
- Protected routes

## 10. API Limits & Costs

### Supabase Free Tier
- 500 MB database space
- 1 GB file storage
- 2 GB bandwidth
- 50,000 monthly active users

### Google Gemini API
- Free tier: 15 requests per minute
- Paid tier available for higher volumes
- Image analysis may use more quota

## 11. Troubleshooting

### Common Issues

**1. "Failed to fetch" errors**
- Check if Supabase URL and Anon Key are correct in app.json
- Verify Supabase project is active
- Check internet connection

**2. Image upload fails**
- Verify storage bucket named "items" exists
- Check storage policies are set correctly
- Ensure bucket is set to public

**3. Image search not working**
- Verify GEMINI_API_KEY is set in Edge Function secrets
- Check Gemini API quota limits
- Ensure Edge Function is deployed

**4. Authentication errors**
- Check email confirmation is disabled (for dev)
- Verify Supabase Auth is enabled
- Check user email/password format

**5. RLS errors**
- Verify RLS policies are created
- Check user is authenticated
- Ensure policies match user ID correctly

### Getting Help

- Check Supabase logs: Dashboard → Logs
- Check Edge Function logs: Dashboard → Edge Functions → Logs
- Review browser console for errors
- Check Expo developer tools

## 12. Development Tips

### Hot Reload
- Code changes auto-reload in development
- Press `r` in terminal to reload manually
- Clear Metro cache: `npx expo start -c`

### Debugging
- Use `console.log()` for debugging
- Check Expo DevTools in browser
- Use React DevTools extension

### Testing on Device
- Install Expo Go app
- Scan QR code from terminal
- Ensure device is on same network

## 13. Deployment

### Web Deployment
```bash
npm run build:web
```
Deploy the `dist` folder to:
- Vercel
- Netlify
- AWS S3 + CloudFront

### Mobile Deployment
Build native apps with:
```bash
eas build --platform ios
eas build --platform android
```

## 14. Next Steps

- Add push notifications for new matches
- Implement chat feature for users
- Add map view for item locations
- Create admin dashboard
- Add item categories with icons
- Implement advanced search filters
- Add user ratings and reviews

## Support

For issues or questions:
- Check the documentation
- Review Supabase docs: https://supabase.com/docs
- Review Expo docs: https://docs.expo.dev
- Check Gemini API docs: https://ai.google.dev/docs

---

Built with ❤️ using React Native, Expo, Supabase, and Google Gemini
