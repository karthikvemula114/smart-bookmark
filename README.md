# Smart Bookmarks

A real-time bookmark manager built with Next.js and Supabase.

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js 18+
- Supabase account
- Google Cloud account (for OAuth)

### 1. Clone and Install

```bash
git clone https://github.com/YOUR-USERNAME/smart-bookmarks.git
cd smart-bookmarks
npm install
```

### 2. Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these from Supabase Dashboard → Project Settings → API

### 3. Database Setup

Run in Supabase SQL Editor:

```sql
-- Create table
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own bookmarks"
ON bookmarks FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bookmarks"
ON bookmarks FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bookmarks"
ON bookmarks FOR DELETE
USING (auth.uid() = user_id);

-- Enable realtime (optional)
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks;
```

### 4. Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Add redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
4. Copy Client ID and Secret to Supabase Dashboard → Authentication → Providers → Google

### 5. Supabase Auth URLs

In Supabase Dashboard → Authentication → URL Configuration:

```
Site URL: http://localhost:3000
Redirect URLs: http://localhost:3000/auth/callback
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## ✨ Features

- **Google OAuth Authentication** - Secure login with Google accounts
- **Add Bookmarks** - Save URLs with custom titles
- **View Bookmarks** - See all your saved bookmarks in one place
- **Delete Bookmarks** - Remove bookmarks you no longer need
- **Real-time Sync** - Changes appear across tabs automatically (with polling fallback)
- **Private Data** - Each user's bookmarks are completely isolated via Row Level Security

---

## 📋 Implementation Phases

### Phase 1: Authentication & Setup
- Next.js 14 project initialization
- Supabase client configuration
- Google OAuth integration
- Authentication middleware
- Protected routes

### Phase 2: Database & Security
- PostgreSQL bookmarks table creation
- Row Level Security (RLS) policies
- User data isolation
- Database schema design

### Phase 3: CRUD Operations
- BookmarkForm component - add new bookmarks
- BookmarkList component - display all bookmarks
- BookmarkItem component - individual bookmark display
- Delete functionality with confirmation
- Form validation and error handling

### Phase 4: Real-time Synchronization
- Supabase Realtime subscription setup
- WebSocket connection management
- INSERT/DELETE event handlers
- Polling fallback mechanism (3-second intervals)
- Multi-tab synchronization

### Phase 5: UI/UX Polish
- Tailwind CSS styling
- Loading states
- Empty states
- Error handling
- Success notifications
- Responsive design

### Phase 6: Deployment
- Vercel deployment configuration
- Environment variables setup
- Production OAuth configuration
- Live URL testing

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router), React, TypeScript
- **Backend:** Supabase (PostgreSQL + Auth + Realtime)
- **Styling:** Tailwind CSS
- **Deployment:** Vercel
- **Authentication:** Google OAuth via Supabase Auth

---

## 📂 Project Structure

```
smart-bookmarks/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── dashboard/page.tsx       # Main dashboard
│   └── auth/callback/route.js   # OAuth callback
├── components/
│   ├── BookmarkForm.jsx         # Add bookmark
│   ├── BookmarkList.jsx         # List bookmarks
│   └── BookmarkItem.jsx         # Single bookmark
├── lib/supabase/
│   ├── client.js                # Browser client
│   └── server.js                # Server client
└── middleware.js                # Auth refresh
```

---

## 🧪 Testing

1. **Sign in** with Google account
2. **Add bookmarks** with URL and title
3. **Delete bookmarks** using delete button
4. **Open two tabs** - changes sync across tabs
5. **Sign in with different account** - verify data isolation

---

Made with Next.js and Supabase