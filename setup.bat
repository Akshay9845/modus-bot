@echo off
setlocal enabledelayedexpansion

REM 🚀 RAG Chatbot Setup Script for Windows
REM This script will get your advanced RAG chatbot running in minutes!

echo.
echo 🚀 Welcome to RAG Chatbot Setup!
echo ==================================
echo.

REM 🚨 CRITICAL PORT VALIDATION
echo 🚨 PORT CONFIGURATION CHECK
echo ==========================
echo This application is configured to run on PORT 3001 (not 3000)
echo.

REM Check if package.json has the correct port configuration
findstr /C:"PORT=3001" package.json >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Port configuration is correct: PORT=3001
) else (
    echo ❌ ERROR: Port configuration is missing or incorrect!
    echo    Expected: PORT=3001 in package.json scripts
    echo    Please check your package.json file
    pause
    exit /b 1
)

echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js 18+ from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check Node.js version
for /f "tokens=1,2 delims=." %%a in ('node --version') do set NODE_VERSION=%%a
set NODE_VERSION=%NODE_VERSION:~1%
if %NODE_VERSION% lss 18 (
    echo ❌ Node.js version 18+ is required!
    echo Current version: 
    node --version
    echo Please update Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js 
node --version
echo ✅ npm 
npm --version
echo.

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found!
    echo Please run this script from the project root directory
    pause
    exit /b 1
)

echo 📦 Installing dependencies...
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies!
    echo Please check your internet connection and try again
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully!
echo.

REM Check if .env.local exists
if not exist ".env.local" (
    echo 🔑 Setting up environment variables...
    
    REM Create .env.local file
    (
        echo # RAG Chatbot Environment Variables
        echo # Add your Groq API key below
        echo.
        echo GROQ_API_KEY=your_groq_api_key_here
        echo GROQ_MODEL=llama-3.1-8b-instant
        echo.
        echo # Optional: Set environment
        echo NODE_ENV=development
    ) > .env.local

    echo ✅ Created .env.local file
    echo.
    echo ⚠️  IMPORTANT: You need to add your Groq API key to .env.local
    echo    1. Get your API key from: https://console.groq.com/
    echo    2. Edit .env.local and replace 'your_groq_api_key_here'
    echo    3. Save the file
    echo.
    
    pause
)

REM Check if API key is set
findstr /c:"your_groq_api_key_here" .env.local >nul
if %errorlevel% equ 0 (
    echo ❌ Please add your actual Groq API key to .env.local
    echo    Current content:
    type .env.local
    echo.
    echo    Edit the file and replace 'your_groq_api_key_here' with your actual key
    pause
    exit /b 1
)

echo ✅ Environment variables configured!
echo.

REM Check if data files exist
echo 📁 Checking data files...
if not exist "database\data.json" (
    echo ⚠️  Warning: database\data.json not found
    echo    The system will use fallback data
) else (
    echo ✅ Akshay's resume data found
)

if not exist "database-modus\data.json" (
    echo ⚠️  Warning: database-modus\data.json not found
    echo    The system will use fallback data
) else (
    echo ✅ Modus AI company data found
)

echo.

REM Check if port 3001 is available
netstat -an | findstr ":3001" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo ⚠️  Port 3001 is already in use
    echo    Stopping existing process...
    taskkill /f /im node.exe >nul 2>&1
    timeout /t 2 /nobreak >nul
)

echo 🚀 Starting the application...
echo    This may take a few moments on first run...
echo.

REM Start the application
start /b npm run dev

REM Wait for the app to start
echo ⏳ Waiting for application to start...
timeout /t 10 /nobreak >nul

REM Check if the app is running
curl -s http://localhost:3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo.
    echo 🎉 SUCCESS! Your RAG Chatbot is now running!
    echo =============================================
    echo.
    echo 🌐 Open your browser and go to: http://localhost:3001
    echo.
    echo 🤖 Features you now have:
    echo    • Dual AI Personas (Akshay & Modus)
    echo    • Real-time Web Scraping
    echo    • Advanced RAG Pipeline
    echo    • Performance Monitoring
    echo    • Professional UI/UX
    echo.
    echo 📊 Test the system:
    echo    • Try both AI modes
    echo    • Test voice input
    echo    • Explore the dashboards
    echo.
    echo 🛑 To stop the application:
    echo    • Close this terminal window
    echo    • Or run: taskkill /f /im node.exe
    echo.
    echo 📚 For more information, see:
    echo    • SETUP.md - Detailed setup guide
    echo    • README.md - Project documentation
    echo    • PROJECT_SUMMARY.md - Technical details
    echo.
    echo Happy Chatting! 🚀
    echo.
    
    echo Press any key to exit...
    pause >nul
) else (
    echo ❌ Failed to start the application!
    echo    Please check the error messages above
    echo    Common issues:
    echo    • Invalid API key in .env.local
    echo    • Port 3001 is blocked
    echo    • Missing dependencies
    pause
    exit /b 1
)
