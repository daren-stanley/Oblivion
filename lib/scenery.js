// Oblivion Phase 1: Solar system backdrop with war-ravaged Earth, Moon, Sun & debris.
import * as THREE from 'three';

function makeWarRavagedEarthTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');

  // Desolate ash-ocean & slate continents
  g.fillStyle = '#1b2430';
  g.fillRect(0, 0, c.width, c.height);

  // Scorched landmasses
  const patches = [
    [95, 85, 65, 34, '#3a3432'],
    [130, 155, 52, 46, '#332d2b'],
    [285, 92, 92, 42, '#3d3531'],
    [340, 165, 68, 38, '#2f2b2a'],
    [455, 118, 48, 36, '#393230'],
  ];
  for (const [x, y, rx, ry, col] of patches) {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
    g.fill();
  }

  // Glowing magma fractures & war scars
  g.strokeStyle = '#ff5a1f';
  g.lineWidth = 2.2;
  const scars = [
    [[60, 90], [115, 108], [160, 145], [142, 185]],
    [[230, 88], [295, 104], [365, 96], [420, 125]],
    [[290, 145], [345, 175], [395, 195]],
  ];
  for (const path of scars) {
    g.beginPath();
    path.forEach(([x, y], idx) => (idx === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
    g.stroke();
  }

  // Thick dust/ash cloud bands
  g.fillStyle = 'rgba(150, 118, 98, 0.28)';
  for (let y = 24; y < c.height; y += 34) {
    g.fillRect(0, y, c.width, 10 + (y % 7));
  }

  return new THREE.CanvasTexture(c);
}

// The sky follows the camera and is far bigger than the battle, so ships and the player
// can never reach the planet. Positions below are in sky units.
export const SKY_SCALE = 20;

export function buildSolarSystemScenery(scene) {
  const group = new THREE.Group();
  group.scale.setScalar(SKY_SCALE);

  // Sun glow sprite in deep background
  const sunCanvas = document.createElement('canvas');
  sunCanvas.width = sunCanvas.height = 128;
  const sg = sunCanvas.getContext('2d');
  const sr = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
  sr.addColorStop(0, 'rgba(255,248,220,1)');
  sr.addColorStop(0.25, 'rgba(255,198,110,0.85)');
  sr.addColorStop(0.65, 'rgba(255,110,40,0.22)');
  sr.addColorStop(1, 'rgba(255,80,20,0)');
  sg.fillStyle = sr;
  sg.fillRect(0, 0, 128, 128);
  const sun = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(sunCanvas),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sun.position.set(130, 48, -155);
  sun.scale.setScalar(56);
  group.add(sun);

  // War-ravaged Earth below/behind the orbital station
  const earthTex = makeWarRavagedEarthTexture();
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(34, 40, 28),
    new THREE.MeshStandardMaterial({
      map: earthTex,
      color: 0x7d7d7d, // dimmed so ships stand out against it
      emissive: new THREE.Color(0x5a1c08),
      emissiveMap: earthTex,
      emissiveIntensity: 0.45,
      roughness: 0.92,
      metalness: 0.05,
    })
  );
  earth.position.set(-18, -36, -68);
  group.add(earth);

  // Faint rust/ash atmosphere halo
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(35.4, 32, 24),
    new THREE.MeshBasicMaterial({
      color: 0xc96a3b,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  atmo.position.copy(earth.position);
  group.add(atmo);

  // Orbital debris belt around Earth
  const debrisCount = 420;
  const dPos = new Float32Array(debrisCount * 3);
  for (let i = 0; i < debrisCount; i++) {
    const angle = (i / debrisCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
    const radius = 40 + (Math.random() - 0.5) * 7;
    dPos[i * 3] = earth.position.x + Math.cos(angle) * radius;
    dPos[i * 3 + 1] = earth.position.y + (Math.random() - 0.5) * 4.5;
    dPos[i * 3 + 2] = earth.position.z + Math.sin(angle) * radius;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  group.add(
    new THREE.Points(
      dGeo,
      new THREE.PointsMaterial({ color: 0x9aa5b1, size: 0.75 * SKY_SCALE, transparent: true, opacity: 0.65 })
    )
  );

  // Moon
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(7.2, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0x7c7f85, roughness: 0.95 })
  );
  moon.position.set(66, 22, -118);
  group.add(moon);

  // Everything here is beyond the fog, which is tuned for the battle
  group.traverse((o) => { if (o.material) { o.material.fog = false; o.frustumCulled = false; } });
  scene.add(group);

  return {
    group,
    follow(camera, yaw) {
      group.position.copy(camera.position);
      group.rotation.y = yaw; // Recenter turns the battle, so the sky turns with it
    },
    update(dt) {
      earth.rotation.y += dt * 0.015;
      moon.rotation.y += dt * 0.008;
    },
  };
}
