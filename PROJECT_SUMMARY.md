# Campus Lost & Found - Project Summary

## Overview

A cross-platform mobile application that helps campus communities track lost and found items using AI-powered image search capabilities.

## Key Features

### 1. User Authentication
- Email/password registration and login
- Secure session management with Supabase Auth
- User profiles with contact information

### 2. Item Management
- Post lost items with photos and descriptions
- Post found items with location details
- Categorize items (Electronics, Clothing, Books, etc.)
- Track item status (Active, Claimed, Returned)
- Delete own items

### 3. AI-Powered Image Search
- Upload or take photos to search for items
- Google Gemini Vision API compares images
- Similarity scoring (0-100%)
- Visual explanation of matches
- Searches up to 10 most recent items

### 4. Smart Matching
- Automatic matching between lost and found items
- Match threshold: 50% minimum, 70% for auto-save
- View all potential matches
- Contact item owners directly

### 5. Cross-Platform Support
- iOS native app
- Android native app
- Web browser support
- Responsive design for all screen sizes

## Technology Stack

### Frontend
- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **UI**: Custom StyleSheet components
- **Icons**: Lucide React Native
- **Image Handling**: Expo Image Picker
- **State Management**: React Context API

### Backend
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **API**: Supabase Edge Functions (Deno)
- **Security**: Row Level Security (RLS) policies

### AI/ML
- **Vision API**: Google Gemini 2.0 Flash
- **Image Analysis**: Multi-modal image comparison
- **Matching Algorithm**: Similarity scoring with explanations

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Mobile App (Expo)                    │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │    Auth    │  │   Items    │  │  Image Search    │  │
│  │  Screens   │  │  Screens   │  │    Screen        │  │
│  └────────────┘  └────────────┘  └──────────────────┘  │
│         │                │                   │           │
│         └────────────────┴───────────────────┘           │
│                          │                               │
│                   ┌──────▼──────┐                        │
│                   │   Supabase  │                        │
│                   │   Client    │                        │
│                   └──────┬──────┘                        │
└──────────────────────────┼────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────▼────┐      ┌──────▼─────┐    ┌──────▼──────┐
   │   Auth  │      │  Database  │    │   Storage   │
   │ Service │      │ PostgreSQL │    │   Bucket    │
   └─────────┘      └────────────┘    └─────────────┘
                           │
                    ┌──────▼──────┐
                    │    Edge     │
                    │  Functions  │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │   Gemini    │
                    │  Vision API │
                    └─────────────┘
```

## Database Schema

### Tables

**profiles**
- User account information
- Links to auth.users
- Contact details (phone, campus ID)

**items**
- Lost and found item listings
- Image URLs
- Location and date information
- Status tracking

**matches**
- AI-generated item matches
- Similarity scores
- Match status tracking

### Security

All tables use Row Level Security (RLS):
- Users can view all active items
- Users can only modify their own data
- Matches visible only to item owners
- Profiles viewable by all authenticated users

## File Structure

```
project/
├── app/
│   ├── (tabs)/          # Main tab navigation
│   │   ├── index.tsx    # Home/Browse items
│   │   ├── search.tsx   # Image search
│   │   ├── post.tsx     # Post new item
│   │   ├── matches.tsx  # View matches
│   │   └── profile.tsx  # User profile
│   ├── auth/            # Auth screens
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── item/            # Item details
│   │   └── [id].tsx
│   ├── _layout.tsx      # Root layout
│   └── index.tsx        # Entry point
├── contexts/
│   └── AuthContext.tsx  # Auth state management
├── lib/
│   └── supabase.ts      # Supabase client
├── types/
│   └── database.ts      # TypeScript types
├── supabase/
│   └── functions/
│       └── image-search/ # Edge function
└── hooks/
    └── useFrameworkReady.ts
```

## API Endpoints

### Edge Functions

**POST /functions/v1/image-search**
- Search for items by image
- Requires authentication
- Body: `{ imageBase64: string, userId: string }`
- Returns: Array of matching items with scores

### Supabase REST API

Automatic REST endpoints for:
- `/rest/v1/profiles` - User profiles
- `/rest/v1/items` - Lost/found items
- `/rest/v1/matches` - Item matches

## Security Features

1. **Authentication**
   - Secure JWT tokens
   - Auto-refresh sessions
   - Password hashing

2. **Authorization**
   - RLS policies on all tables
   - User-scoped data access
   - Service role for admin operations

3. **Data Protection**
   - HTTPS only
   - Environment variable security
   - No sensitive data in client

4. **API Security**
   - CORS headers configured
   - Rate limiting (Gemini API)
   - Input validation

## Performance

- **Image Search**: ~3-5 seconds per item comparison
- **Database Queries**: <100ms average
- **Image Upload**: Depends on connection speed
- **Page Load**: <2 seconds initial load

## Scalability

### Current Limits (Free Tier)
- Supabase: 500MB database, 1GB storage
- Gemini: 15 requests/minute
- Max 10 items compared per search

### Optimization Options
- Implement image caching
- Batch image comparisons
- Add search result pagination
- Optimize database indexes
- Implement CDN for images

## Development Workflow

1. **Local Development**
   ```bash
   npm run dev
   ```

2. **Type Checking**
   ```bash
   npm run typecheck
   ```

3. **Testing**
   - Manual testing in Expo Go
   - Web browser testing
   - Device testing

4. **Deployment**
   - Web: `npm run build:web`
   - Mobile: Use EAS Build

## Future Enhancements

### Planned Features
- [ ] Push notifications for matches
- [ ] In-app messaging between users
- [ ] Map view for item locations
- [ ] Advanced search filters
- [ ] Item categories with icons
- [ ] User ratings and reviews
- [ ] Admin dashboard
- [ ] Bulk image upload
- [ ] QR code generation for items

### Technical Improvements
- [ ] Offline support
- [ ] Image compression
- [ ] Caching strategy
- [ ] Performance monitoring
- [ ] Error tracking
- [ ] Analytics integration
- [ ] Automated testing
- [ ] CI/CD pipeline

## Support & Maintenance

### Monitoring
- Check Supabase logs for errors
- Monitor Edge Function performance
- Track Gemini API usage
- Review user feedback

### Common Maintenance Tasks
- Update dependencies monthly
- Review and update RLS policies
- Optimize database queries
- Clean up old/inactive items
- Monitor storage usage

## Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available for educational purposes.

## Contact

For questions or support, please refer to:
- SETUP_GUIDE.md - Full setup instructions
- QUICK_START.md - Quick start guide
- Project repository issues

---

**Built with**: React Native, Expo, Supabase, and Google Gemini
**Version**: 1.0.0
**Last Updated**: 2025-11-01
