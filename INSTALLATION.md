# 🔧 EMFT Platform - Installation Guide

## System Requirements

### Minimum
- **OS**: Windows 10, macOS 10.14, Ubuntu 18.04
- **RAM**: 4 GB
- **GPU**: WebGL 2.0 support
- **Node.js**: 18.0+

### Recommended
- **RAM**: 8 GB
- **GPU**: Dedicated graphics card
- **Display**: 1920x1080

---

## Installation Methods

### Method 1: Web Development

```bash
# Clone or download the project
cd emft_project

# Install dependencies
npm install

# Start development server
npm run dev

# Access at http://localhost:5173
```

### Method 2: Web Production

```bash
# Build for production
npm run build

# Output in dist/ folder
# Deploy to any static hosting:
# - Netlify
# - Vercel
# - GitHub Pages
# - AWS S3
```

### Method 3: Desktop Development

```bash
# Install dependencies
npm install

# Run Electron in development
npm run electron-dev

# Window opens automatically
```

### Method 4: Desktop Production

```bash
# Build and package
npm run package

# Find installers in dist-electron/
# - Windows: .exe installer
# - macOS: .dmg package
# - Linux: .AppImage
```

---

## Platform-Specific Notes

### Windows
- Run installer as administrator if needed
- Allow through Windows Firewall for dev server

### macOS
- May need to allow app in Security preferences
- For M1/M2: Builds run natively

### Linux
- Make AppImage executable: `chmod +x *.AppImage`
- May need to install libfuse2

---

## Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

```bash
docker build -t emft-platform .
docker run -p 3000:3000 emft-platform
```

---

## Troubleshooting

### "npm install" fails
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Electron window blank
- Ensure Vite server is running first
- Check console for errors (Ctrl+Shift+I)

### Low FPS
- Close other GPU-intensive apps
- Reduce browser zoom level
- Disable vector field when not needed

### Build errors
```bash
# Update npm
npm install -g npm@latest

# Check Node version
node --version  # Should be 18+
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 5173 | Vite dev server port |
| NODE_ENV | development | Build mode |

---

## Verification Checklist

- [ ] `npm install` completes without errors
- [ ] `npm run dev` starts server
- [ ] Browser shows 3D visualization
- [ ] Sliders move the point
- [ ] Basis vectors are visible
- [ ] Orbit controls work (rotate, pan, zoom)
