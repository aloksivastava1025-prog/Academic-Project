import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import * as math from 'mathjs';

// ============================================================================
// EMFT Coordinate Visualization Platform
// Main Application Component
// ============================================================================

function App() {
    // Refs for Three.js
    const containerRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const labelRendererRef = useRef(null);
    const controlsRef = useRef(null);
    const animationIdRef = useRef(null);

    // Visualization objects refs
    const pointMarkerRef = useRef(null);
    const basisVectorsRef = useRef({ cartesian: [], cylindrical: [], spherical: [] });
    const diffElementsRef = useRef({ cartesian: null, cylindrical: null, spherical: null });
    const vectorFieldRef = useRef([]);
    const labelsRef = useRef([]);

    // State for controls
    const [position, setPosition] = useState({ x: 2, y: 2, z: 2 });
    const [coordinateSystem, setCoordinateSystem] = useState('all');
    const [showBasisVectors, setShowBasisVectors] = useState(true);
    const [showDiffElements, setShowDiffElements] = useState(true);
    const [showVectorField, setShowVectorField] = useState(false);
    const [vectorOperator, setVectorOperator] = useState('gradient');
    const [showGrid, setShowGrid] = useState(true);
    const [showAxes, setShowAxes] = useState(true);

    // Computed coordinates
    const [cylindrical, setCylindrical] = useState({ rho: 0, phi: 0, z: 0 });
    const [spherical, setSpherical] = useState({ r: 0, theta: 0, phi: 0 });

    // ============================================================================
    // Coordinate Transformations
    // ============================================================================

    const cartesianToCylindrical = useCallback((x, y, z) => {
        const rho = Math.sqrt(x * x + y * y);
        const phi = Math.atan2(y, x);
        return { rho, phi, z };
    }, []);

    const cartesianToSpherical = useCallback((x, y, z) => {
        const r = Math.sqrt(x * x + y * y + z * z);
        const theta = r > 0.0001 ? Math.acos(z / r) : 0;
        const phi = Math.atan2(y, x);
        return { r, theta, phi };
    }, []);

    // Update computed coordinates when position changes
    useEffect(() => {
        const cyl = cartesianToCylindrical(position.x, position.y, position.z);
        const sph = cartesianToSpherical(position.x, position.y, position.z);
        setCylindrical(cyl);
        setSpherical(sph);
    }, [position, cartesianToCylindrical, cartesianToSpherical]);

    // ============================================================================
    // Basis Vector Calculations
    // ============================================================================

    const getCylindricalBasisVectors = useCallback((phi) => {
        // ρ̂ = cos(φ)x̂ + sin(φ)ŷ
        const rhoHat = new THREE.Vector3(Math.cos(phi), Math.sin(phi), 0);
        // φ̂ = -sin(φ)x̂ + cos(φ)ŷ
        const phiHat = new THREE.Vector3(-Math.sin(phi), Math.cos(phi), 0);
        // ẑ = ẑ
        const zHat = new THREE.Vector3(0, 0, 1);
        return { rhoHat, phiHat, zHat };
    }, []);

    const getSphericalBasisVectors = useCallback((theta, phi) => {
        // r̂ = sin(θ)cos(φ)x̂ + sin(θ)sin(φ)ŷ + cos(θ)ẑ
        const rHat = new THREE.Vector3(
            Math.sin(theta) * Math.cos(phi),
            Math.sin(theta) * Math.sin(phi),
            Math.cos(theta)
        );
        // θ̂ = cos(θ)cos(φ)x̂ + cos(θ)sin(φ)ŷ - sin(θ)ẑ
        const thetaHat = new THREE.Vector3(
            Math.cos(theta) * Math.cos(phi),
            Math.cos(theta) * Math.sin(phi),
            -Math.sin(theta)
        );
        // φ̂ = -sin(φ)x̂ + cos(φ)ŷ
        const phiHat = new THREE.Vector3(-Math.sin(phi), Math.cos(phi), 0);
        return { rHat, thetaHat, phiHat };
    }, []);

    // ============================================================================
    // Create Arrow Helper with Label
    // ============================================================================

    const createArrow = useCallback((origin, direction, color, label, length = 1.2) => {
        const arrow = new THREE.ArrowHelper(
            direction.normalize(),
            origin,
            length,
            color,
            0.2,
            0.1
        );

        // Create label
        const labelDiv = document.createElement('div');
        labelDiv.className = 'vector-label';
        labelDiv.textContent = label;
        labelDiv.style.color = '#' + color.toString(16).padStart(6, '0');
        const labelObject = new CSS2DObject(labelDiv);
        labelObject.position.copy(origin).add(direction.normalize().multiplyScalar(length + 0.3));

        return { arrow, label: labelObject };
    }, []);

    // ============================================================================
    // Create Differential Elements
    // ============================================================================

    const createCartesianDiffElement = useCallback((pos, size = 0.4) => {
        const geometry = new THREE.BoxGeometry(size, size, size);
        const edges = new THREE.EdgesGeometry(geometry);
        const material = new THREE.LineBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8
        });
        const wireframe = new THREE.LineSegments(edges, material);
        wireframe.position.set(pos.x + size / 2, pos.y + size / 2, pos.z + size / 2);
        return wireframe;
    }, []);

    const createCylindricalDiffElement = useCallback((pos, cyl, size = 0.4) => {
        const group = new THREE.Group();
        const { rho, phi, z } = cyl;

        // Create curved wedge using CylinderGeometry segment
        const dPhi = 0.3;
        const dRho = size;
        const dZ = size;

        const innerRadius = Math.max(0.1, rho);
        const outerRadius = innerRadius + dRho;

        // Create the arc shape
        const shape = new THREE.Shape();
        const segments = 12;

        for (let i = 0; i <= segments; i++) {
            const angle = phi + (i / segments) * dPhi;
            const x = outerRadius * Math.cos(angle);
            const y = outerRadius * Math.sin(angle);
            if (i === 0) shape.moveTo(x, y);
            else shape.lineTo(x, y);
        }

        for (let i = segments; i >= 0; i--) {
            const angle = phi + (i / segments) * dPhi;
            const x = innerRadius * Math.cos(angle);
            const y = innerRadius * Math.sin(angle);
            shape.lineTo(x, y);
        }
        shape.closePath();

        const extrudeSettings = { depth: dZ, bevelEnabled: false };
        const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        const edges = new THREE.EdgesGeometry(geometry);
        const material = new THREE.LineBasicMaterial({
            color: 0xff00ff,
            transparent: true,
            opacity: 0.8
        });
        const wireframe = new THREE.LineSegments(edges, material);
        wireframe.position.z = z;

        group.add(wireframe);
        return group;
    }, []);

    const createSphericalDiffElement = useCallback((pos, sph, size = 0.3) => {
        const group = new THREE.Group();
        const { r, theta, phi } = sph;

        const dr = size;
        const dTheta = 0.25;
        const dPhi = 0.25;

        // Create curved volume elements using line segments
        const material = new THREE.LineBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.8
        });

        const points = [];
        const segments = 8;

        // Draw the spherical volume element edges
        const innerR = Math.max(0.1, r);
        const outerR = innerR + dr;

        // Radial lines at corners
        const corners = [
            { t: theta, p: phi },
            { t: theta + dTheta, p: phi },
            { t: theta, p: phi + dPhi },
            { t: theta + dTheta, p: phi + dPhi }
        ];

        corners.forEach(corner => {
            const x1 = innerR * Math.sin(corner.t) * Math.cos(corner.p);
            const y1 = innerR * Math.sin(corner.t) * Math.sin(corner.p);
            const z1 = innerR * Math.cos(corner.t);
            const x2 = outerR * Math.sin(corner.t) * Math.cos(corner.p);
            const y2 = outerR * Math.sin(corner.t) * Math.sin(corner.p);
            const z2 = outerR * Math.cos(corner.t);
            points.push(new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x2, y2, z2));
        });

        // Arcs at constant r
        [innerR, outerR].forEach(radius => {
            // Theta arcs
            for (let p of [phi, phi + dPhi]) {
                for (let i = 0; i < segments; i++) {
                    const t1 = theta + (i / segments) * dTheta;
                    const t2 = theta + ((i + 1) / segments) * dTheta;
                    points.push(
                        new THREE.Vector3(
                            radius * Math.sin(t1) * Math.cos(p),
                            radius * Math.sin(t1) * Math.sin(p),
                            radius * Math.cos(t1)
                        ),
                        new THREE.Vector3(
                            radius * Math.sin(t2) * Math.cos(p),
                            radius * Math.sin(t2) * Math.sin(p),
                            radius * Math.cos(t2)
                        )
                    );
                }
            }

            // Phi arcs
            for (let t of [theta, theta + dTheta]) {
                for (let i = 0; i < segments; i++) {
                    const p1 = phi + (i / segments) * dPhi;
                    const p2 = phi + ((i + 1) / segments) * dPhi;
                    points.push(
                        new THREE.Vector3(
                            radius * Math.sin(t) * Math.cos(p1),
                            radius * Math.sin(t) * Math.sin(p1),
                            radius * Math.cos(t)
                        ),
                        new THREE.Vector3(
                            radius * Math.sin(t) * Math.cos(p2),
                            radius * Math.sin(t) * Math.sin(p2),
                            radius * Math.cos(t)
                        )
                    );
                }
            }
        });

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const lineSegments = new THREE.LineSegments(geometry, material);
        group.add(lineSegments);

        return group;
    }, []);

    // ============================================================================
    // Vector Field Generation
    // ============================================================================

    const generateVectorField = useCallback((operator, scene) => {
        // Clear existing field
        vectorFieldRef.current.forEach(arrow => scene.remove(arrow));
        vectorFieldRef.current = [];

        if (!showVectorField) return;

        const fieldSize = 3;
        const step = 1.5;

        for (let x = -fieldSize; x <= fieldSize; x += step) {
            for (let y = -fieldSize; y <= fieldSize; y += step) {
                for (let z = -fieldSize; z <= fieldSize; z += step) {
                    const pos = new THREE.Vector3(x, y, z);
                    let dir = new THREE.Vector3();
                    let magnitude = 0;

                    if (operator === 'gradient') {
                        // Gradient of f(x,y,z) = x² + y² + z² (scalar field)
                        dir.set(2 * x, 2 * y, 2 * z);
                        magnitude = dir.length();
                    } else if (operator === 'divergence') {
                        // Divergence visualization: radial field F = (x, y, z)
                        dir.set(x, y, z);
                        magnitude = dir.length();
                    } else if (operator === 'curl') {
                        // Curl visualization: rotational field F = (-y, x, 0)
                        dir.set(-y, x, 0);
                        magnitude = dir.length();
                    }

                    if (magnitude > 0.1) {
                        const arrowLength = Math.min(0.8, magnitude * 0.2);
                        const color = new THREE.Color().setHSL(0.6 - magnitude * 0.1, 1, 0.5);
                        const arrow = new THREE.ArrowHelper(
                            dir.normalize(),
                            pos,
                            arrowLength,
                            color.getHex(),
                            0.15,
                            0.08
                        );
                        scene.add(arrow);
                        vectorFieldRef.current.push(arrow);
                    }
                }
            }
        }
    }, [showVectorField]);

    // ============================================================================
    // Initialize Three.js Scene
    // ============================================================================

    useEffect(() => {
        if (!containerRef.current) return;

        // Scene
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a0a1a);
        sceneRef.current = scene;

        // Camera
        const camera = new THREE.PerspectiveCamera(
            60,
            containerRef.current.clientWidth / containerRef.current.clientHeight,
            0.1,
            1000
        );
        camera.position.set(8, 6, 8);
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        containerRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // CSS2D Renderer for labels
        const labelRenderer = new CSS2DRenderer();
        labelRenderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        labelRenderer.domElement.style.position = 'absolute';
        labelRenderer.domElement.style.top = '0';
        labelRenderer.domElement.style.pointerEvents = 'none';
        containerRef.current.appendChild(labelRenderer.domElement);
        labelRendererRef.current = labelRenderer;

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxDistance = 30;
        controls.minDistance = 3;
        controlsRef.current = controls;

        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 10);
        scene.add(directionalLight);

        // Point marker (sphere at current position)
        const markerGeometry = new THREE.SphereGeometry(0.15, 32, 32);
        const markerMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            emissive: 0x444444
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        scene.add(marker);
        pointMarkerRef.current = marker;

        // Animation loop
        const animate = () => {
            animationIdRef.current = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
            labelRenderer.render(scene, camera);
        };
        animate();

        // Handle resize
        const handleResize = () => {
            if (!containerRef.current) return;
            const width = containerRef.current.clientWidth;
            const height = containerRef.current.clientHeight;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
            labelRenderer.setSize(width, height);
        };
        window.addEventListener('resize', handleResize);

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationIdRef.current);
            renderer.dispose();
            containerRef.current?.removeChild(renderer.domElement);
            containerRef.current?.removeChild(labelRenderer.domElement);
        };
    }, []);

    // ============================================================================
    // Update Grid and Axes
    // ============================================================================

    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return;

        // Remove existing helpers
        scene.children = scene.children.filter(child =>
            !(child instanceof THREE.GridHelper) &&
            !(child instanceof THREE.AxesHelper)
        );

        if (showGrid) {
            const gridHelper = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
            scene.add(gridHelper);
        }

        if (showAxes) {
            const axesHelper = new THREE.AxesHelper(6);
            scene.add(axesHelper);
        }
    }, [showGrid, showAxes]);

    // ============================================================================
    // Update Point Position and Basis Vectors
    // ============================================================================

    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene || !pointMarkerRef.current) return;

        // Update marker position
        pointMarkerRef.current.position.set(position.x, position.y, position.z);

        // Clear existing basis vectors and labels
        Object.values(basisVectorsRef.current).flat().forEach(item => {
            if (item.arrow) scene.remove(item.arrow);
            if (item.label) scene.remove(item.label);
        });
        basisVectorsRef.current = { cartesian: [], cylindrical: [], spherical: [] };

        if (!showBasisVectors) return;

        const origin = new THREE.Vector3(position.x, position.y, position.z);
        const phi = cylindrical.phi;
        const { theta } = spherical;

        // Cartesian basis vectors (position-independent)
        if (coordinateSystem === 'all' || coordinateSystem === 'cartesian') {
            const xArrow = createArrow(origin, new THREE.Vector3(1, 0, 0), 0xff4444, 'x̂');
            const yArrow = createArrow(origin, new THREE.Vector3(0, 1, 0), 0x44ff44, 'ŷ');
            const zArrow = createArrow(origin, new THREE.Vector3(0, 0, 1), 0x4444ff, 'ẑ');

            scene.add(xArrow.arrow, xArrow.label);
            scene.add(yArrow.arrow, yArrow.label);
            scene.add(zArrow.arrow, zArrow.label);

            basisVectorsRef.current.cartesian = [xArrow, yArrow, zArrow];
        }

        // Cylindrical basis vectors (position-dependent on φ)
        if (coordinateSystem === 'all' || coordinateSystem === 'cylindrical') {
            const { rhoHat, phiHat, zHat } = getCylindricalBasisVectors(phi);

            const rhoArrow = createArrow(origin, rhoHat, 0xff8844, 'ρ̂');
            const phiArrowCyl = createArrow(origin, phiHat, 0x88ff44, 'φ̂');
            const zArrowCyl = createArrow(origin, zHat, 0x4488ff, 'ẑ');

            scene.add(rhoArrow.arrow, rhoArrow.label);
            scene.add(phiArrowCyl.arrow, phiArrowCyl.label);
            scene.add(zArrowCyl.arrow, zArrowCyl.label);

            basisVectorsRef.current.cylindrical = [rhoArrow, phiArrowCyl, zArrowCyl];
        }

        // Spherical basis vectors (fully position-dependent)
        if (coordinateSystem === 'all' || coordinateSystem === 'spherical') {
            const { rHat, thetaHat, phiHat } = getSphericalBasisVectors(theta, phi);

            const rArrow = createArrow(origin, rHat, 0xff44ff, 'r̂');
            const thetaArrow = createArrow(origin, thetaHat, 0xffff44, 'θ̂');
            const phiArrowSph = createArrow(origin, phiHat, 0x44ffff, 'φ̂');

            scene.add(rArrow.arrow, rArrow.label);
            scene.add(thetaArrow.arrow, thetaArrow.label);
            scene.add(phiArrowSph.arrow, phiArrowSph.label);

            basisVectorsRef.current.spherical = [rArrow, thetaArrow, phiArrowSph];
        }
    }, [position, cylindrical, spherical, coordinateSystem, showBasisVectors,
        createArrow, getCylindricalBasisVectors, getSphericalBasisVectors]);

    // ============================================================================
    // Update Differential Elements
    // ============================================================================

    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return;

        // Clear existing differential elements
        Object.values(diffElementsRef.current).forEach(elem => {
            if (elem) scene.remove(elem);
        });
        diffElementsRef.current = { cartesian: null, cylindrical: null, spherical: null };

        if (!showDiffElements) return;

        // Cartesian differential element
        if (coordinateSystem === 'all' || coordinateSystem === 'cartesian') {
            const cartDiff = createCartesianDiffElement(position);
            scene.add(cartDiff);
            diffElementsRef.current.cartesian = cartDiff;
        }

        // Cylindrical differential element
        if (coordinateSystem === 'all' || coordinateSystem === 'cylindrical') {
            const cylDiff = createCylindricalDiffElement(position, cylindrical);
            scene.add(cylDiff);
            diffElementsRef.current.cylindrical = cylDiff;
        }

        // Spherical differential element
        if (coordinateSystem === 'all' || coordinateSystem === 'spherical') {
            const sphDiff = createSphericalDiffElement(position, spherical);
            scene.add(sphDiff);
            diffElementsRef.current.spherical = sphDiff;
        }
    }, [position, cylindrical, spherical, coordinateSystem, showDiffElements,
        createCartesianDiffElement, createCylindricalDiffElement, createSphericalDiffElement]);

    // ============================================================================
    // Update Vector Field
    // ============================================================================

    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return;
        generateVectorField(vectorOperator, scene);
    }, [vectorOperator, showVectorField, generateVectorField]);

    // ============================================================================
    // Render UI
    // ============================================================================

    const formatAngle = (rad) => `${(rad * 180 / Math.PI).toFixed(1)}°`;
    const formatNumber = (num) => num.toFixed(3);

    return (
        <div className="app-container">
            {/* 3D Canvas */}
            <div className="canvas-container" ref={containerRef}></div>

            {/* Control Panel */}
            <div className="control-panel">
                <h1 className="panel-title">
                    <span className="icon">⚡</span>
                    EMFT Visualization
                </h1>

                {/* Position Controls */}
                <div className="control-section">
                    <h2 className="section-title">Position (Cartesian)</h2>

                    <div className="slider-group">
                        <label>
                            <span className="coord-label x">x:</span>
                            <input
                                type="range"
                                min="-5"
                                max="5"
                                step="0.1"
                                value={position.x}
                                onChange={(e) => setPosition(p => ({ ...p, x: parseFloat(e.target.value) }))}
                            />
                            <span className="coord-value">{formatNumber(position.x)}</span>
                        </label>
                    </div>

                    <div className="slider-group">
                        <label>
                            <span className="coord-label y">y:</span>
                            <input
                                type="range"
                                min="-5"
                                max="5"
                                step="0.1"
                                value={position.y}
                                onChange={(e) => setPosition(p => ({ ...p, y: parseFloat(e.target.value) }))}
                            />
                            <span className="coord-value">{formatNumber(position.y)}</span>
                        </label>
                    </div>

                    <div className="slider-group">
                        <label>
                            <span className="coord-label z">z:</span>
                            <input
                                type="range"
                                min="-5"
                                max="5"
                                step="0.1"
                                value={position.z}
                                onChange={(e) => setPosition(p => ({ ...p, z: parseFloat(e.target.value) }))}
                            />
                            <span className="coord-value">{formatNumber(position.z)}</span>
                        </label>
                    </div>
                </div>

                {/* Coordinate Display */}
                <div className="control-section">
                    <h2 className="section-title">Coordinate Values</h2>

                    <div className="coord-display cartesian">
                        <h3>Cartesian</h3>
                        <div className="coords">
                            <span>x = {formatNumber(position.x)}</span>
                            <span>y = {formatNumber(position.y)}</span>
                            <span>z = {formatNumber(position.z)}</span>
                        </div>
                    </div>

                    <div className="coord-display cylindrical">
                        <h3>Cylindrical</h3>
                        <div className="coords">
                            <span>ρ = {formatNumber(cylindrical.rho)}</span>
                            <span>φ = {formatAngle(cylindrical.phi)}</span>
                            <span>z = {formatNumber(cylindrical.z)}</span>
                        </div>
                    </div>

                    <div className="coord-display spherical">
                        <h3>Spherical</h3>
                        <div className="coords">
                            <span>r = {formatNumber(spherical.r)}</span>
                            <span>θ = {formatAngle(spherical.theta)}</span>
                            <span>φ = {formatAngle(spherical.phi)}</span>
                        </div>
                    </div>
                </div>

                {/* Visualization Options */}
                <div className="control-section">
                    <h2 className="section-title">Display Options</h2>

                    <div className="select-group">
                        <label>Coordinate System:</label>
                        <select
                            value={coordinateSystem}
                            onChange={(e) => setCoordinateSystem(e.target.value)}
                        >
                            <option value="all">All Systems</option>
                            <option value="cartesian">Cartesian Only</option>
                            <option value="cylindrical">Cylindrical Only</option>
                            <option value="spherical">Spherical Only</option>
                        </select>
                    </div>

                    <div className="checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={showBasisVectors}
                                onChange={(e) => setShowBasisVectors(e.target.checked)}
                            />
                            <span>Show Basis Vectors</span>
                        </label>
                    </div>

                    <div className="checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={showDiffElements}
                                onChange={(e) => setShowDiffElements(e.target.checked)}
                            />
                            <span>Show Differential Elements</span>
                        </label>
                    </div>

                    <div className="checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={showGrid}
                                onChange={(e) => setShowGrid(e.target.checked)}
                            />
                            <span>Show Grid</span>
                        </label>
                    </div>

                    <div className="checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={showAxes}
                                onChange={(e) => setShowAxes(e.target.checked)}
                            />
                            <span>Show Axes</span>
                        </label>
                    </div>
                </div>

                {/* Vector Field Operators */}
                <div className="control-section">
                    <h2 className="section-title">Vector Operators</h2>

                    <div className="checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={showVectorField}
                                onChange={(e) => setShowVectorField(e.target.checked)}
                            />
                            <span>Show Vector Field</span>
                        </label>
                    </div>

                    {showVectorField && (
                        <div className="select-group">
                            <label>Operator:</label>
                            <select
                                value={vectorOperator}
                                onChange={(e) => setVectorOperator(e.target.value)}
                            >
                                <option value="gradient">∇f (Gradient)</option>
                                <option value="divergence">∇·F (Divergence)</option>
                                <option value="curl">∇×F (Curl)</option>
                            </select>
                        </div>
                    )}
                </div>

                {/* Educational Info */}
                <div className="control-section info-section">
                    <h2 className="section-title">📚 Learning Notes</h2>
                    <div className="info-content">
                        <p><strong>Cartesian:</strong> Fixed basis vectors (x̂, ŷ, ẑ)</p>
                        <p><strong>Cylindrical:</strong> ρ̂, φ̂ rotate with azimuthal angle φ</p>
                        <p><strong>Spherical:</strong> All basis vectors depend on θ and φ</p>
                        <hr />
                        <p className="tip">💡 Try moving the point to see how basis vectors transform!</p>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="legend">
                <h3>Basis Vector Colors</h3>
                <div className="legend-items">
                    <div className="legend-group">
                        <span className="legend-title">Cartesian:</span>
                        <span className="legend-item" style={{ color: '#ff4444' }}>x̂</span>
                        <span className="legend-item" style={{ color: '#44ff44' }}>ŷ</span>
                        <span className="legend-item" style={{ color: '#4444ff' }}>ẑ</span>
                    </div>
                    <div className="legend-group">
                        <span className="legend-title">Cylindrical:</span>
                        <span className="legend-item" style={{ color: '#ff8844' }}>ρ̂</span>
                        <span className="legend-item" style={{ color: '#88ff44' }}>φ̂</span>
                        <span className="legend-item" style={{ color: '#4488ff' }}>ẑ</span>
                    </div>
                    <div className="legend-group">
                        <span className="legend-title">Spherical:</span>
                        <span className="legend-item" style={{ color: '#ff44ff' }}>r̂</span>
                        <span className="legend-item" style={{ color: '#ffff44' }}>θ̂</span>
                        <span className="legend-item" style={{ color: '#44ffff' }}>φ̂</span>
                    </div>
                </div>
            </div>

            {/* Controls Help */}
            <div className="controls-help">
                <span>🖱️ Left-drag: Rotate</span>
                <span>🖱️ Right-drag: Pan</span>
                <span>🖱️ Scroll: Zoom</span>
            </div>
        </div>
    );
}

export default App;
