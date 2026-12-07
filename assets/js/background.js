import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Background container
const container = document.getElementById("three-background");

// Initialize scene
const scene = new THREE.Scene();

// Initialize camera
const camera = new THREE.PerspectiveCamera(
    18,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

// Default camera position
const baseCameraX = 0;
const baseCameraY = 1.1;
const baseCameraZ = 2.5;

// Fixed camera focal point
const focus = new THREE.Vector3(0, 1.1, 0);

camera.position.set(baseCameraX, baseCameraY, baseCameraZ);
camera.lookAt(focus);

// Initialize renderer
const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);

container.appendChild(renderer.domElement);

// Wireframe material
const material = new THREE.MeshBasicMaterial({
    color: 0x4488ff,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
    depthWrite: false
});

// Initialize mesh loader
const loader = new GLTFLoader();

let head = null;

// Load exported mesh
loader.load(
    new URL("../models/WebsiteBackground.glb", import.meta.url).href,

    function (gltf) {

        const model = gltf.scene;

        // Replace original mesh materials
        model.traverse(function (child) {
            if (child.isMesh) {
                child.material = material;
            }
        });

        // Calculate mesh dimensions
        const bounds = new THREE.Box3().setFromObject(model);

        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());

        // Center mesh around origin
        const centeredModel = new THREE.Group();

        centeredModel.add(model);
        centeredModel.position.sub(center);

        head = new THREE.Group();
        head.add(centeredModel);

        // Normalize mesh dimensions
        const maxDimension = Math.max(
            size.x,
            size.y,
            size.z
        );

        head.scale.setScalar(2.8 / maxDimension);

        scene.add(head);

        console.log("Head mesh successfully loaded.");
    },

    undefined,

    function (error) {
        console.error("Failed to load head mesh:", error);
    }
);

// Mouse position
let mouseX = 0;
let mouseY = 0;

window.addEventListener("mousemove", function (event) {

    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

    console.log("Mouse:", mouseX, mouseY);
});

// Camera movement settings
const sensitivityX = 0.35;
const sensitivityY = 0.20;
const smoothing = 0.05;

// Accessibility settings
const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

// Animation loop
function animate() {

    requestAnimationFrame(animate);

    camera.position.x = mouseX * 1.5;
    camera.position.y = 1.1 + mouseY * 1.0;
    camera.position.z = 2.5;

    camera.lookAt(0, 1.1, 0);

    renderer.render(scene, camera);
}

animate();

// Handle browser resizing
window.addEventListener("resize", function () {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});