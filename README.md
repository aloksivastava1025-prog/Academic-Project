# 🌟 EMFT Coordinate Visualization Platform

**Interactive 3D visualization of electromagnetic field theory coordinate systems**

![React](https://img.shields.io/badge/React-18.2-blue)
![Three.js](https://img.shields.io/badge/Three.js-0.160-green)
![Electron](https://img.shields.io/badge/Electron-28.1-purple)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

### 🎯 Core Visualization
- **3D Interactive Canvas** - Real-time Three.js rendering at 60 FPS
- **Triple Coordinate Systems** - Cartesian, Cylindrical, Spherical
- **Dynamic Basis Vectors** - Position-dependent transformations
- **Differential Elements** - Volume element visualization
- **Vector Operators** - Gradient, Divergence, Curl fields

### 🎨 User Interface
- Professional dark theme with glassmorphism
- Real-time coordinate sliders
- Live coordinate value display
- Feature toggles and system selector
- Educational information panel

### 📦 Deployment
- **Web**: Vite-powered dev server & production builds
- **Desktop**: Electron apps for Windows, macOS, Linux

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start web development
npm run dev

# Start desktop app
npm run electron-dev
```

Access at **http://localhost:5173**

---

## 📂 Project Structure

```
emft-platform/
├── src/
│   ├── App.jsx          # Main React component
│   ├── main.jsx         # Entry point
│   └── index.css        # Styling
├── main.js              # Electron main
├── preload.js           # Electron preload
├── vite.config.js       # Build config
└── package.json         # Dependencies
```

---

## 🎮 Controls

| Action | Mouse Control |
|--------|---------------|
| Rotate | Left-drag |
| Pan | Right-drag |
| Zoom | Scroll wheel |

---

## 📊 Coordinate Systems

### Cartesian (x, y, z)
- Fixed orthonormal basis: x̂, ŷ, ẑ
- Rectangular volume element: dx dy dz

### Cylindrical (ρ, φ, z)
- Position-dependent: ρ̂, φ̂ rotate with φ
- Wedge volume element: ρ dρ dφ dz

### Spherical (r, θ, φ)
- Fully position-dependent basis
- Curved volume element: r² sin(θ) dr dθ dφ

---

## 🎓 Educational Use

Perfect for:
- Undergraduate EM courses
- Graduate field theory
- Laboratory demonstrations
- Self-study & exam prep

---

## 🛠️ Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run electron-dev` | Run Electron in dev mode |
| `npm run package` | Create desktop installers |

---

## 📚 Documentation

- [QUICKSTART.md](./QUICKSTART.md) - Get running in 5 minutes
- [DOCUMENTATION.md](./DOCUMENTATION.md) - Technical reference
- [INSTALLATION.md](./INSTALLATION.md) - Deployment guide
- [EXAMPLES.md](./EXAMPLES.md) - Educational scenarios

---

## 🔮 Future Roadmap

- [ ] Custom vector field input
- [ ] Time-varying animations
- [ ] Electromagnetic field examples
- [ ] Export/import configurations
- [ ] Tutorial system
- [ ] Assessment module

---

## 📄 License

MIT License - Free for educational and commercial use.

---

**Built with ❤️ for physics education**
