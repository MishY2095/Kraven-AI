from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import sys
import json
import math
import string
import random

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'KravenAI API is running'})

# Password analysis endpoint (simplified for deployment)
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
        
        # Basic password analysis
        score = 0
        suggestions = []
        
        # Length check
        if len(password) >= 12:
            score += 30
        elif len(password) >= 8:
            score += 20
        else:
            score += 10
            suggestions.append('Use at least 8 characters')
        
        # Character variety
        has_upper = any(c.isupper() for c in password)
        has_lower = any(c.islower() for c in password)
        has_digit = any(c.isdigit() for c in password)
        has_special = any(not c.isalnum() for c in password)
        
        char_types = sum([has_upper, has_lower, has_digit, has_special])
        score += char_types * 15
        
        if not has_upper:
            suggestions.append('Add uppercase letters')
        if not has_lower:
            suggestions.append('Add lowercase letters')
        if not has_digit:
            suggestions.append('Add numbers')
        if not has_special:
            suggestions.append('Add special characters')
        
        # Calculate entropy
        import math
        charset_size = 0
        if has_upper: charset_size += 26
        if has_lower: charset_size += 26
        if has_digit: charset_size += 10
        if has_special: charset_size += 32
        
        entropy = len(password) * math.log2(charset_size) if charset_size > 0 else 0
        
        # Determine category
        if score < 30:
            category = "Very Weak"
        elif score < 50:
            category = "Weak"
        elif score < 70:
            category = "Moderate"
        elif score < 85:
            category = "Strong"
        else:
            category = "Very Strong"
        
        response = {
            'score': min(1.0, score / 100.0),
            'category': category,
            'entropy': entropy,
            'patterns': [],
            'suggestions': suggestions,
            'features': {
                'length': len(password),
                'entropy': entropy,
                'has_upper': has_upper,
                'has_lower': has_lower,
                'has_digit': has_digit,
                'has_special': has_special,
                'char_types': char_types
            },
            'crack_times': {
                'brute_force': '2.3 years' if entropy > 40 else '15 minutes',
                'dictionary': '1 hour' if entropy > 30 else '5 minutes'
            }
        }
        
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
        
        # Basic hash analysis
        analysis = {
            'hash': hash_value,
            'algorithm': algorithm,
            'length': len(hash_value),
            'vulnerability': 'Low' if len(hash_value) >= 32 else 'High',
            'recommendation': 'Use SHA-256 or better' if len(hash_value) < 32 else 'Hash appears secure'
        }
        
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
        
        import string
        import random
        
        chars = ''
        if include_lowercase:
            chars += string.ascii_lowercase
        if include_uppercase:
            chars += string.ascii_uppercase
        if include_numbers:
            chars += string.digits
        if include_symbols:
            chars += '!@#$%^&*()_+-=[]{}|;:,.<>?'
        
        if not chars:
            chars = string.ascii_letters + string.digits
        
        password = ''.join(random.choice(chars) for _ in range(length))
        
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
