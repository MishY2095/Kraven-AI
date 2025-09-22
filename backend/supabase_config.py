import os
from supabase import create_client, Client

# Supabase configuration
SUPABASE_URL = os.getenv('SUPABASE_URL', 'https://olpusbrxifngpvarhjgu.supabase.co')
SUPABASE_KEY = os.getenv('SUPABASE_SERVICE_KEY', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9scHVzYnJ4aWZuZ3B2YXJoamd1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODU2NDcyNSwiZXhwIjoyMDc0MTQwNzI1fQ.INomJdhRdJJRyGCYLnrmd_qGJwKvSt7Fw4_z4IclvOE')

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
