# ⚡ **ONE-LINER SETUP: Get Running in 30 Seconds!**

## 🚨 **CRITICAL: PORT CONFIGURATION**

**⚠️ THIS APPLICATION RUNS ON PORT 3001, NOT PORT 3000! ⚠️**

| What You'll See | What It Means |
|-----------------|---------------|
| `npm run dev` starts | Server will run on port 3001 |
| Terminal shows `http://localhost:3001` | ✅ Correct port |
| If you see port 3000 mentioned anywhere | ❌ WRONG - Check this guide |

**Why Port 3001?** This prevents conflicts and ensures consistent behavior.

---

## **🚀 Super Quick Start**

### **For Mac/Linux Users:**
```bash
# Just run this one command:
curl -s https://raw.githubusercontent.com/yourusername/rag-chatbot-ui/main/setup.sh | bash
```

### **For Windows Users:**
```cmd
# Download and run:
curl -s -o setup.bat https://raw.githubusercontent.com/yourusername/rag-chatbot-ui/main/setup.bat && setup.bat
```

### **Manual Setup (if scripts don't work):**
```bash
# 1. Clone the repo
git clone <your-repo-url>
cd rag-chatbot-ui

# 2. Install dependencies
npm install

# 3. Create .env.local with your Groq API key
echo "GROQ_API_KEY=your_actual_key_here" > .env.local

# 4. Start the app
npm run dev
```

## **🔑 Get Your Groq API Key (Free)**
1. Go to [https://console.groq.com/](https://console.groq.com/)
2. Sign up for free
3. Create an API key
4. Add it to `.env.local`

## **🌐 Open Your Browser**
Navigate to: **http://localhost:3001**

---

## **🎯 What You Get Instantly:**

✅ **Dual AI Personas** (Akshay & Modus)  
✅ **Real-time Web Scraping** from moduseti.com  
✅ **Advanced RAG Pipeline** with hybrid data  
✅ **Professional UI/UX** with modern design  
✅ **Performance Monitoring** and dashboards  
✅ **Voice Input** capability  
✅ **Source Attribution** for all responses  

---

## **📱 Test It Right Away:**

1. **Select Mode**: Choose between Akshay (personal) or Modus (company)
2. **Ask Questions**: Try "Tell me about your AI experience" or "What services do you offer?"
3. **Explore Features**: Test voice input, check sources, view dashboards

---

## **🚨 Troubleshooting:**

- **"LLM not configured"**: Add your Groq API key to `.env.local`
- **Port 3001 busy**: Run `pkill -f "next dev"` (Mac/Linux) or `taskkill /f /im node.exe` (Windows)
- **Slow first response**: Normal on first run, subsequent requests are fast

---

**That's it! Your advanced RAG chatbot is ready to impress! 🎉**
