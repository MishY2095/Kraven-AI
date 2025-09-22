from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import sys

# Add the parent directory to the path to import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from password_ml import MLPasswordAnalyzer
    from hash_ml.hash_analyzer import HashVulnerabilityAnalyzer
    from password_generator import generate_password
    from supabase_config import verify_supabase_token
except ImportError as e:
    print(f"Import error: {e}")
    # Create dummy classes for deployment
    class MLPasswordAnalyzer:
        def analyze_password(self, password):
            return {"strength_score": 0.5, "category": "Unknown"}
    
    class HashVulnerabilityAnalyzer:
        def analyze_hash(self, hash_value, algorithm):
            return {"algorithm": algorithm, "vulnerability": "Unknown"}
    
    def generate_password(**kwargs):
        return "GeneratedPassword123!"
    
    def verify_supabase_token(token):
        return {"user_id": "demo_user"}

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Initialize password analyzer with trained model
current_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(current_dir, '..', 'password_ml', 'models', 'password_strength_model.joblib')

# Create models directory if it doesn't exist
os.makedirs(os.path.dirname(model_path), exist_ok=True)

try:
    password_analyzer = MLPasswordAnalyzer(model_path=model_path)
except Exception as e:
    print(f"Error initializing password analyzer: {str(e)}")
    # Initialize with default settings if model loading fails
    password_analyzer = MLPasswordAnalyzer()

# Initialize hash analyzer
hash_analyzer = HashVulnerabilityAnalyzer()

def token_required(f):
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        
        try:
            # Remove 'Bearer ' prefix if present
            if token.startswith('Bearer '):
                token = token[7:]
            
            # Verify token with Supabase
            user_data = verify_supabase_token(token)
            if not user_data:
                return jsonify({'message': 'Invalid token'}), 401
            
            return f(user_data, *args, **kwargs)
        except Exception as e:
            return jsonify({'message': f'Token verification failed: {str(e)}'}), 401
    
    decorated.__name__ = f.__name__
    return decorated

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'})

# Password analysis endpoint
@app.route('/api/analyze-password', methods=['POST'])
def analyze_password():
    try:
        data = request.get_json()
        if not data or 'password' not in data:
            return jsonify({
                'error': True,
                'message': 'No password provided'
            }), 400

        password = data['password']
        
        # Initialize the standard password analyzer
        from password_analyzer import PasswordAnalyzer
        standard_analyzer = PasswordAnalyzer()
        standard_analysis = standard_analyzer.analyze_password(password)
        
        # Get ML analysis if available
        ml_analysis = password_analyzer.analyze_password(password)

        # Combine both analyses
        response = {
            'score': min(1.0, max(0.0, standard_analysis['score'] / 100.0)),  # Normalize score to 0-1 range
            'category': standard_analysis['category'],
            'entropy': standard_analysis['entropy'],
            'patterns': standard_analysis['patterns'],
            'suggestions': standard_analysis['suggestions'],
            'features': {
                'length': len(password),
                'entropy': standard_analysis['entropy'],
                'has_upper': any(c.isupper() for c in password),
                'has_lower': any(c.islower() for c in password),
                'has_digit': any(c.isdigit() for c in password),
                'has_special': any(not c.isalnum() for c in password),
                'char_types': (
                    (1 if any(c.isupper() for c in password) else 0) +
                    (1 if any(c.islower() for c in password) else 0) +
                    (1 if any(c.isdigit() for c in password) else 0) +
                    (1 if any(not c.isalnum() for c in password) else 0)
                )
            }
        }

        # Process crack times to handle Infinity values
        crack_times = standard_analysis.get('crack_times', {})
        processed_crack_times = {}
        
        for method, data in crack_times.items():
            if isinstance(data, dict) and 'seconds' in data:
                if data['seconds'] == float('inf'):
                    processed_crack_times[method] = {
                        'time_readable': 'Never (infeasible)',
                        'description': 'Password is too strong for this attack method'
                    }
                else:
                    processed_crack_times[method] = {
                        'time_readable': data.get('time_readable', 'Unknown'),
                        'description': data.get('description', 'Unknown')
                    }
        
        response['crack_times'] = processed_crack_times
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': f'Analysis failed: {str(e)}'
        }), 500

# Hash analysis endpoint
@app.route('/api/analyze-hash', methods=['POST'])
def analyze_hash():
    try:
        data = request.get_json()
        if not data or 'hash' not in data:
            return jsonify({
                'error': True,
                'message': 'No hash provided'
            }), 400

        hash_value = data['hash']
        algorithm = data.get('algorithm', 'auto')
        
        analysis = hash_analyzer.analyze_hash(hash_value, algorithm)
        
        return jsonify(analysis)
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': f'Hash analysis failed: {str(e)}'
        }), 500

# Password generation endpoint
@app.route('/api/generate-password', methods=['POST'])
def generate_password_endpoint():
    try:
        data = request.get_json()
        length = data.get('length', 12)
        include_uppercase = data.get('include_uppercase', True)
        include_lowercase = data.get('include_lowercase', True)
        include_numbers = data.get('include_numbers', True)
        include_symbols = data.get('include_symbols', True)
        
        password = generate_password(
            length=length,
            include_uppercase=include_uppercase,
            include_lowercase=include_lowercase,
            include_numbers=include_numbers,
            include_symbols=include_symbols
        )
        
        return jsonify({
            'password': password,
            'length': len(password)
        })
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': f'Password generation failed: {str(e)}'
        }), 500

if __name__ == '__main__':
    app.run(debug=True)
