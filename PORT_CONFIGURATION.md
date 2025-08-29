# 🚨 **PORT CONFIGURATION GUIDE**

## **⚠️ CRITICAL INFORMATION**

**This application is configured to run on PORT 3001, NOT the default Next.js port 3000.**

## **🔧 Configuration Details**

### **Package.json Scripts**
```json
{
  "scripts": {
    "dev": "PORT=3001 next dev",
    "start": "PORT=3001 next start"
  }
}
```

### **Environment Variables**
The port is set via the `PORT=3001` environment variable in the npm scripts.

## **🌐 Access URLs**

| Environment | URL | Port | Notes |
|-------------|-----|------|-------|
| **Development** | `http://localhost:3001` | 3001 | `npm run dev` |
| **Production** | `http://localhost:3001` | 3001 | `npm start` |

## **❌ Common Mistakes to Avoid**

1. **Don't assume port 3000** - This is the default Next.js port, but NOT used here
2. **Don't manually change the port** - The configuration is intentional
3. **Don't ignore port warnings** - They're there for a reason

## **✅ How to Verify Correct Port**

### **1. Check Terminal Output**
When you run `npm run dev`, you should see:
```bash
> rag-chatbot-ui@0.1.0 dev
> PORT=3001 next dev
   ▲ Next.js 14.0.4
   - Local:        http://localhost:3001
```

### **2. Check Package.json**
Verify these lines exist in your package.json:
```json
"dev": "PORT=3001 next dev",
"start": "PORT=3001 next start"
```

### **3. Check Browser URL**
Always navigate to: `http://localhost:3001`

## **🚨 Troubleshooting Port Issues**

### **Port Already in Use Error**
If you get a port conflict:
```bash
# Check what's using port 3001
lsof -i :3001

# Kill the process if needed
pkill -f "next dev"
```

### **Wrong Port Configuration**
If your package.json doesn't have `PORT=3001`:
1. Check that you're in the correct project directory
2. Verify the package.json file is correct
3. Run `npm install` to ensure dependencies are up to date

## **🔍 Why Port 3001?**

1. **Prevents Conflicts**: Many developers run multiple Next.js apps
2. **Consistent Behavior**: Same port across all environments
3. **Explicit Configuration**: No ambiguity about which port to use
4. **Production Ready**: Avoids common deployment port conflicts

## **📱 Testing the Correct Port**

### **Quick Test**
1. Run `npm run dev`
2. Open browser to `http://localhost:3001`
3. You should see the MODUS BOT application

### **If You See Port 3000**
- ❌ **WRONG** - Check this guide
- ❌ **WRONG** - Verify your package.json
- ❌ **WRONG** - Make sure you're in the right directory

### **If You See Port 3001**
- ✅ **CORRECT** - You're using the right configuration
- ✅ **CORRECT** - Application will work as expected
- ✅ **CORRECT** - No further action needed

## **🎯 Summary**

**ALWAYS use port 3001 for this application. Never assume port 3000.**

- **Development**: `http://localhost:3001`
- **Production**: `http://localhost:3001`
- **Configuration**: `PORT=3001` in package.json scripts

This configuration is intentional and prevents common port conflicts.
