# 📚 EMFT Platform - Educational Examples

## Learning Scenarios

### 1. Understanding Cartesian Coordinates

**Objective**: Learn the fixed nature of Cartesian basis vectors

**Steps**:
1. Set coordinate system to "Cartesian Only"
2. Enable "Show Basis Vectors"
3. Move the point using sliders
4. **Observe**: x̂, ŷ, ẑ maintain constant direction

**Key Insight**: Cartesian basis vectors are position-independent.

---

### 2. Cylindrical Basis Rotation

**Objective**: See how ρ̂ and φ̂ rotate with azimuthal angle

**Steps**:
1. Set coordinate system to "Cylindrical Only"
2. Set z = 0, keep point in xy-plane
3. Slowly increase x from 0 to 5
4. Then increase y while watching basis vectors
5. **Observe**: ρ̂ always points radially outward, φ̂ is perpendicular

**Key Insight**: Cylindrical basis depends on φ = atan2(y, x).

---

### 3. Spherical Basis Behavior

**Objective**: Understand fully position-dependent basis vectors

**Steps**:
1. Set coordinate system to "Spherical Only"  
2. Start at position (2, 0, 0)
3. Increase z to move point upward
4. **Observe**: r̂ tilts, θ̂ changes dramatically near z-axis
5. Move in a circle around z-axis

**Key Insight**: Spherical basis depends on both θ and φ.

---

### 4. Comparing Differential Elements

**Objective**: Visualize integration measure differences

**Steps**:
1. Set coordinate system to "All Systems"
2. Enable "Show Differential Elements"
3. Position point at (2, 2, 2)
4. Compare the shapes:
   - Cyan box (Cartesian)
   - Magenta wedge (Cylindrical)
   - Yellow curved volume (Spherical)

**Key Insight**: dV has different forms in each coordinate system.

---

### 5. Gradient Visualization

**Objective**: See gradient as direction of steepest increase

**Steps**:
1. Enable "Show Vector Field"
2. Select "∇f (Gradient)"
3. **Observe**: Arrows point outward from origin
4. Field represents gradient of f = x² + y² + z²

**Key Insight**: Gradient points in direction of maximum change.

---

### 6. Divergence Field

**Objective**: Understand positive divergence as "source"

**Steps**:
1. Enable "Show Vector Field"
2. Select "∇·F (Divergence)"
3. **Observe**: Radial field F = (x, y, z)
4. Arrows emanate from origin like a source

**Key Insight**: Positive divergence indicates outward flux.

---

### 7. Curl Field

**Objective**: Visualize curl as local rotation

**Steps**:
1. Enable "Show Vector Field"
2. Select "∇×F (Curl)"
3. **Observe**: Circular arrows in xy-plane
4. Field F = (-y, x, 0) creates vortex pattern

**Key Insight**: Curl measures local rotational tendency.

---

## Classroom Activities

### Activity 1: Coordinate Conversion Quiz
1. Place point at random position
2. Hide Cartesian display
3. Students predict Cartesian from Cylindrical/Spherical
4. Reveal and verify

### Activity 2: Basis Vector Sketching
1. Show point position
2. Students sketch expected basis vectors on paper
3. Compare with visualization
4. Discuss discrepancies

### Activity 3: Volume Element Comparison
1. Students calculate volume elements analytically
2. Compare shapes in visualization
3. Discuss when each coordinate system is preferred

---

## Assessment Ideas

### Conceptual Questions
1. Why does ρ̂ always point away from the z-axis?
2. What happens to θ̂ when the point is on the z-axis?
3. Why is the spherical volume element curved?

### Problem-Solving
1. Given point (3, 4, 5), predict all coordinates
2. Sketch basis vectors at (1, 1, 0)
3. Compare differential volumes at r = 1 vs r = 2

---

## Extension Projects

### 1. Custom Vector Field
Modify `App.jsx` to add your own vector field function.

### 2. Electromagnetic Fields
Add visualization for:
- Electric dipole field
- Magnetic field of wire
- Plane wave propagation

### 3. Integration Paths
Visualize line/surface integrals along different paths.

---

**Use these examples to build intuition for coordinate systems! 🎓**
