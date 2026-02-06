# 🚀 EMFT Visualization - Quick Start Guide

Get the platform running in 5 minutes!

---

## Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)

---

## 🌐 Web Application (Fastest)

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# → http://localhost:5173
```

**That's it!** The platform opens automatically.

---

## 🖥️ Desktop Application

```bash
# 1. Install dependencies
npm install

# 2. Start Electron app
npm run electron-dev
```

---

## 🎮 Basic Controls

| Action | Control |
|--------|---------|
| **Rotate** | Left-click + drag |
| **Pan** | Right-click + drag |
| **Zoom** | Mouse scroll |

---

## 🔧 First Steps

1. **Move the point** using X, Y, Z sliders
2. **Watch** basis vectors rotate in real-time
3. **Toggle** different coordinate systems
4. **Enable** differential elements to see volume shapes
5. **Try** vector field operators (gradient, divergence, curl)

---

## ❓ Common Issues

### "npm command not found"
→ Install Node.js from [nodejs.org](https://nodejs.org/)

### "Port 5173 in use"
→ Close other Vite apps or change port in `vite.config.js`

### "Electron won't start"
→ Make sure `npm run dev` works first, then try `npm run electron-dev`

---

## 📚 Next Steps

- [README.md](./README.md) - Full feature overview
- [DOCUMENTATION.md](./DOCUMENTATION.md) - Technical details
- [EXAMPLES.md](./EXAMPLES.md) - Educational scenarios

**Happy Visualizing! ⚡**
