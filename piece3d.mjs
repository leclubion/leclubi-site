// Pièce 3D en temps réel (three.js) : le modèle de pièce fait dans Blender (jetons3d/piece.glb),
// l'illustration du jeton et le dos de sa collection en textures, un métal de la couleur de la rareté.
// Un seul rendu WebGL pour tout le site : la toile se déplace d'une page à l'autre. Pause hors écran et onglet caché.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

let tourne = false, rendu, scene, camera, pivot, modele, matFace, matDos, matMetal, matPerles, hote = null, vu = true, horloge = new THREE.Clock(), angle = 0, enCours = null;
const textures = new Map();

function preparer() {
  if (rendu) return;
  rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.25;
  rendu.domElement.className = 'p3d-toile';
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(rendu);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.55, 4.9); camera.lookAt(0, 0, 0);
  const cle = new THREE.DirectionalLight(0xfff3e4, 1.6); cle.position.set(-3, 3, 4); scene.add(cle);
  const contre = new THREE.DirectionalLight(0xffd9b0, 0.9); contre.position.set(2, 1, -4); scene.add(contre);
  pivot = new THREE.Group(); scene.add(pivot);
  matMetal = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.24, envMapIntensity: 1.8 });
  matPerles = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16, envMapIntensity: 2 });
  const emaille = () => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.08, emissive: 0xffffff, emissiveIntensity: 0.18, bumpScale: 0.6 });
  matFace = emaille(); matDos = emaille();
  document.addEventListener('visibilitychange', boucle);
}
function chargerModele() {
  if (!modele) modele = new GLTFLoader().loadAsync('jetons3d/piece.glb').then(g => {
    const m = g.scene;
    m.traverse(o => {
      if (!o.isMesh) return;
      const n = (o.material && o.material.name) || o.name;
      o.material = /face/.test(n) ? matFace : /dos/.test(n) ? matDos : /perle/.test(n) ? matPerles : matMetal;
    });
    m.rotation.x = Math.PI / 2;   // la pièce debout, face vers la caméra
    pivot.add(m);
    return m;
  });
  return modele;
}
function texture(url, gris) {
  const k = url + (gris ? '#gris' : '');
  if (!textures.has(k)) textures.set(k, new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d');
      if (gris) x.filter = 'grayscale(1) brightness(.55)';
      x.drawImage(im, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false;   // UV du modèle glTF
      ok(t);
    };
    im.onerror = ko; im.src = url;
  }));
  return textures.get(k);
}
function taille() {
  if (!hote) return;
  const r = hote.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  rendu.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
const obs = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(e => { vu = e.some(x => x.isIntersecting); boucle(); }) : null;
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(taille) : null;
function boucle() {
  if (!rendu) return;
  const actif = hote && hote.isConnected && vu && !document.hidden;
  if (actif && !tourne) { tourne = true; horloge.getDelta(); rendu.setAnimationLoop(image); }
  if (!actif && tourne) { tourne = false; rendu.setAnimationLoop(null); }
}
function image() {
  if (!hote || !hote.isConnected) { tourne = false; rendu.setAnimationLoop(null); return; }
  const dt = Math.min(horloge.getDelta(), 0.05);
  angle += dt * 0.9;
  pivot.rotation.y = angle;
  pivot.position.y = Math.sin(angle * 1.3) * 0.05;
  rendu.render(scene, camera);
}
// o = {face, dos, couleur:'#rrggbb', gris:bool}
export async function monter(el, o) {
  preparer();
  const id = Symbol(); enCours = id;
  if (obs && hote) obs.unobserve(hote); if (ro && hote) ro.unobserve(hote);
  hote = el;
  const [tf, td] = await Promise.all([texture(o.face, o.gris), texture(o.dos, false), chargerModele()]);
  if (enCours !== id || !el.isConnected) return;
  matFace.map = tf; matFace.emissiveMap = tf; matFace.bumpMap = tf; matFace.needsUpdate = true;
  matDos.map = td; matDos.emissiveMap = td; matDos.bumpMap = td; matDos.needsUpdate = true;
  const c = new THREE.Color(o.gris ? '#7b7f86' : (o.couleur || '#c3c8d0'));
  c.lerp(new THREE.Color('#ffffff'), 0.22);
  matMetal.color.copy(c); matPerles.color.copy(c).lerp(new THREE.Color('#ffffff'), 0.35);
  el.appendChild(rendu.domElement); el.classList.add('p3d-pret');
  taille(); if (obs) obs.observe(el); if (ro) ro.observe(el);
  rendu.render(scene, camera); boucle();
}
