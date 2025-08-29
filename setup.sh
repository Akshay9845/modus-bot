#!/bin/bash

# 🚀 RAG Chatbot Setup Script
# This script will get your advanced RAG chatbot running in minutes!

echo "🚀 Welcome to RAG Chatbot Setup!"
echo "=================================="
echo ""

# 🚨 CRITICAL PORT VALIDATION
echo "🚨 PORT CONFIGURATION CHECK"
echo "=========================="
echo "This application is configured to run on PORT 3001 (not 3000)"
echo ""

# Check if package.json has the correct port configuration
if grep -q "PORT=3001" package.json; then
    echo "✅ Port configuration is correct: PORT=3001"
else
    echo "❌ ERROR: Port configuration is missing or incorrect!"
    echo "   Expected: PORT=3001 in package.json scripts"
    echo "   Please check your package.json file"
    exit 1
fi

echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js 18+ from: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required!"
    echo "Current version: $(node -v)"
    echo "Please update Node.js from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo "✅ npm $(npm -v) detected"
echo ""

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found!"
    echo "Please run this script from the project root directory"
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies!"
    echo "Please check your internet connection and try again"
    exit 1
fi

echo "✅ Dependencies installed successfully!"
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "🔑 Setting up environment variables..."
    
    # Create .env.local file
    cat > .env.local << EOF
# RAG Chatbot Environment Variables
# Add your Groq API key below

GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant

# Optional: Set environment
NODE_ENV=development
EOF

    echo "✅ Created .env.local file"
    echo ""
    echo "⚠️  IMPORTANT: You need to add your Groq API key to .env.local"
    echo "   1. Get your API key from: https://console.groq.com/"
    echo "   2. Edit .env.local and replace 'your_groq_api_key_here'"
    echo "   3. Save the file"
    echo ""
    
    read -p "Press Enter when you've added your API key..."
fi

# Check if API key is set
if grep -q "your_groq_api_key_here" .env.local; then
    echo "❌ Please add your actual Groq API key to .env.local"
    echo "   Current content:"
    cat .env.local
    echo ""
    echo "   Edit the file and replace 'your_groq_api_key_here' with your actual key"
    exit 1
fi

echo "✅ Environment variables configured!"
echo ""

# Check if data files exist
echo "📁 Checking data files..."
if [ ! -f "database/data.json" ]; then
    echo "⚠️  Warning: database/data.json not found"
    echo "   The system will use fallback data"
else
    echo "✅ Akshay's resume data found"
fi

if [ ! -f "database-modus/data.json" ]; then
    echo "⚠️  Warning: database-modus/data.json not found"
    echo "   The system will use fallback data"
else
    echo "✅ Modus AI company data found"
fi

echo ""

# Check if port 3001 is available
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3001 is already in use"
    echo "   Stopping existing process..."
    pkill -f "next dev" 2>/dev/null
    sleep 2
fi

echo "🚀 Starting the application..."
echo "   This may take a few moments on first run..."
echo ""

# Start the application
npm run dev &

# Wait for the app to start
echo "⏳ Waiting for application to start..."
sleep 10

# Check if the app is running
if curl -s http://localhost:3001 > /dev/null; then
    echo ""
    echo "🎉 SUCCESS! Your RAG Chatbot is now running!"
    echo "============================================="
    echo ""
    echo "🌐 Open your browser and go to: http://localhost:3001"
    echo ""
    echo "🤖 Features you now have:"
    echo "   • Dual AI Personas (Akshay & Modus)"
    echo "   • Real-time Web Scraping"
    echo "   • Advanced RAG Pipeline"
    echo "   • Performance Monitoring"
    echo "   • Professional UI/UX"
    echo ""
    echo "📊 Test the system:"
    echo "   • Try both AI modes"
    echo "   • Test voice input"
    echo "   • Explore the dashboards"
    echo ""
    echo "🛑 To stop the application:"
    echo "   • Press Ctrl+C in this terminal"
    echo "   • Or run: pkill -f 'next dev'"
    echo ""
    echo "📚 For more information, see:"
    echo "   • SETUP.md - Detailed setup guide"
    echo "   • README.md - Project documentation"
    echo "   • PROJECT_SUMMARY.md - Technical details"
    echo ""
    echo "Happy Chatting! 🚀"
    echo ""
    
    # Keep the script running
    wait
else
    echo "❌ Failed to start the application!"
    echo "   Please check the error messages above"
    echo "   Common issues:"
    echo "   • Invalid API key in .env.local"
    echo "   • Port 3001 is blocked"
    echo "   • Missing dependencies"
    exit 1
fi
