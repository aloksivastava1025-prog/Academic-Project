# 📖 EMFT Platform - Technical Documentation

## Mathematical Foundations

### Coordinate Transformations

#### Cartesian → Cylindrical
```
ρ = √(x² + y²)
φ = atan2(y, x)
z = z
```

#### Cartesian → Spherical
```
r = √(x² + y² + z²)
θ = acos(z / r)
φ = atan2(y, x)
```

---

## Basis Vector Formulas

### Cartesian Basis (Position-Independent)
```
x̂ = (1, 0, 0)
ŷ = (0, 1, 0)
ẑ = (0, 0, 1)
```

### Cylindrical Basis (φ-Dependent)
```
ρ̂ = cos(φ)x̂ + sin(φ)ŷ
φ̂ = -sin(φ)x̂ + cos(φ)ŷ
ẑ = ẑ
```

### Spherical Basis (θ, φ-Dependent)
```
r̂ = sin(θ)cos(φ)x̂ + sin(θ)sin(φ)ŷ + cos(θ)ẑ
θ̂ = cos(θ)cos(φ)x̂ + cos(θ)sin(φ)ŷ - sin(θ)ẑ
φ̂ = -sin(φ)x̂ + cos(φ)ŷ
```

---

## Differential Elements

### Cartesian
```
dV = dx dy dz
```
Visualization: Rectangular box

### Cylindrical
```
dV = ρ dρ dφ dz
```
Visualization: Curved wedge shape

### Spherical
```
dV = r² sin(θ) dr dθ dφ
```
Visualization: Curved volume element

---

## Vector Operators

### Gradient (∇f)
Implemented for scalar field f(x,y,z) = x² + y² + z²:
```
∇f = (2x, 2y, 2z)
```

### Divergence Field (∇·F)
Radial vector field F = (x, y, z):
```
∇·F = 3 (constant positive divergence)
```

### Curl Field (∇×F)
Rotational field F = (-y, x, 0):
```
∇×F = (0, 0, 2) (constant z-directed curl)
```

---

## Architecture

### React Component Structure
```
App.jsx
├── Three.js Scene Setup
├── Coordinate Transformations
├── Basis Vector Calculations
├── Differential Element Creation
├── Vector Field Generation
└── UI Components
    ├── Position Sliders
    ├── Coordinate Display
    ├── Feature Toggles
    ├── Legend
    └── Controls Help
```

### State Management
- Position state: {x, y, z}
- Computed cylindrical: {ρ, φ, z}
- Computed spherical: {r, θ, φ}
- Display options: boolean flags

### Three.js Objects
- `Scene` - Main 3D scene
- `PerspectiveCamera` - View camera
- `OrbitControls` - User interaction
- `ArrowHelper` - Basis vectors
- `LineSegments` - Differential elements
- `CSS2DRenderer` - Labels

---

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | 18.2.0 | UI framework |
| three | 0.160.0 | 3D rendering |
| mathjs | 12.3.0 | Math operations |
| vite | 5.0.12 | Build tool |
| electron | 28.1.0 | Desktop app |

---

## Performance Optimizations

1. **Refs for Three.js objects** - Avoid recreation
2. **useCallback for functions** - Memoization
3. **Conditional rendering** - Only show active elements
4. **Chunked vector field** - Limited arrow count
5. **DevicePixelRatio limit** - Max 2x for performance

---

## File Reference

| File | Lines | Purpose |
|------|-------|---------|
| App.jsx | ~800 | Main component |
| index.css | ~420 | Styling |
| main.js | ~120 | Electron main |
| preload.js | ~20 | Electron preload |
| vite.config.js | ~30 | Build config |
