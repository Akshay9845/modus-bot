# 🚀 **QUICK SETUP GUIDE: Get Your RAG Chatbot Running in 5 Minutes!**

> **Follow this guide to get your advanced RAG chatbot with hybrid data sources up and running quickly!**

## 🚨 **CRITICAL: PORT CONFIGURATION**

**⚠️ THIS APPLICATION RUNS ON PORT 3001, NOT PORT 3000! ⚠️**

| What You'll See | What It Means |
|-----------------|---------------|
| `npm run dev` starts | Server will run on port 3001 |
| Terminal shows `http://localhost:3001` | ✅ Correct port |
| If you see port 3000 mentioned anywhere | ❌ WRONG - Check this guide |

**Why Port 3001?** This prevents conflicts and ensures consistent behavior.

---

## **⚡ Quick Start (5 Minutes)**

### **1. Clone & Navigate**
```bash
git clone <your-repo-url>
cd rag-chatbot-ui
```

### **2. Install Dependencies**
```bash
npm install
```

### **3. Set Up Environment**
```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local and add your Groq API key
nano .env.local
# or use any text editor you prefer
```

### **4. Add Your API Key**
```env
# .env.local
GROQ_API_KEY=your_actual_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

### **5. Start the Application**
```bash
npm run dev
```

### **6. Open Your Browser**
Navigate to: **http://localhost:3001**

🎉 **That's it! Your RAG chatbot is now running!**

---

## **🔑 Getting Your Groq API Key**

### **Step 1: Sign Up**
1. Go to [https://console.groq.com/](https://console.groq.com/)
2. Click "Sign Up" and create an account
3. Verify your email

### **Step 2: Get API Key**
1. Log in to your Groq console
2. Go to "API Keys" section
3. Click "Create API Key"
4. Copy the generated key (starts with `gsk_`)

### **Step 3: Add to Environment**
```bash
# Add this line to your .env.local file
GROQ_API_KEY=gsk_your_actual_key_here
```

---

## **📁 Project Structure**

```
rag-chatbot-ui/
├── app/                    # Next.js 14 app directory
│   ├── page.tsx          # Main page component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/            # React components
│   ├── ChatInterface.tsx # Main chat interface
│   ├── Message.tsx       # Individual message component
│   ├── ChatInput.tsx     # Input component with voice
│   ├── Sidebar.tsx       # Chat history sidebar
│   ├── ModeSelector.tsx  # AI mode selection
│   ├── Sources.tsx       # Source document display
│   ├── RAGDashboard.tsx  # RAG system dashboard
│   └── DataStatusDashboard.tsx # Data source monitoring
├── lib/                   # Utility libraries
│   ├── api.ts            # API client functions
│   ├── webScraper.ts     # Web scraping engine
│   └── hybridDataService.ts # Hybrid data management
├── pages/                 # API routes
│   └── api/
│       └── chat.ts       # Main chat API endpoint
├── database/              # Akshay's resume data
│   └── data.json         # Structured resume information
├── database-modus/        # Modus AI company data
│   └── data.json         # Company information
├── types/                 # TypeScript type definitions
│   └── index.ts          # Type definitions
├── .env.local            # Environment variables (create this)
├── package.json          # Dependencies and scripts
└── README.md             # Project documentation
```

---

## **🛠 Available Scripts**

### **Development**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### **Database Management**
```bash
# The system automatically loads data from:
# - database/data.json (Akshay's resume)
# - database-modus/data.json (Modus AI company data)
# - Real-time web scraping from moduseti.com
```

---

## **🌐 What You'll See**

### **1. Mode Selection Screen**
- Choose between "Akshay Kumar S" (personal AI) or "Modus AI" (company AI)
- Each mode has different data sources and communication styles

### **2. Chat Interface**
- Modern, professional design with glass morphism
- Voice input capability (microphone button)
- Source attribution for all responses
- Conversation history and persistence

### **3. Dashboard Features**
- **Data Status Dashboard** (⚡ button): Monitor data sources
- **RAG System Dashboard** (📊 button): System performance metrics

---

## **🔧 Troubleshooting**

### **Common Issues & Solutions**

#### **1. "Data file not found" Error**
```bash
# Make sure these files exist:
ls database/data.json
ls database-modus/data.json

# If they don't exist, the system will use fallback data
```

#### **2. "LLM not configured" Error**
```bash
# Check your .env.local file:
cat .env.local

# Make sure GROQ_API_KEY is set correctly
GROQ_API_KEY=gsk_your_actual_key_here
```

#### **3. Port 3001 Already in Use**
```bash
# Kill existing process
pkill -f "next dev"

# Or use a different port
npm run dev -- -p 3002
```

#### **4. Web Scraping Not Working**
```bash
# The system has fallback data, so it will still work
# Check the Data Status Dashboard for details
# Web scraping may fail due to network issues or website changes
```

#### **5. Slow Response Times**
```bash
# First request is slower due to data loading
# Subsequent requests use caching and are much faster
# Check the RAG Dashboard for performance metrics
```

---

## **📱 Testing Your Setup**

### **Test Akshay Mode**
1. Select "Akshay Kumar S" mode
2. Ask: "Tell me about your AI experience"
3. Should get a response about internships and projects

### **Test Modus Mode**
1. Select "Modus AI" mode
2. Ask: "What services do you offer?"
3. Should get company information and services

### **Test Web Scraping**
1. Open Data Status Dashboard (⚡ button)
2. Click "Refresh Live Data"
3. Should see live data from moduseti.com

---

## **🚀 Advanced Configuration**

### **Custom Data Sources**
```bash
# Add your own data by modifying:
database/data.json          # Personal information
database-modus/data.json    # Company information

# Or create new modes by extending the system
```

### **Environment Variables**
```env
# .env.local
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-8b-instant  # Alternative models available
NODE_ENV=development             # Set to 'production' for deployment
```

### **Performance Tuning**
```typescript
// In lib/hybridDataService.ts
private cacheExpiry = 1000 * 60 * 60; // 1 hour cache

// In pages/api/chat.ts
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache
```

---

## **📊 System Requirements**

### **Minimum Requirements**
- **Node.js**: 18.0.0 or higher
- **npm**: 8.0.0 or higher
- **RAM**: 2GB available
- **Storage**: 100MB free space

### **Recommended Requirements**
- **Node.js**: 20.0.0 or higher
- **npm**: 9.0.0 or higher
- **RAM**: 4GB available
- **Storage**: 500MB free space
- **Internet**: Stable connection for web scraping

---

## **🔒 Security Notes**

### **API Key Security**
- Never commit your `.env.local` file to version control
- Keep your Groq API key private and secure
- Use environment variables in production deployments

### **Web Scraping Ethics**
- The system respects website terms of service
- Implements rate limiting and caching
- Uses fallback data when scraping fails

---

## **🎯 Next Steps After Setup**

### **1. Explore the Interface**
- Try both AI modes
- Test voice input
- Explore the dashboards

### **2. Customize the Data**
- Modify `database/data.json` for personal information
- Update `database-modus/data.json` for company data
- Add new data sources

### **3. Deploy to Production**
```bash
npm run build
npm start
```

### **4. Extend the System**
- Add new AI personas
- Integrate additional data sources
- Implement new features

---

## **📞 Need Help?**

### **Check These First**
1. **Environment Variables**: Is your API key set correctly?
2. **Dependencies**: Did `npm install` complete successfully?
3. **Port Availability**: Is port 3001 free?
4. **File Structure**: Are all data files present?

### **Common Solutions**
- Restart the development server
- Clear browser cache
- Check browser console for errors
- Verify all files are in the correct locations

---

## **🎉 You're All Set!**

Your advanced RAG chatbot with hybrid data sources is now running! 

**Key Features You Now Have:**
- 🤖 **Dual AI Personas** (Akshay & Modus)
- 🌐 **Real-time Web Scraping** from moduseti.com
- 🔍 **Advanced RAG Pipeline** with hybrid data
- ⚡ **Performance Monitoring** and dashboards
- 🎨 **Professional UI/UX** with modern design

**Happy Chatting! 🚀**
