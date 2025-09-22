import os
from supabase import create_client, Client

# Supabase configuration
SUPABASE_URL = os.getenv('SUPABASE_URL', 'https://olpusbrxifngpvarhjgu.supabase.co')
SUPABASE_KEY = os.getenv('SUPABASE_ANON_KEY', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9scHVzYnJ4aWZuZ3B2YXJoamd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NjQ3MjUsImV4cCI6MjA3NDE0MDcyNX0.AgapCYLQpcZWppUlqq8ye4RyAjuaOtb_PogV5xmE_c4')

# Create Supabase client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def verify_supabase_token(token):
    """
    Verify a Supabase JWT token and return user information
    """
    try:
        # Get the user from the token
        response = supabase.auth.get_user(token)
        if response.user:
            return {
                'user_id': response.user.id,
                'email': response.user.email,
                'user_metadata': response.user.user_metadata
            }
        return None
    except Exception as e:
        print(f"Error verifying token: {e}")
        return None
