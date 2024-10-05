import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.min.js";
import { OrbitControls } from "//cdn.skypack.dev/three@0.134/examples/jsm/controls/OrbitControls?min";

const textureLoader = new THREE.TextureLoader();
const cubeTextureLoader = new THREE.CubeTextureLoader();

const starsTexture = cubeTextureLoader.load([
    'https://i.imgur.com/gLGNnkp.jpeg',
    'https://i.imgur.com/gLGNnkp.jpeg',
    'https://i.imgur.com/gLGNnkp.jpeg',
    'https://i.imgur.com/gLGNnkp.jpeg',
    'https://i.imgur.com/gLGNnkp.jpeg',
    'https://i.imgur.com/gLGNnkp.jpeg'
]);

const sunTexture = textureLoader.load('https://i.imgur.com/zU5oOjt.jpeg');
const earthTexture = textureLoader.load('https://i.imgur.com/vflkkqF.jpeg');

const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
const orbit = new OrbitControls(camera, renderer.domElement);

camera.position.set(-120, 80, 160);
orbit.update();

scene.background = starsTexture;

const ambientLight = new THREE.AmbientLight(0x333333, 5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 30000, 300);
scene.add(pointLight);

const sunGeo = new THREE.SphereGeometry(30, 30, 30);
const sunMat = new THREE.MeshBasicMaterial({ map: sunTexture });
const sun = new THREE.Mesh(sunGeo, sunMat);
sun.position.set(-120, 0, 0);
scene.add(sun);

const earthGeo = new THREE.SphereGeometry(12, 30, 30);
const earthMat = new THREE.MeshStandardMaterial({ map: earthTexture });
const earth = new THREE.Mesh(earthGeo, earthMat);
earth.cursor = 'pointer';
const earthObj = new THREE.Object3D();
earthObj.add(earth);
earth.position.x = 62;
scene.add(earthObj);

const fieldGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(12, 2),
    new THREE.Vector2(8, 1.5),
    new THREE.Vector2(6, 1),
    new THREE.Vector2(4, 0.5)
], 60);

const fieldMaterial = new THREE.MeshPhongMaterial({
    color: 0x87CEFA,
    emissive: 0x87CEFA,
    emissiveIntensity: 1.5,
    transparent: true,
    opacity: 0.4,
    shininess: 100,
    specular: 0x87CEFA
});

const magneticField = new THREE.Mesh(fieldGeometry, fieldMaterial);
magneticField.scale.set(1.5, 1, 1);
magneticField.rotation.x = Math.PI / 2;
magneticField.position.set(62, 0, 0);
earthObj.add(magneticField);

const particlesCount = 1000;
const particlesGeo = new THREE.BufferGeometry();
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * 16 + 30;
    const x = Math.cos(angle) * radius + sun.position.x;
    const y = (Math.random() - 0.5) * 10;
    const z = Math.sin(angle) * radius;

    posArray[i * 3] = x;
    posArray[i * 3 + 1] = y;
    posArray[i * 3 + 2] = z;
}

particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMat = new THREE.PointsMaterial({
    color: 0xffaa00,
    size: 0.6
});

const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

function animateParticles() {
    const positions = particles.geometry.attributes.position.array;
    for (let i = 0; i < particlesCount * 3; i += 3) {
        positions[i] += (earth.position.x - positions[i]) * 0.002;
        positions[i + 1] += (earth.position.y - positions[i + 1]) * 0.002;
        positions[i + 2] += (earth.position.z - positions[i + 2]) * 0.002;

        const distanceToEarth = Math.sqrt(
            Math.pow(positions[i] - earth.position.x, 2) +
            Math.pow(positions[i + 1] - earth.position.y, 2) +
            Math.pow(positions[i + 2] - earth.position.z, 2)
        );

        if (distanceToEarth < 15) {
            positions[i] += (Math.random() - 0.5) * 5;
            positions[i + 1] += (Math.random() - 0.5) * 5;
            positions[i + 2] += (Math.random() - 0.5) * 5;
        }

        if (Math.abs(positions[i] - earth.position.x) < 5 && distanceToEarth < 8) {
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * 16 + 30;
            positions[i] = Math.cos(angle) * radius + sun.position.x;
            positions[i + 1] = (Math.random() - 0.5) * 10;
            positions[i + 2] = Math.sin(angle) * radius;
        }
    }
    particles.geometry.attributes.position.needsUpdate = true;
}

let infoPopup;
let earthScreenPosition = new THREE.Vector3();

function showInfoPopup() {
    infoPopup.style.display = 'block';
    updateInfoPopupPosition();
}

function hideInfoPopup() {
    infoPopup.style.display = 'none';
}

function updateInfoPopupPosition() {
    earth.getWorldPosition(earthScreenPosition);
    earthScreenPosition.project(camera);
    
    const x = (earthScreenPosition.x * 0.5 + 0.5) * window.innerWidth;
    const y = (- earthScreenPosition.y * 0.5 + 0.5) * window.innerHeight;
    
    infoPopup.style.left = `${x}px`;
    infoPopup.style.top = `${y}px`;
}

function animate() {
    sun.rotateY(0.004);
    earth.rotateY(0.02);
    magneticField.rotation.z += 0.005;

    animateParticles();
    updateInfoPopupPosition();

    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

infoPopup = document.getElementById('info-popup');
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', function(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObject(earth);

    if (intersects.length > 0) {
        showInfoPopup();
    } else if (event.target !== infoPopup) {
        hideInfoPopup();
    }
});