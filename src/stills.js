// Off-screen renderer that turns the procedural cars into still images.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCar } from './car-model.js';
import { plaster } from './art.js';

let ctx = null;
function setup() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*2.2+0.05,0.,1.); gl_FragColor = vec4(mix(bottom, top, pow(h,0.8)),1.);' + String.fromCharCode(10) + '#include <tonemapping_fragment>' + String.fromCharCode(10) + '#include <colorspace_fragment>' + String.fromCharCode(10) + '}',
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), skyMat));
  const gt = new THREE.CanvasTexture(plaster('#ffffff', 512, true));
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping;
  gt.repeat.set(30, 30);
  gt.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(140, 64), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  scene.fog = new THREE.Fog('#fff', 14, 70);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b8a48f', 0.9));
  const sun = new THREE.DirectionalLight('#fff', 2.4);
  sun.position.set(6, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
  ctx = { renderer, scene, skyMat, ground, sun, camera, models: new Map() };
  return ctx;
}

/** Render `car` from camera `pos` looking at `at`; returns a JPEG data URL. */
export function still(car, w, h, pos, at, fov = 38) {
  const c = ctx ?? setup();
  c.models.forEach((m) => (m.visible = false));
  if (!c.models.has(car.id)) {
    const m = buildCar(car.body);
    c.models.set(car.id, m);
    c.scene.add(m);
  }
  c.models.get(car.id).visible = true;
  c.skyMat.uniforms.top.value.set(car.scene.sky[0]);
  c.skyMat.uniforms.bottom.value.set(car.scene.fog);
  c.scene.fog.color.set(car.scene.fog);
  c.ground.material.color.set(car.scene.ground);
  c.sun.color.set(car.scene.light);
  c.renderer.setSize(w, h, false);
  c.camera.aspect = w / h;
  c.camera.fov = fov;
  c.camera.updateProjectionMatrix();
  c.camera.position.set(...pos);
  c.camera.lookAt(...at);
  c.renderer.render(c.scene, c.camera);
  return c.renderer.domElement.toDataURL('image/jpeg', 0.86);
}
