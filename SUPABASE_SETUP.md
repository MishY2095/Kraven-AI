# Supabase Authentication Setup

This project now uses Supabase for authentication. Follow these steps to set up Supabase authentication:

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - Name: `breach-ai` (or your preferred name)
   - Database Password: Choose a strong password
   - Region: Choose the closest region to your users
6. Click "Create new project"

## 2. Get Your Project Credentials

1. In your Supabase dashboard, go to Settings > API
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)

## 3. Configure Environment Variables

### Frontend Configuration

1. In the `frontend` directory, create a `.env.local` file:
```bash
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
```

2. Replace the placeholder values in `frontend/src/lib/supabase.js` with your actual values, or use the environment variables.

### Backend Configuration

1. In the `backend` directory, create a `.env` file:
```bash
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

## 4. Configure Authentication Settings

1. In your Supabase dashboard, go to Authentication > Settings
2. Configure the following:
   - **Site URL**: `http://localhost:3000` (for development)
   - **Redirect URLs**: Add `http://localhost:3000/**` for development
   - **Email Settings**: Configure your email provider (optional)
   - **Password Requirements**: Set minimum password length (default is 6)

## 5. Enable Email Confirmation (Optional)

1. In Authentication > Settings > Email
2. Enable "Enable email confirmations"
3. Configure your email templates if needed

## 6. Test the Authentication

1. Start your development servers:
```bash
# Terminal 1 - Backend
cd backend
python app.py

# Terminal 2 - Frontend
cd frontend
npm start
```

2. Navigate to `http://localhost:3000`
3. Try signing up with a new account
4. Check your email for confirmation (if enabled)
5. Try logging in with your credentials

## 7. Database Schema (Optional)

If you want to store additional user data, you can create tables in your Supabase database:

```sql
-- Example: User profiles table
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to see their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);
```

## Features Included

- ✅ User registration with email/password
- ✅ User login with email/password
- ✅ Email confirmation (optional)
- ✅ Password reset functionality
- ✅ Protected routes
- ✅ Automatic token refresh
- ✅ Logout functionality
- ✅ User session management

## Security Notes

- Supabase handles all password hashing and JWT token generation
- Tokens are automatically refreshed
- All authentication is handled securely by Supabase
- No sensitive data is stored in your application

## Troubleshooting

1. **CORS Issues**: Make sure your Supabase project URL is correctly configured
2. **Token Issues**: Check that your anon key is correct
3. **Email Issues**: Verify your email settings in Supabase dashboard
4. **Redirect Issues**: Ensure your redirect URLs are properly configured

For more help, check the [Supabase Documentation](https://supabase.com/docs).
