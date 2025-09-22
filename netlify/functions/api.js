const express = require('express');
const serverless = require('serverless-http');

const app = express();

// Middleware
app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', message: 'KravenAI API is running' });
});

// Password analysis endpoint
app.post('/api/analyze-password', (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        error: true,
        message: 'No password provided'
      });
    }

    // Basic password analysis
    let score = 0;
    const suggestions = [];
    
    // Length check
    if (password.length >= 12) {
      score += 30;
    } else if (password.length >= 8) {
      score += 20;
    } else {
      score += 10;
      suggestions.push('Use at least 8 characters');
    }
    
    // Character variety
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasDigit = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    
    const charTypes = [hasUpper, hasLower, hasDigit, hasSpecial].filter(Boolean).length;
    score += charTypes * 15;
    
    if (!hasUpper) suggestions.push('Add uppercase letters');
    if (!hasLower) suggestions.push('Add lowercase letters');
    if (!hasDigit) suggestions.push('Add numbers');
    if (!hasSpecial) suggestions.push('Add special characters');
    
    // Calculate entropy
    const charsetSize = (hasUpper ? 26 : 0) + (hasLower ? 26 : 0) + (hasDigit ? 10 : 0) + (hasSpecial ? 32 : 0);
    const entropy = password.length * Math.log2(charsetSize);
    
    // Determine category
    let category;
    if (score < 30) category = "Very Weak";
    else if (score < 50) category = "Weak";
    else if (score < 70) category = "Moderate";
    else if (score < 85) category = "Strong";
    else category = "Very Strong";
    
    res.json({
      score: Math.min(1.0, score / 100.0),
      category,
      entropy,
      patterns: [],
      suggestions,
      features: {
        length: password.length,
        entropy,
        has_upper: hasUpper,
        has_lower: hasLower,
        has_digit: hasDigit,
        has_special: hasSpecial,
        char_types: charTypes
      },
      crack_times: {
        brute_force: entropy > 40 ? '2.3 years' : '15 minutes',
        dictionary: entropy > 30 ? '1 hour' : '5 minutes'
      }
    });
    
  } catch (error) {
    res.status(500).json({
      error: true,
      message: `Analysis failed: ${error.message}`
    });
  }
});

// Password generation endpoint
app.post('/api/generate-password', (req, res) => {
  try {
    const { length = 12, include_uppercase = true, include_lowercase = true, include_numbers = true, include_symbols = true } = req.body;
    
    let chars = '';
    if (include_lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (include_uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (include_numbers) chars += '0123456789';
    if (include_symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    if (!chars) chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    res.json({
      password,
      length: password.length
    });
    
  } catch (error) {
    res.status(500).json({
      error: true,
      message: `Password generation failed: ${error.message}`
    });
  }
});

// Hash analysis endpoint
app.post('/api/analyze-hash', (req, res) => {
  try {
    const { hash, algorithm = 'auto' } = req.body;
    
    if (!hash) {
      return res.status(400).json({
        error: true,
        message: 'No hash provided'
      });
    }

    const analysis = {
      hash,
      algorithm,
      length: hash.length,
      vulnerability: hash.length >= 32 ? 'Low' : 'High',
      recommendation: hash.length < 32 ? 'Use SHA-256 or better' : 'Hash appears secure'
    };
    
    res.json(analysis);
    
  } catch (error) {
    res.status(500).json({
      error: true,
      message: `Hash analysis failed: ${error.message}`
    });
  }
});

module.exports.handler = serverless(app);
