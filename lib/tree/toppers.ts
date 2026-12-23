import * as THREE from "three";
import { TreeTopperShapeId } from "./types";

export interface TopperMaterialSpec {
  id: string;
  hex: string;
  metalness: number;
  roughness: number;
}

function createExtrude(
  shape: THREE.Shape,
  depth = 0.055,
  bevel = 0.022
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

function enableShadows(group: THREE.Object3D): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

export function buildTreeTopper(
  shapeId: TreeTopperShapeId,
  finish: TopperMaterialSpec
): THREE.Group {
  const group = new THREE.Group();

  const mainMat = new THREE.MeshStandardMaterial({
    color: finish.hex,
    emissive: new THREE.Color(finish.hex),
    emissiveIntensity:
      finish.id === "ivory" ? 0.2 : finish.id === "crimson" ? 0.28 : 0.42,
    metalness: finish.metalness,
    roughness: finish.roughness,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: "#E3BE6A",
    emissive: new THREE.Color("#E3BE6A"),
    emissiveIntensity: 0.36,
    metalness: 0.9,
    roughness: 0.16,
  });

  if (shapeId === "star") {
    const starShape = new THREE.Shape();
    const points = 5;
    const outerR = 0.21;
    const innerR = 0.085;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const mesh = new THREE.Mesh(createExtrude(starShape, 0.055, 0.025), mainMat);
    group.add(mesh);
  } else if (shapeId === "unicorn") {
    // Charming sculpted 3D Unicorn head facing slightly forward/right
    const coatMat =
      finish.id === "ivory"
        ? mainMat
        : finish.id === "crimson"
          ? mainMat
          : new THREE.MeshStandardMaterial({
              color: finish.id === "silver" ? "#EEF3F7" : "#F8F3EC",
              roughness: 0.42,
              metalness: 0.08,
            });
    const maneMat = new THREE.MeshStandardMaterial({
      color: finish.id === "silver" ? "#8EB4D9" : "#E598AC",
      roughness: 0.52,
      metalness: 0.08,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: "#1B1E22",
      roughness: 0.12,
      metalness: 0.2,
    });

    // Neck base connecting cleanly to spire
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.072, 0.17, 16),
      coatMat
    );
    neck.position.set(-0.02, -0.09, 0);
    neck.rotation.z = -0.18;
    group.add(neck);

    // Cranium
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), coatMat);
    head.scale.set(1.06, 0.94, 0.88);
    head.position.set(0.0, 0.03, 0);
    group.add(head);

    // Cute tapered muzzle
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), coatMat);
    snout.scale.set(1.38, 0.72, 0.76);
    snout.position.set(0.098, -0.005, 0);
    snout.rotation.z = -0.22;
    group.add(snout);

    // Pointed cute ears
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.078, 10), coatMat);
      ear.position.set(-0.025, 0.128, side * 0.044);
      ear.rotation.z = 0.28;
      ear.rotation.x = side * 0.16;
      group.add(ear);
    });

    // Spiraled golden unicorn horn!
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.024, 0.2, 12),
      goldAccentMat
    );
    horn.position.set(0.068, 0.172, 0);
    horn.rotation.z = -0.58;
    group.add(horn);

    // Tiny decorative horn rings for spiral look
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.021 - t * 0.011, 0.0045, 6, 14),
        mainMat
      );
      ring.position.set(0.036 + t * 0.062, 0.115 + t * 0.095, 0);
      ring.rotation.x = Math.PI / 2;
      ring.rotation.y = 0.58;
      group.add(ring);
    }

    // Pastel flowing mane tufts down the back of the neck
    const manePuffs = [
      { x: -0.068, y: 0.08, s: 0.042 },
      { x: -0.09, y: 0.02, s: 0.046 },
      { x: -0.088, y: -0.048, s: 0.044 },
      { x: -0.072, y: -0.11, s: 0.038 },
    ];
    manePuffs.forEach((p, idx) => {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(p.s, 12, 10),
        idx % 2 === 0 ? maneMat : goldAccentMat
      );
      puff.scale.set(1.15, 0.85, 0.92);
      puff.position.set(p.x, p.y, 0);
      group.add(puff);
    });

    // Glossy eyes on both sides
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), eyeMat);
      eye.position.set(0.056, 0.036, side * 0.068);
      group.add(eye);
    });

    group.position.y = 0.02;
    group.scale.setScalar(1.22);
  } else if (shapeId === "heart") {
    const hShape = new THREE.Shape();
    hShape.moveTo(0, -0.14);
    hShape.bezierCurveTo(0.02, -0.14, 0.19, -0.02, 0.19, 0.09);
    hShape.bezierCurveTo(0.19, 0.19, 0.05, 0.21, 0, 0.11);
    hShape.bezierCurveTo(-0.05, 0.21, -0.19, 0.19, -0.19, 0.09);
    hShape.bezierCurveTo(-0.19, -0.02, -0.02, -0.14, 0, -0.14);
    const mesh = new THREE.Mesh(createExtrude(hShape, 0.065, 0.032), mainMat);
    group.add(mesh);
  } else if (shapeId === "snowflake") {
    const armGeo = new THREE.BoxGeometry(0.034, 0.42, 0.034);
    const tickGeo = new THREE.BoxGeometry(0.022, 0.11, 0.028);
    const tipGeo = new THREE.OctahedronGeometry(0.032, 0);

    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Mesh(armGeo, mainMat);
      arm.rotation.z = (i * Math.PI) / 3;
      group.add(arm);
    }
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const spoke = new THREE.Group();
      spoke.rotation.z = ang;

      const tip = new THREE.Mesh(tipGeo, mainMat);
      tip.position.y = 0.21;
      spoke.add(tip);

      [-1, 1].forEach((side) => {
        const tick = new THREE.Mesh(tickGeo, mainMat);
        tick.position.set(side * 0.042, 0.125, 0);
        tick.rotation.z = side * -0.72;
        spoke.add(tick);
      });
      group.add(spoke);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), goldAccentMat);
    group.add(core);
  } else if (shapeId === "crown") {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.12, 0.11, 24, 1, false),
      mainMat
    );
    band.position.y = -0.05;
    group.add(band);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.018, 10, 28), mainMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.105;
    group.add(rim);

    const rubyMat = new THREE.MeshStandardMaterial({
      color: "#C42535",
      emissive: new THREE.Color("#88121E"),
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.2,
    });
    const pointCount = 5;
    for (let i = 0; i < pointCount; i++) {
      const ang = (i / pointCount) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 10), mainMat);
      spike.position.set(Math.cos(ang) * 0.132, 0.075, Math.sin(ang) * 0.132);
      spike.rotation.z = -Math.cos(ang) * 0.2;
      spike.rotation.x = Math.sin(ang) * 0.2;
      group.add(spike);

      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), mainMat);
      pearl.position.set(Math.cos(ang) * 0.15, 0.16, Math.sin(ang) * 0.15);
      group.add(pearl);

      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), rubyMat);
      gem.position.set(Math.cos(ang) * 0.136, -0.045, Math.sin(ang) * 0.136);
      group.add(gem);
    }
  } else if (shapeId === "moon") {
    // Smooth, authentic crescent moon constructed from exact intersecting outer & inner arcs
    const mShape = new THREE.Shape();
    const outerR = 0.21;
    const innerR = 0.165;
    const offsetX = 0.095; // hollow opens to the +X side
    // Exact circle-circle intersection X coordinate
    const ix = (outerR * outerR - innerR * innerR + offsetX * offsetX) / (2 * offsetX);
    const iy = Math.sqrt(Math.max(0.0001, outerR * outerR - ix * ix));
    const outerAng = Math.atan2(iy, ix);
    const innerAng = Math.atan2(iy, ix - offsetX);

    // Outer arc (CCW from bottom tip around left/back to top tip)
    mShape.absarc(0, 0, outerR, -outerAng, outerAng, false);
    // Inner arc (CW from top tip back down along smooth concave inner curve to bottom tip)
    mShape.absarc(offsetX, 0, innerR, innerAng, -innerAng, true);
    mShape.closePath();

    const moonMesh = new THREE.Mesh(createExtrude(mShape, 0.055, 0.022), mainMat);
    moonMesh.rotation.z = -0.35;
    group.add(moonMesh);

    // Tiny companion star nestled cleanly inside the open crescent hollow
    const miniStar = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.064 : 0.026;
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) miniStar.moveTo(x, y);
      else miniStar.lineTo(x, y);
    }
    miniStar.closePath();
    const starAccent = new THREE.Mesh(
      createExtrude(miniStar, 0.028, 0.011),
      goldAccentMat
    );
    starAccent.position.set(0.065, 0.04, 0.008);
    group.add(starAccent);
  } else if (shapeId === "bow") {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 14), mainMat);
    knot.scale.set(0.95, 0.88, 0.82);
    group.add(knot);

    [-1, 1].forEach((side) => {
      const loop = new THREE.Mesh(
        new THREE.TorusGeometry(0.105, 0.034, 14, 24),
        mainMat
      );
      loop.position.set(side * 0.125, 0.02, 0);
      loop.scale.set(1.08, 0.76, 0.55);
      loop.rotation.z = side * -0.22;
      group.add(loop);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.2, 0.026), mainMat);
      tail.position.set(side * 0.072, -0.125, -0.008);
      tail.rotation.z = side * 0.36;
      group.add(tail);
    });
  } else if (shapeId === "angel") {
    // Graceful minimal holiday angel with glowing halo & swept wings
    const gown = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.26, 20), mainMat);
    gown.position.y = -0.055;
    group.add(gown);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 14), mainMat);
    head.position.y = 0.11;
    group.add(head);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.011, 10, 24),
      goldAccentMat
    );
    halo.rotation.x = Math.PI / 2 - 0.18;
    halo.position.y = 0.195;
    group.add(halo);

    [-1, 1].forEach((side) => {
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0);
      wingShape.bezierCurveTo(side * 0.12, 0.14, side * 0.24, 0.06, side * 0.18, -0.09);
      wingShape.bezierCurveTo(side * 0.12, -0.04, side * 0.04, -0.02, 0, -0.06);
      const wing = new THREE.Mesh(createExtrude(wingShape, 0.02, 0.008), mainMat);
      wing.position.set(side * 0.085, 0.03, -0.035);
      wing.rotation.y = side * -0.25;
      group.add(wing);
    });
  }

  enableShadows(group);
  return group;
}
