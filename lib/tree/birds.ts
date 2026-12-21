import * as THREE from "three";

export interface BirdPalette {
  crown: string;
  back: string;
  breast: string;
  belly: string;
  wing: string;
  wingAccent: string;
  mask: string;
  beak: string;
}

export const SLATE_WINTER_TIT: BirdPalette = {
  crown: "#4A6A7D",
  back: "#58788C",
  breast: "#F2EFE8",
  belly: "#E7E3DA",
  wing: "#3C5566",
  wingAccent: "#CBD7DF",
  mask: "#222A30",
  beak: "#262B2E",
};

export const WINTER_ROBIN_FINCH: BirdPalette = {
  crown: "#5E5142",
  back: "#6B5B4A",
  breast: "#C64835",
  belly: "#EFE8DC",
  wing: "#473D33",
  wingAccent: "#D8C5A8",
  mask: "#3A312A",
  beak: "#332C26",
};

export const GOLDEN_CRESTED_FINCH: BirdPalette = {
  crown: "#C89548",
  back: "#B07F45",
  breast: "#E6B94E",
  belly: "#F6EFE0",
  wing: "#3E3832",
  wingAccent: "#F0CF6B",
  mask: "#24201D",
  beak: "#2D2926",
};

export interface ArticulatedBird {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headPivot: THREE.Group;
  beakPivot: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  tailPivot: THREE.Group;
  legsGroup: THREE.Group;
  materials: THREE.Material[];
}

export function buildRealisticSongbird(
  palette: BirdPalette,
  scale = 1,
  hasCrest = false
): ArticulatedBird {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scale);
  root.add(bodyGroup);

  const matBack = new THREE.MeshStandardMaterial({
    color: palette.back,
    roughness: 0.78,
    metalness: 0.04,
  });
  const matCrown = new THREE.MeshStandardMaterial({
    color: palette.crown,
    roughness: 0.76,
    metalness: 0.04,
  });
  const matBreast = new THREE.MeshStandardMaterial({
    color: palette.breast,
    roughness: 0.82,
    metalness: 0.02,
  });
  const matBelly = new THREE.MeshStandardMaterial({
    color: palette.belly,
    roughness: 0.85,
    metalness: 0.02,
  });
  const matWing = new THREE.MeshStandardMaterial({
    color: palette.wing,
    roughness: 0.72,
    metalness: 0.06,
  });
  const matWingAccent = new THREE.MeshStandardMaterial({
    color: palette.wingAccent,
    roughness: 0.74,
    metalness: 0.04,
  });
  const matMask = new THREE.MeshStandardMaterial({
    color: palette.mask,
    roughness: 0.65,
    metalness: 0.05,
  });
  const matBeak = new THREE.MeshStandardMaterial({
    color: palette.beak,
    roughness: 0.35,
    metalness: 0.15,
  });
  const matEye = new THREE.MeshStandardMaterial({
    color: "#121518",
    roughness: 0.08,
    metalness: 0.25,
  });
  const matEyeGleam = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const matLeg = new THREE.MeshStandardMaterial({
    color: "#3B342E",
    roughness: 0.6,
    metalness: 0.05,
  });

  // 1. Torso (streamlined oval songbird body facing +Z)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), matBack);
  torso.scale.set(0.86, 0.92, 1.38);
  torso.position.set(0, 0.092, 0);
  torso.rotation.x = -0.18;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Plump rounded breast & soft belly
  const breast = new THREE.Mesh(
    new THREE.SphereGeometry(0.064, 16, 14),
    matBreast
  );
  breast.scale.set(0.84, 0.88, 1.15);
  breast.position.set(0, 0.084, 0.024);
  breast.castShadow = true;
  bodyGroup.add(breast);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), matBelly);
  belly.scale.set(0.78, 0.72, 1.1);
  belly.position.set(0, 0.064, -0.014);
  bodyGroup.add(belly);

  // 2. Articulated Head Pivot (for snappy realistic avian head turns)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.145, 0.064);
  bodyGroup.add(headPivot);

  // Cranium
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 16, 14),
    matCrown
  );
  cranium.scale.set(0.92, 0.94, 1.06);
  cranium.position.set(0, 0.018, 0.008);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Sleek swept crown crest for species like the Golden Crested Finch
  if (hasCrest) {
    const crest = new THREE.Mesh(
      new THREE.ConeGeometry(0.018, 0.068, 7),
      matCrown
    );
    crest.position.set(0, 0.064, -0.012);
    crest.rotation.x = -0.68;
    crest.castShadow = true;
    headPivot.add(crest);
  }

  // Soft pale cheek patches
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 10),
      matBelly
    );
    cheek.scale.set(0.55, 0.85, 1.05);
    cheek.position.set(side * 0.032, 0.008, 0.014);
    headPivot.add(cheek);

    // Subtle dark eye-stripe mask
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.013, 0.044),
      matMask
    );
    stripe.position.set(side * 0.038, 0.022, 0.022);
    headPivot.add(stripe);

    // Glossy dark eye + white catchlight
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 10), matEye);
    eye.position.set(side * 0.038, 0.024, 0.028);
    headPivot.add(eye);

    const gleam = new THREE.Mesh(
      new THREE.SphereGeometry(0.0032, 6, 6),
      matEyeGleam
    );
    gleam.position.set(side * 0.043, 0.027, 0.033);
    headPivot.add(gleam);
  });

  // Throat bib
  const bib = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), matMask);
  bib.scale.set(0.85, 0.72, 0.82);
  bib.position.set(0, -0.008, 0.028);
  headPivot.add(bib);

  // Sharp tapered songbird beak (upper + articulated lower mandible for chirping)
  const upperBeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.012, 0.056, 7),
    matBeak
  );
  upperBeak.rotation.x = Math.PI / 2 + 0.08;
  upperBeak.position.set(0, 0.016, 0.072);
  headPivot.add(upperBeak);

  const beakPivot = new THREE.Group();
  beakPivot.position.set(0, 0.011, 0.046);
  headPivot.add(beakPivot);

  const lowerBeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.0085, 0.044, 6),
    matBeak
  );
  lowerBeak.rotation.x = Math.PI / 2 - 0.04;
  lowerBeak.position.set(0, -0.001, 0.02);
  beakPivot.add(lowerBeak);

  // 3. Sculpted Multi-Feather Airfoil Wings (Left & Right)
  const buildWing = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.052, 0.106, 0.012);

    // Shoulder covert
    const covert = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 10, 10),
      matWing
    );
    covert.scale.set(1.45, 0.34, 1.35);
    covert.position.set(side * 0.048, 0, -0.012);
    covert.castShadow = true;
    pivot.add(covert);

    // Pale wingbar feather stripe
    const wingbar = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.009, 0.018),
      matWingAccent
    );
    wingbar.position.set(side * 0.068, 0.005, -0.014);
    wingbar.rotation.y = side * -0.18;
    pivot.add(wingbar);

    // Outer primary flight feathers (tapered aerodynamic blades)
    const primaryGeo = new THREE.BoxGeometry(0.115, 0.007, 0.024);
    for (let f = 0; f < 4; f++) {
      const feather = new THREE.Mesh(primaryGeo, matWing);
      const frac = f / 3;
      feather.scale.set(1.12 - frac * 0.24, 1, 0.95 - frac * 0.15);
      feather.position.set(
        side * (0.115 - frac * 0.015),
        -0.002 * f,
        -0.01 - frac * 0.038
      );
      feather.rotation.y = side * (-0.12 - frac * 0.22);
      feather.castShadow = true;
      pivot.add(feather);
    }

    return pivot;
  };

  const leftWingPivot = buildWing(1);
  const rightWingPivot = buildWing(-1);
  bodyGroup.add(leftWingPivot);
  bodyGroup.add(rightWingPivot);

  // 4. Slender Fanned Tail Feathers
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.088, -0.075);
  bodyGroup.add(tailPivot);

  const tailGeo = new THREE.BoxGeometry(0.02, 0.006, 0.145);
  [-0.14, 0, 0.14].forEach((spread, idx) => {
    const feather = new THREE.Mesh(
      tailGeo,
      idx === 1 ? matWing : matBack
    );
    feather.position.set(spread * 0.08, -0.012, -0.068);
    feather.rotation.y = -spread;
    feather.rotation.x = 0.24;
    feather.castShadow = true;
    tailPivot.add(feather);
  });

  // 5. Delicate Perched Legs & Gripping Toes
  const legsGroup = new THREE.Group();
  bodyGroup.add(legsGroup);

  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0045, 0.0038, 0.068, 6),
      matLeg
    );
    leg.position.set(side * 0.022, 0.034, 0.004);
    leg.rotation.x = -0.15;
    legsGroup.add(leg);

    // 3 forward toes + 1 rear gripping hallux
    [-0.35, 0, 0.35].forEach((toeAng) => {
      const toe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0024, 0.0018, 0.026, 5),
        matLeg
      );
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = toeAng;
      toe.position.set(
        side * 0.022 + Math.sin(toeAng) * 0.006,
        0.003,
        0.018
      );
      legsGroup.add(toe);
    });
    const backToe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0024, 0.0018, 0.02, 5),
      matLeg
    );
    backToe.rotation.x = Math.PI / 2;
    backToe.position.set(side * 0.022, 0.003, -0.004);
    legsGroup.add(backToe);
  });

  const materials: THREE.Material[] = [
    matBack,
    matCrown,
    matBreast,
    matBelly,
    matWing,
    matWingAccent,
    matMask,
    matBeak,
    matEye,
    matEyeGleam,
    matLeg,
  ];

  return {
    root,
    bodyGroup,
    headPivot,
    beakPivot,
    leftWingPivot,
    rightWingPivot,
    tailPivot,
    legsGroup,
    materials,
  };
}

function setBirdOpacity(bird: ArticulatedBird, alpha: number): void {
  const clamped = THREE.MathUtils.clamp(alpha, 0, 1);
  if (clamped <= 0.01) {
    bird.root.visible = false;
    return;
  }
  bird.root.visible = true;
  const needsFade = clamped < 0.99;
  for (let i = 0; i < bird.materials.length; i++) {
    const m = bird.materials[i];
    if (m.transparent !== needsFade) {
      m.transparent = needsFade;
      m.needsUpdate = true;
    }
    m.opacity = clamped;
  }
}

export interface FloorBranchRig {
  group: THREE.Group;
  perchPoints: THREE.Vector3[];
}

/**
 * Builds a thick, heavy rustic fallen wooden branch resting naturally on the plinth floor near the tree.
 * Includes a gnarled fork, warm cut-wood end grain, subtle frost dusting, and 2 bird perch spots.
 */
export function buildHeavyFloorBranch(): FloorBranchRig {
  const group = new THREE.Group();
  // Positioned naturally on the left-front side of the plinth, clear of inner gift ring
  group.position.set(-1.38, 0, 0.88);
  group.rotation.y = 0.42;

  const heavyBarkMat = new THREE.MeshStandardMaterial({
    color: "#433123",
    roughness: 0.93,
    metalness: 0.02,
  });
  const darkBarkMat = new THREE.MeshStandardMaterial({
    color: "#332419",
    roughness: 0.95,
    metalness: 0.02,
  });
  const endGrainMat = new THREE.MeshStandardMaterial({
    color: "#B7966F",
    roughness: 0.86,
    metalness: 0.02,
  });
  const snowDustMat = new THREE.MeshStandardMaterial({
    color: "#F5F0E6",
    roughness: 0.78,
    metalness: 0.02,
  });

  // Heavy main log resting firmly on y = 0
  const mainPoints = [
    new THREE.Vector3(-0.72, 0.11, 0.06),
    new THREE.Vector3(-0.32, 0.12, -0.02),
    new THREE.Vector3(0.14, 0.105, -0.06),
    new THREE.Vector3(0.56, 0.095, 0.02),
    new THREE.Vector3(0.86, 0.11, 0.1),
  ];
  const mainCurve = new THREE.CatmullRomCurve3(mainPoints);
  const mainGeo = new THREE.TubeGeometry(mainCurve, 32, 0.115, 14, false);

  // Subtle organic taper and gnarled bark unevenness
  const posAttr = mainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const t = THREE.MathUtils.clamp((x + 0.72) / 1.58, 0, 1);
    const center = mainCurve.getPoint(t);
    const taper = 1.16 - t * 0.34;
    const knurl = 1 + Math.sin(x * 11 + posAttr.getY(i) * 18) * 0.055;
    const s = taper * knurl;
    posAttr.setXYZ(
      i,
      center.x + (posAttr.getX(i) - center.x) * s,
      Math.max(0.004, center.y + (posAttr.getY(i) - center.y) * s),
      center.z + (posAttr.getZ(i) - center.z) * s
    );
  }
  mainGeo.computeVertexNormals();
  const mainLog = new THREE.Mesh(mainGeo, heavyBarkMat);
  mainLog.castShadow = true;
  mainLog.receiveShadow = true;
  group.add(mainLog);

  // Warm cut-wood end caps on both ends of the heavy branch
  const startCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.02, 14),
    endGrainMat
  );
  startCap.position.copy(mainPoints[0]);
  startCap.rotation.z = Math.PI / 2;
  startCap.rotation.y = 0.2;
  group.add(startCap);

  const endCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.02, 12),
    endGrainMat
  );
  endCap.position.copy(mainPoints[mainPoints.length - 1]);
  endCap.rotation.z = Math.PI / 2;
  endCap.rotation.y = -0.18;
  group.add(endCap);

  // Thick gnarled side limb rising slightly upward (great bird perch!)
  const forkPoints = [
    new THREE.Vector3(-0.08, 0.12, -0.04),
    new THREE.Vector3(0.08, 0.24, -0.22),
    new THREE.Vector3(0.28, 0.34, -0.34),
    new THREE.Vector3(0.46, 0.41, -0.38),
  ];
  const forkCurve = new THREE.CatmullRomCurve3(forkPoints);
  const forkGeo = new THREE.TubeGeometry(forkCurve, 20, 0.062, 10, false);
  const fPos = forkGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    const t = THREE.MathUtils.clamp((x + 0.08) / 0.54, 0, 1);
    const c = forkCurve.getPoint(t);
    const s = 1.05 - t * 0.52;
    fPos.setXYZ(
      i,
      c.x + (fPos.getX(i) - c.x) * s,
      c.y + (fPos.getY(i) - c.y) * s,
      c.z + (fPos.getZ(i) - c.z) * s
    );
  }
  forkGeo.computeVertexNormals();
  const forkMesh = new THREE.Mesh(forkGeo, darkBarkMat);
  forkMesh.castShadow = true;
  forkMesh.receiveShadow = true;
  group.add(forkMesh);

  // Smaller broken stub on the opposite side for realism
  const stubCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 0.13, 0.02),
    new THREE.Vector3(-0.52, 0.22, 0.18),
    new THREE.Vector3(-0.6, 0.26, 0.28),
  ]);
  const stubMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stubCurve, 10, 0.032, 8, false),
    darkBarkMat
  );
  stubMesh.castShadow = true;
  group.add(stubMesh);

  // Soft, fluffy snow pillows draped naturally over the upper ridge of the heavy wood
  const createBranchSnowPillow = (
    center: THREE.Vector3,
    sx: number,
    sy: number,
    sz: number,
    seed: number
  ) => {
    const groupPillow = new THREE.Group();
    groupPillow.position.copy(center);
    const puffGeo = new THREE.SphereGeometry(1, 14, 10);
    const pAttr = puffGeo.attributes.position;
    for (let i = 0; i < pAttr.count; i++) {
      const px = pAttr.getX(i);
      const py = pAttr.getY(i);
      const pz = pAttr.getZ(i);
      const lump =
        1 +
        Math.sin(px * 4.2 + seed) * 0.14 +
        Math.cos(pz * 3.8 + seed * 1.7) * 0.12;
      // Flatten underside softly so pillow hugs the curved bark naturally
      const ySculpt = py < 0 ? py * 0.42 : py * 1.05;
      pAttr.setXYZ(i, px * sx * lump, ySculpt * sy * lump, pz * sz * lump);
    }
    puffGeo.computeVertexNormals();
    const pillow = new THREE.Mesh(puffGeo, snowDustMat);
    pillow.castShadow = true;
    pillow.receiveShadow = true;
    groupPillow.add(pillow);
    return groupPillow;
  };

  group.add(
    createBranchSnowPillow(new THREE.Vector3(-0.34, 0.215, -0.01), 0.18, 0.055, 0.088, 1.1)
  );
  group.add(
    createBranchSnowPillow(new THREE.Vector3(0.32, 0.19, -0.005), 0.2, 0.052, 0.082, 2.7)
  );
  group.add(
    createBranchSnowPillow(new THREE.Vector3(0.18, 0.34, -0.29), 0.12, 0.042, 0.058, 4.3)
  );
  group.add(
    createBranchSnowPillow(new THREE.Vector3(-0.5, 0.23, 0.16), 0.075, 0.032, 0.042, 5.9)
  );

  // Soft snow collar hugging the base of the log where it rests on the floor
  group.add(
    createBranchSnowPillow(new THREE.Vector3(0.08, 0.032, 0.06), 0.42, 0.05, 0.16, 7.2)
  );

  group.updateMatrixWorld(true);

  // Raise bird perch points cleanly on top of clear wood bark so feet never clip into the wood or snow
  const perchA = new THREE.Vector3(-0.08, 0.242, -0.045).applyMatrix4(group.matrixWorld);
  const perchB = new THREE.Vector3(0.41, 0.435, -0.37).applyMatrix4(group.matrixWorld);
  const perchC = new THREE.Vector3(-0.54, 0.268, 0.21).applyMatrix4(group.matrixWorld);
  const perchD = new THREE.Vector3(0.66, 0.198, 0.06).applyMatrix4(group.matrixWorld);

  return {
    group,
    perchPoints: [perchA, perchB, perchC, perchD],
  };
}

export interface WinterBranchRig {
  group: THREE.Group;
  localPerchPoints: THREE.Vector3[];
  worldPerchPoints: THREE.Vector3[];
}

/**
 * Builds an artistic 3D winter twig/branch anchored to the camera's lower-right viewport edge,
 * so it stays fixed in the lower-right foreground even as the user orbits the Christmas tree.
 */
export function buildLowerRightPerchBranch(): WinterBranchRig {
  const group = new THREE.Group();

  const barkMat = new THREE.MeshStandardMaterial({
    color: "#3A312A",
    roughness: 0.9,
    metalness: 0.03,
  });
  const twigMat = new THREE.MeshStandardMaterial({
    color: "#4A3F37",
    roughness: 0.88,
    metalness: 0.02,
  });
  const budMat = new THREE.MeshStandardMaterial({
    color: "#E4DCD0",
    roughness: 0.7,
    metalness: 0.04,
  });

  // Main curved branch extending cleanly into the lower-right viewport (local 0.95 -> -1.62)
  const mainPoints = [
    new THREE.Vector3(0.95, -0.34, 0.06),
    new THREE.Vector3(0.22, -0.1, 0.02),
    new THREE.Vector3(-0.44, 0.11, -0.04),
    new THREE.Vector3(-1.04, 0.27, -0.08),
    new THREE.Vector3(-1.62, 0.41, -0.13),
  ];
  const mainCurve = new THREE.CatmullRomCurve3(mainPoints);
  const mainGeo = new THREE.TubeGeometry(mainCurve, 32, 0.028, 10, false);
  // Taper naturally from thick base to fine tip
  const posAttr = mainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const t = THREE.MathUtils.clamp((0.95 - x) / 2.57, 0, 1);
    const center = mainCurve.getPoint(t);
    const scale = 1.25 - t * 0.85;
    posAttr.setXYZ(
      i,
      center.x + (posAttr.getX(i) - center.x) * scale,
      center.y + (posAttr.getY(i) - center.y) * scale,
      center.z + (posAttr.getZ(i) - center.z) * scale
    );
  }
  mainGeo.computeVertexNormals();
  const mainMesh = new THREE.Mesh(mainGeo, barkMat);
  mainMesh.castShadow = false;
  group.add(mainMesh);

  // Delicate organic winter forks & fine twigs
  const subBranches: THREE.Vector3[][] = [
    [
      new THREE.Vector3(-0.22, 0.04, -0.01),
      new THREE.Vector3(-0.42, 0.27, -0.08),
      new THREE.Vector3(-0.62, 0.46, -0.14),
    ],
    [
      new THREE.Vector3(-0.7, 0.18, -0.05),
      new THREE.Vector3(-0.92, 0.04, 0.06),
      new THREE.Vector3(-1.12, -0.04, 0.14),
    ],
    [
      new THREE.Vector3(-1.08, 0.28, -0.08),
      new THREE.Vector3(-1.26, 0.5, -0.02),
      new THREE.Vector3(-1.42, 0.65, 0.03),
    ],
    [
      new THREE.Vector3(-0.48, 0.12, -0.03),
      new THREE.Vector3(-0.32, 0.37, 0.08),
    ],
    [
      new THREE.Vector3(-0.88, 0.23, -0.06),
      new THREE.Vector3(-0.76, 0.44, -0.12),
    ],
  ];

  subBranches.forEach((pts, idx) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 16, idx < 2 ? 0.011 : 0.0075, 6, false);
    const mesh = new THREE.Mesh(geo, twigMat);
    group.add(mesh);

    const tip = pts[pts.length - 1];
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), budMat);
    bud.position.copy(tip);
    group.add(bud);
  });

  // 4 distinct, non-overlapping perch spots cleanly inside the visible branch frame
  const perch1Local = mainCurve.getPoint(0.48).add(new THREE.Vector3(0, 0.022, 0));
  const perch2Local = mainCurve.getPoint(0.74).add(new THREE.Vector3(0, 0.015, 0));
  const perch3Local = new THREE.Vector3(-0.42, 0.28, -0.08);
  const perch4Local = new THREE.Vector3(-0.76, 0.445, -0.12);

  return {
    group,
    localPerchPoints: [perch1Local, perch2Local, perch3Local, perch4Local],
    worldPerchPoints: [
      perch1Local.clone(),
      perch2Local.clone(),
      perch3Local.clone(),
      perch4Local.clone(),
    ],
  };
}

type BirdState =
  | "offscreen_wait"
  | "flying_to_branch"
  | "perched_branch"
  | "flying_to_floor_branch"
  | "perched_floor_branch"
  | "flying_to_snow"
  | "perched_snow"
  | "flying_to_tree"
  | "perched_tree"
  | "flying_to_glean"
  | "hover_glean"
  | "flying_to_screen_hover"
  | "hover_peek"
  | "flying_away";

type PerchZone = "branch" | "floor_branch" | "snow" | "tree" | "glean" | "screen_hover";
type FlightPathStyle = "direct_arc" | "wide_swoop" | "tree_orbit" | "quick_hop";

export type BirdStyle = "classic" | "swooper";

export interface BirdAgent {
  id: number;
  style: BirdStyle;
  mesh: ArticulatedBird;
  state: BirdState;
  stateTimer: number;
  stateDuration: number;
  flightProgress: number;
  flightDuration: number;
  flightStyle: FlightPathStyle;
  flightStart: THREE.Vector3;
  flightCtrl1: THREE.Vector3;
  flightCtrl2: THREE.Vector3;
  flightEnd: THREE.Vector3;
  perchSlotIndex: number;
  baseYaw: number;
  // Sweeping screen-hover peek path in normalized device space ([-1..1])
  hoverNdcX: number;
  hoverNdcY: number;
  hoverEndNdcX: number;
  hoverEndNdcY: number;
  // Anti-repeat history & multi-spot tour counters
  recentTreeSlots: number[];
  recentBranchSlots: number[];
  recentFloorSlots: number[];
  recentSnowSlots: number[];
  treeHopsLeft: number;
  branchHopsLeft: number;
  // Snappy avian head-look state
  headTargetYaw: number;
  headTargetPitch: number;
  headTargetRoll: number;
  headLookTimer: number;
  // Subtle hop / peck / tail / chirp / fluff animations
  hopTimer: number;
  hopProgress: number;
  peckTimer: number;
  tailFlick: number;
  wingPhase: number;
  chirpTimer: number;
  fluffTimer: number;
  happyFlutterTimer: number;
  miniHopsLeft: number;
}

const DEFAULT_SNOW_FORAGE_SLOTS: THREE.Vector3[] = [
  new THREE.Vector3(0.76, 0.095, 1.38),
  new THREE.Vector3(-0.34, 0.092, 1.56),
  new THREE.Vector3(1.36, 0.088, 0.72),
  new THREE.Vector3(1.54, 0.084, -0.18),
  new THREE.Vector3(-1.46, 0.088, -0.38),
  new THREE.Vector3(0.18, 0.09, 1.66),
];

const DEFAULT_WIRE_PERCH_SLOTS: THREE.Vector3[] = [
  new THREE.Vector3(1.12, 0.9, 0.42),
  new THREE.Vector3(-0.98, 1.31, 0.48),
  new THREE.Vector3(0.84, 1.73, 0.46),
  new THREE.Vector3(-0.72, 2.09, 0.36),
  new THREE.Vector3(0.56, 2.43, 0.3),
];

function cubicBezier(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const inv = 1 - t;
  const inv2 = inv * inv;
  const t2 = t * t;
  out.set(
    inv2 * inv * p0.x + 3 * inv2 * t * p1.x + 3 * inv * t2 * p2.x + t2 * t * p3.x,
    inv2 * inv * p0.y + 3 * inv2 * t * p1.y + 3 * inv * t2 * p2.y + t2 * t * p3.y,
    inv2 * inv * p0.z + 3 * inv2 * t * p1.z + 3 * inv * t2 * p2.z + t2 * t * p3.z
  );
  return out;
}

export class WinterBirdFlock {
  public readonly group = new THREE.Group();
  public readonly branchRig: WinterBranchRig;
  public readonly floorBranchRig: FloorBranchRig;
  public readonly agents: BirdAgent[] = [];

  private wirePerchSlots: THREE.Vector3[] = DEFAULT_WIRE_PERCH_SLOTS;
  private treeAnchor: THREE.Object3D | null = null;
  private snowForageSlots: THREE.Vector3[] = DEFAULT_SNOW_FORAGE_SLOTS;
  private branchVelZ = 0;
  private branchAngleZ = 0;
  private screenHoverCooldown = 9.0;
  private cursorNdcX: number | null = null;
  private cursorNdcY: number | null = null;
  private hoveredBirdId: number | null = null;
  private tmpPos = new THREE.Vector3();
  private tmpNextPos = new THREE.Vector3();
  private tmpDir = new THREE.Vector3();
  private tmpCamOffset = new THREE.Vector3();
  private tmpWorldSlot = new THREE.Vector3();
  private tmpProjected = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();
  private tmpSwayQuat = new THREE.Quaternion();
  private readonly zAxis = new THREE.Vector3(0, 0, 1);

  public setWirePerchPoints(
    points: THREE.Vector3[],
    treeAnchor?: THREE.Object3D
  ): void {
    if (points.length > 0) {
      this.wirePerchSlots = points.map((p) => p.clone());
    }
    this.treeAnchor = treeAnchor ?? null;
  }

  public setSnowForagePoints(points: THREE.Vector3[]): void {
    if (points.length > 0) {
      this.snowForageSlots = points.map((p) => p.clone());
    }
  }

  public setPointerHover(
    ndcX: number | null,
    ndcY: number | null,
    hoveredBirdId: number | null
  ): void {
    this.cursorNdcX = ndcX;
    this.cursorNdcY = ndcY;
    if (hoveredBirdId !== null && hoveredBirdId !== this.hoveredBirdId) {
      const hovered = this.agents.find((a) => a.id === hoveredBirdId);
      if (hovered && !this.isFlying(hovered.state)) {
        hovered.happyFlutterTimer = 0.55;
        hovered.chirpTimer = 0.45;
        hovered.tailFlick = 0.9;
      }
    }
    this.hoveredBirdId = hoveredBirdId;
  }

  constructor() {
    this.branchRig = buildLowerRightPerchBranch();
    this.branchRig.group.userData.isPerchBranch = true;
    this.group.add(this.branchRig.group);

    this.floorBranchRig = buildHeavyFloorBranch();
    this.floorBranchRig.group.userData.isFloorBranch = true;
    this.group.add(this.floorBranchRig.group);

    // Create 3 distinct, anatomically detailed winter songbirds with staggered entrance across 3 zones
    const birdConfigs: {
      palette: BirdPalette;
      scale: number;
      hasCrest: boolean;
      style: BirdStyle;
      initialDelay: number;
      slot: number;
    }[] = [
      { palette: SLATE_WINTER_TIT, scale: 1.05, hasCrest: false, style: "classic", initialDelay: 0.15, slot: 0 },
      { palette: WINTER_ROBIN_FINCH, scale: 1.0, hasCrest: false, style: "classic", initialDelay: 0.65, slot: 1 },
      { palette: GOLDEN_CRESTED_FINCH, scale: 0.96, hasCrest: true, style: "swooper", initialDelay: 1.15, slot: 2 },
    ];

    birdConfigs.forEach((cfg, idx) => {
      const bird = buildRealisticSongbird(cfg.palette, cfg.scale, cfg.hasCrest);
      bird.root.userData.birdId = idx;
      const spawnPos = this.getFarOffscreenPoint(idx);
      bird.root.position.copy(spawnPos);
      setBirdOpacity(bird, 0);
      this.group.add(bird.root);

      const agent: BirdAgent = {
        id: idx,
        style: cfg.style,
        mesh: bird,
        state: "offscreen_wait",
        stateTimer: 0,
        stateDuration: cfg.initialDelay,
        flightProgress: 0,
        flightDuration: 1.5,
        flightStyle: "direct_arc",
        flightStart: spawnPos.clone(),
        flightCtrl1: new THREE.Vector3(0, 2.5, 1.5),
        flightCtrl2: new THREE.Vector3(0, 2.2, 1.2),
        flightEnd: this.branchRig.worldPerchPoints[cfg.slot].clone(),
        perchSlotIndex: cfg.slot,
        baseYaw: -Math.PI * 0.55,
        hoverNdcX: 0.25,
        hoverNdcY: 0.35,
        hoverEndNdcX: 0.42,
        hoverEndNdcY: 0.18,
        recentTreeSlots: [],
        recentBranchSlots: [],
        recentFloorSlots: [],
        recentSnowSlots: [],
        treeHopsLeft: 0,
        branchHopsLeft: 0,
        headTargetYaw: 0,
        headTargetPitch: 0,
        headTargetRoll: 0,
        headLookTimer: 0.28 + idx * 0.14,
        hopTimer: 1.3 + idx * 0.4,
        hopProgress: 1,
        peckTimer: 0.65 + idx * 0.25,
        tailFlick: 0,
        wingPhase: idx * 2.1,
        chirpTimer: 0,
        fluffTimer: 0,
        happyFlutterTimer: 0,
        miniHopsLeft: 0,
      };
      this.agents.push(agent);
    });
  }

  private isFlying(state: BirdState): boolean {
    return (
      state === "flying_to_branch" ||
      state === "flying_to_floor_branch" ||
      state === "flying_to_snow" ||
      state === "flying_to_tree" ||
      state === "flying_to_glean" ||
      state === "flying_to_screen_hover" ||
      state === "flying_away"
    );
  }

  private getStateZone(state: BirdState): PerchZone | null {
    if (state === "perched_branch" || state === "flying_to_branch") return "branch";
    if (state === "perched_floor_branch" || state === "flying_to_floor_branch") return "floor_branch";
    if (state === "perched_snow" || state === "flying_to_snow") return "snow";
    if (
      state === "perched_tree" ||
      state === "flying_to_tree" ||
      state === "hover_glean" ||
      state === "flying_to_glean"
    ) {
      return "tree";
    }
    if (state === "hover_peek" || state === "flying_to_screen_hover") return "screen_hover";
    return null;
  }

  private getGleanHoverWorldPos(idx: number, out: THREE.Vector3): THREE.Vector3 {
    this.getWirePerchWorldPos(idx, out);
    const len = Math.hypot(out.x, out.z) || 1;
    // Hover cleanly 0.28m outside the pine needles/wire tips to forage/glean
    out.x += (out.x / len) * 0.28;
    out.z += (out.z / len) * 0.28;
    out.y += 0.04;
    return out;
  }

  private recordRecentSlot(history: number[], slot: number, maxLen = 3): void {
    const idx = history.indexOf(slot);
    if (idx !== -1) history.splice(idx, 1);
    history.push(slot);
    while (history.length > maxLen) history.shift();
  }

  private getWirePerchWorldPos(idx: number, out: THREE.Vector3): THREE.Vector3 {
    const safeIdx = ((idx % this.wirePerchSlots.length) + this.wirePerchSlots.length) % this.wirePerchSlots.length;
    out.copy(this.wirePerchSlots[safeIdx]);
    if (this.treeAnchor) {
      out.applyMatrix4(this.treeAnchor.matrixWorld);
    }
    return out;
  }

  private getScreenHoverWorldPos(
    ndcX: number,
    ndcY: number,
    camera: THREE.PerspectiveCamera,
    out: THREE.Vector3
  ): THREE.Vector3 {
    const isPortrait = camera.aspect < 0.9;
    const hoverDist = isPortrait ? 2.75 : 2.42;
    this.tmpProjected.set(ndcX, ndcY, 0.5).unproject(camera);
    this.tmpDir.subVectors(this.tmpProjected, camera.position).normalize();
    out.copy(camera.position).addScaledVector(this.tmpDir, hoverDist);
    return out;
  }

  private isSpotOccupied(
    zone: PerchZone,
    slotIndex: number,
    worldPos: THREE.Vector3,
    excludeAgentId: number,
    minDistSq = 0.16
  ): boolean {
    for (const other of this.agents) {
      if (other.id === excludeAgentId) continue;
      if (other.state === "offscreen_wait" || other.state === "flying_away") continue;

      const otherZone = this.getStateZone(other.state);
      if (zone === "screen_hover" && otherZone === "screen_hover") {
        return true;
      }
      if (otherZone === zone && other.perchSlotIndex === slotIndex && slotIndex >= 0) {
        return true;
      }

      const refPos = this.isFlying(other.state) ? other.flightEnd : other.mesh.root.position;
      if (refPos.distanceToSquared(worldPos) < minDistSq) {
        return true;
      }
    }
    return false;
  }

  private countGroundBirds(excludeAgentId?: number): number {
    let n = 0;
    for (const a of this.agents) {
      if (a.id === excludeAgentId) continue;
      if (
        a.state === "perched_snow" ||
        a.state === "flying_to_snow" ||
        a.state === "perched_floor_branch" ||
        a.state === "flying_to_floor_branch"
      ) {
        n++;
      }
    }
    return n;
  }

  private findFreeBranchSlot(
    excludeAgentId: number,
    avoidRecent?: number[],
    preferDifferentFrom?: number
  ): number | null {
    const count = this.branchRig.worldPerchPoints.length;
    const indices = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5);
    const fresh = indices.filter(
      (i) => i !== preferDifferentFrom && (!avoidRecent || !avoidRecent.includes(i))
    );
    const fallback = indices.filter((i) => !fresh.includes(i));
    for (const idx of [...fresh, ...fallback]) {
      if (preferDifferentFrom !== undefined && idx === preferDifferentFrom && count > 1) {
        continue;
      }
      if (!this.isSpotOccupied("branch", idx, this.branchRig.worldPerchPoints[idx], excludeAgentId, 0.1)) {
        return idx;
      }
    }
    return null;
  }

  private findFreeFloorSlot(
    excludeAgentId: number,
    avoidRecent?: number[],
    preferDifferentFrom?: number
  ): number | null {
    const count = this.floorBranchRig.perchPoints.length;
    const indices = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5);
    const fresh = indices.filter(
      (i) => i !== preferDifferentFrom && (!avoidRecent || !avoidRecent.includes(i))
    );
    const fallback = indices.filter((i) => !fresh.includes(i));
    for (const idx of [...fresh, ...fallback]) {
      if (preferDifferentFrom !== undefined && idx === preferDifferentFrom && count > 1) {
        continue;
      }
      if (!this.isSpotOccupied("floor_branch", idx, this.floorBranchRig.perchPoints[idx], excludeAgentId, 0.14)) {
        return idx;
      }
    }
    return null;
  }

  private findFreeSnowSlot(
    excludeAgentId: number,
    preferNear?: THREE.Vector3,
    avoidRecent?: number[],
    preferDifferentFrom?: number
  ): number | null {
    const count = this.snowForageSlots.length;
    if (count === 0) return null;
    const indices = Array.from({ length: count }, (_, i) => i);
    if (preferNear) {
      indices.sort(
        (a, b) =>
          this.snowForageSlots[a].distanceToSquared(preferNear) -
          this.snowForageSlots[b].distanceToSquared(preferNear)
      );
    } else {
      indices.sort(() => Math.random() - 0.5);
    }
    const ordered = [
      ...indices.filter((i) => !avoidRecent || !avoidRecent.includes(i)),
      ...indices.filter((i) => avoidRecent && avoidRecent.includes(i)),
    ];
    for (const idx of ordered) {
      if (preferDifferentFrom !== undefined && idx === preferDifferentFrom && count > 1) {
        continue;
      }
      if (!this.isSpotOccupied("snow", idx, this.snowForageSlots[idx], excludeAgentId, 0.18)) {
        return idx;
      }
    }
    return null;
  }

  private findFreeTreeSlot(
    excludeAgentId: number,
    camera?: THREE.PerspectiveCamera,
    preferHigh = false,
    avoidRecent?: number[],
    preferDifferentFrom?: number
  ): number | null {
    const count = this.wirePerchSlots.length;
    if (count === 0) return null;

    let camDirX = 0;
    let camDirZ = 1;
    if (camera) {
      const len = Math.hypot(camera.position.x, camera.position.z) || 1;
      camDirX = camera.position.x / len;
      camDirZ = camera.position.z / len;
    }

    const freshCandidates: number[] = [];
    const repeatCandidates: number[] = [];

    for (let i = 0; i < count; i++) {
      if (preferDifferentFrom !== undefined && i === preferDifferentFrom && count > 1) {
        continue;
      }
      this.getWirePerchWorldPos(i, this.tmpWorldSlot);
      // Keep tree-landed birds well separated (>= 0.48m) so multiple birds on tree look spacious!
      if (this.isSpotOccupied("tree", i, this.tmpWorldSlot, excludeAgentId, 0.23)) {
        continue;
      }
      const spotR = Math.hypot(this.tmpWorldSlot.x, this.tmpWorldSlot.z) || 1;
      const visibilityDot = (this.tmpWorldSlot.x * camDirX + this.tmpWorldSlot.z * camDirZ) / spotR;
      if (visibilityDot < 0.14) continue;

      if (preferHigh && this.tmpWorldSlot.y < 1.35 && Math.random() < 0.65) {
        continue;
      }
      if (avoidRecent && avoidRecent.includes(i)) {
        repeatCandidates.push(i);
      } else {
        freshCandidates.push(i);
      }
    }

    const pool = freshCandidates.length > 0 ? freshCandidates : repeatCandidates;
    if (pool.length > 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }

    // Fallback across all non-overlapping wire spots
    for (let i = 0; i < count; i++) {
      if (preferDifferentFrom !== undefined && i === preferDifferentFrom && count > 1) continue;
      this.getWirePerchWorldPos(i, this.tmpWorldSlot);
      if (!this.isSpotOccupied("tree", i, this.tmpWorldSlot, excludeAgentId, 0.2)) {
        return i;
      }
    }
    return null;
  }

  private pickScreenHoverPath(camera: THREE.PerspectiveCamera): {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } {
    const isPortrait = camera.aspect < 0.9;
    const routes = isPortrait
      ? [
          { startX: -0.34, startY: 0.56, endX: 0.28, endY: 0.36 },
          { startX: 0.34, startY: 0.52, endX: -0.22, endY: 0.34 },
          { startX: -0.18, startY: 0.34, endX: 0.24, endY: 0.54 },
        ]
      : [
          { startX: -0.24, startY: 0.44, endX: 0.32, endY: 0.16 },
          { startX: 0.52, startY: 0.38, endX: 0.12, endY: 0.14 },
          { startX: 0.08, startY: 0.46, endX: 0.54, endY: 0.2 },
          { startX: -0.12, startY: 0.2, endX: 0.38, endY: 0.4 },
        ];
    return routes[Math.floor(Math.random() * routes.length)];
  }

  private countOffscreenOrLeaving(excludeAgentId?: number): number {
    let n = 0;
    for (const a of this.agents) {
      if (a.id === excludeAgentId) continue;
      if (a.state === "offscreen_wait" || a.state === "flying_away") n++;
    }
    return n;
  }

  /**
   * Computes a destination well past the visible screen edges (left, right, upper sky, or deep distance)
   * relative to the current camera orientation so birds never freeze inside the viewport.
   */
  private getFarOffscreenPoint(
    seed: number,
    camera?: THREE.PerspectiveCamera
  ): THREE.Vector3 {
    const mode = Math.abs(seed) % 4;

    if (camera) {
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);

      const origin = new THREE.Vector3(0, 1.8, 0);
      if (mode === 0) {
        return origin
          .addScaledVector(right, 10.5 + Math.random() * 2.2)
          .addScaledVector(up, 1.2 + Math.random() * 2.2)
          .addScaledVector(forward, (Math.random() - 0.5) * 3.0);
      }
      if (mode === 1) {
        return origin
          .addScaledVector(right, -(10.5 + Math.random() * 2.2))
          .addScaledVector(up, 1.4 + Math.random() * 2.2)
          .addScaledVector(forward, (Math.random() - 0.5) * 3.0);
      }
      if (mode === 2) {
        return origin
          .addScaledVector(right, (Math.random() - 0.5) * 8)
          .addScaledVector(up, 7.2 + Math.random() * 1.8)
          .addScaledVector(forward, 2.2 + Math.random() * 2.5);
      }
      return origin
        .addScaledVector(right, (Math.random() - 0.5) * 6.5)
        .addScaledVector(up, 2.0 + Math.random() * 2.0)
        .addScaledVector(forward, 10.2 + Math.random() * 2.5);
    }

    const dir = mode % 2 === 0 ? 1 : -1;
    return new THREE.Vector3(
      dir * (10.5 + Math.random() * 2.0),
      3.0 + Math.random() * 2.2,
      (Math.random() - 0.5) * 4
    );
  }

  private startFlight(
    agent: BirdAgent,
    nextState: BirdState,
    target: THREE.Vector3,
    pathStyle: FlightPathStyle = "direct_arc",
    speedMultiplier = 1
  ) {
    agent.state = nextState;
    agent.flightProgress = 0;
    agent.flightStyle = pathStyle;
    agent.flightStart.copy(agent.mesh.root.position);
    agent.flightEnd.copy(target);

    const dist = agent.flightStart.distanceTo(agent.flightEnd);
    const baseSpeed =
      pathStyle === "quick_hop"
        ? 4.0
        : agent.style === "swooper"
          ? 6.4
          : 5.7;
    const minDur = pathStyle === "quick_hop" ? 0.26 : 0.48;
    agent.flightDuration = THREE.MathUtils.clamp(
      (dist / baseSpeed) * speedMultiplier,
      minDur,
      1.75
    );

    const start = agent.flightStart;
    const end = agent.flightEnd;
    const dir = end.clone().sub(start);
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    if (side.lengthSq() > 0.0001) {
      side.normalize();
    } else {
      side.set(1, 0, 0);
    }

    if (pathStyle === "quick_hop") {
      const lift = Math.max(0.16, Math.min(0.42, dist * 0.42));
      agent.flightCtrl1.copy(start).lerp(end, 0.32).add(new THREE.Vector3(0, lift, 0));
      agent.flightCtrl2.copy(start).lerp(end, 0.68).add(new THREE.Vector3(0, lift * 0.9, 0));
    } else if (pathStyle === "tree_orbit") {
      // Sweeps gracefully outward in front of the tree along a curved figure-S
      const lateralSign = agent.id % 2 === 0 ? 1 : -1;
      agent.flightCtrl1
        .copy(start)
        .lerp(end, 0.33)
        .addScaledVector(side, lateralSign * 1.35)
        .add(new THREE.Vector3(0, 1.15, 0.55));
      agent.flightCtrl2
        .copy(start)
        .lerp(end, 0.68)
        .addScaledVector(side, -lateralSign * 0.6)
        .add(new THREE.Vector3(0, 0.85, 0.45));
    } else if (pathStyle === "wide_swoop") {
      const lateralSign = Math.random() > 0.5 ? 1 : -1;
      const swing = (0.75 + Math.random() * 0.5) * lateralSign;
      agent.flightCtrl1
        .copy(start)
        .lerp(end, 0.3)
        .addScaledVector(side, swing)
        .add(new THREE.Vector3(0, 1.0, 0));
      agent.flightCtrl2
        .copy(start)
        .lerp(end, 0.72)
        .addScaledVector(side, swing * 0.42)
        .add(new THREE.Vector3(0, 0.65, 0));
    } else {
      const lift = agent.style === "swooper" ? 0.95 : 0.72;
      const jitterSide = (Math.random() - 0.5) * 0.6;
      agent.flightCtrl1
        .copy(start)
        .lerp(end, 0.34)
        .addScaledVector(side, jitterSide)
        .add(new THREE.Vector3(0, lift, 0));
      agent.flightCtrl2
        .copy(start)
        .lerp(end, 0.68)
        .addScaledVector(side, jitterSide * 0.48)
        .add(new THREE.Vector3(0, lift * 0.82, 0));
    }
  }

  private launchToFreeDestination(
    agent: BirdAgent,
    camera?: THREE.PerspectiveCamera,
    avoidZone?: PerchZone
  ): void {
    const pickStyle = (): FlightPathStyle => {
      const r = Math.random();
      if (r < 0.36) return "wide_swoop";
      if (r < 0.62) return "tree_orbit";
      return "direct_arc";
    };

    // Never let all 3 birds cluster down on the floor; allow at most 1 ground bird normally
    const allowGround = this.countGroundBirds(agent.id) < 1;
    const hoverBusy =
      this.screenHoverCooldown > 0 ||
      this.agents.some(
        (a) =>
          a.id !== agent.id &&
          (a.state === "hover_peek" || a.state === "flying_to_screen_hover")
      );

    // Authentic species roles: id 0 (Tit) & id 2 (Goldcrest) favor canopy/gleaning/branch; id 1 (Robin) favors sallying log/snow/branch
    const options: PerchZone[] =
      agent.id === 1
        ? ["branch", "tree", ...(allowGround ? (["floor_branch", "snow"] as PerchZone[]) : [])]
        : ["tree", "glean", "branch", ...(allowGround ? (["snow", "floor_branch"] as PerchZone[]) : [])];

    if (!hoverBusy && camera && avoidZone !== "screen_hover" && Math.random() < 0.32) {
      options.push("screen_hover");
    }

    const filtered = options.filter((z) => z !== avoidZone);
    filtered.sort(() => Math.random() - 0.5);

    for (const zone of filtered) {
      if (zone === "screen_hover" && camera) {
        const route = this.pickScreenHoverPath(camera);
        const worldTarget = this.getScreenHoverWorldPos(route.startX, route.startY, camera, new THREE.Vector3());
        if (!this.isSpotOccupied("screen_hover", -1, worldTarget, agent.id, 0.28)) {
          agent.hoverNdcX = route.startX;
          agent.hoverNdcY = route.startY;
          agent.hoverEndNdcX = route.endX;
          agent.hoverEndNdcY = route.endY;
          agent.perchSlotIndex = -1;
          this.screenHoverCooldown = 14 + Math.random() * 8;
          this.startFlight(agent, "flying_to_screen_hover", worldTarget, "wide_swoop", 0.78);
          return;
        }
      } else if (zone === "glean") {
        const slot = this.findFreeTreeSlot(
          agent.id,
          camera,
          agent.style === "swooper",
          agent.recentTreeSlots
        );
        if (slot !== null) {
          agent.perchSlotIndex = slot;
          this.recordRecentSlot(agent.recentTreeSlots, slot, 4);
          const worldTarget = this.getGleanHoverWorldPos(slot, new THREE.Vector3());
          this.startFlight(agent, "flying_to_glean", worldTarget, pickStyle(), 0.78);
          return;
        }
      } else if (zone === "branch") {
        const slot = this.findFreeBranchSlot(agent.id, agent.recentBranchSlots);
        if (slot !== null) {
          agent.perchSlotIndex = slot;
          this.recordRecentSlot(agent.recentBranchSlots, slot, 2);
          agent.branchHopsLeft = Math.random() < 0.65 ? 1 : 0;
          this.startFlight(agent, "flying_to_branch", this.branchRig.worldPerchPoints[slot], pickStyle(), 0.8);
          return;
        }
      } else if (zone === "floor_branch") {
        const slot = this.findFreeFloorSlot(agent.id, agent.recentFloorSlots);
        if (slot !== null) {
          agent.perchSlotIndex = slot;
          this.recordRecentSlot(agent.recentFloorSlots, slot, 2);
          this.startFlight(agent, "flying_to_floor_branch", this.floorBranchRig.perchPoints[slot], pickStyle(), 0.84);
          return;
        }
      } else if (zone === "snow") {
        const slot = this.findFreeSnowSlot(agent.id, undefined, agent.recentSnowSlots);
        if (slot !== null) {
          agent.perchSlotIndex = slot;
          this.recordRecentSlot(agent.recentSnowSlots, slot, 3);
          agent.miniHopsLeft = Math.random() < 0.55 ? 1 : 0;
          this.startFlight(agent, "flying_to_snow", this.snowForageSlots[slot], pickStyle(), 0.82);
          return;
        }
      } else if (zone === "tree") {
        const slot = this.findFreeTreeSlot(
          agent.id,
          camera,
          agent.style === "swooper" && Math.random() < 0.6,
          agent.recentTreeSlots
        );
        if (slot !== null) {
          agent.perchSlotIndex = slot;
          this.recordRecentSlot(agent.recentTreeSlots, slot, 4);
          agent.treeHopsLeft = 1 + Math.floor(Math.random() * 2);
          const target = this.getWirePerchWorldPos(slot, new THREE.Vector3());
          this.startFlight(agent, "flying_to_tree", target, pickStyle(), 0.84);
          return;
        }
      }
    }

    // Fallback: pick any free visible tree wire slot so nobody crowds the floor
    const fallbackTree = this.findFreeTreeSlot(agent.id, camera, false, agent.recentTreeSlots);
    if (fallbackTree !== null) {
      agent.perchSlotIndex = fallbackTree;
      this.recordRecentSlot(agent.recentTreeSlots, fallbackTree, 4);
      agent.treeHopsLeft = 1;
      this.startFlight(
        agent,
        "flying_to_tree",
        this.getWirePerchWorldPos(fallbackTree, new THREE.Vector3()),
        "tree_orbit",
        0.84
      );
      return;
    }

    this.startFlight(
      agent,
      "flying_away",
      this.getFarOffscreenPoint(agent.id + 1, camera),
      "wide_swoop"
    );
  }

  /**
   * User directly taps/clicks a bird -> cute puff + excited chirp + brisk swoop to a new non-overlapping perch!
   */
  public pokeBird(
    birdId: number,
    camera?: THREE.PerspectiveCamera
  ): THREE.Vector3 | null {
    const agent = this.agents.find((a) => a.id === birdId);
    if (!agent) return null;

    const origin = agent.mesh.root.position.clone();
    if (agent.state === "perched_branch") {
      this.branchVelZ -= 0.24;
    }
    agent.chirpTimer = 0.5;
    agent.tailFlick = 1.0;

    const currentZone = this.getStateZone(agent.state) ?? undefined;
    this.launchToFreeDestination(agent, camera, currentZone);
    return origin;
  }

  /**
   * User taps empty sky or open snow -> calls an available bird to either peek near the tap on screen or hop down!
   */
  public tapEnvironment(
    ndcX: number,
    ndcY: number,
    snowWorldPoint: THREE.Vector3 | null,
    camera: THREE.PerspectiveCamera
  ): void {
    const candidate =
      this.agents.find((a) => !this.isFlying(a.state) && a.state !== "hover_peek") ??
      this.agents.find((a) => a.state === "offscreen_wait");
    if (!candidate) return;

    if (snowWorldPoint) {
      const slot = this.findFreeSnowSlot(candidate.id, snowWorldPoint);
      if (slot !== null) {
        candidate.perchSlotIndex = slot;
        candidate.miniHopsLeft = 1;
        this.recordRecentSlot(candidate.recentSnowSlots, slot, 3);
        if (candidate.state === "offscreen_wait") {
          candidate.mesh.root.position.copy(this.getFarOffscreenPoint(candidate.id, camera));
        }
        this.startFlight(
          candidate,
          "flying_to_snow",
          this.snowForageSlots[slot],
          "wide_swoop",
          0.74
        );
        return;
      }
    }

    const hoverBusy = this.agents.some(
      (a) =>
        a.id !== candidate.id &&
        (a.state === "hover_peek" || a.state === "flying_to_screen_hover")
    );
    if (!hoverBusy) {
      const isPortrait = camera.aspect < 0.9;
      const clampedX = THREE.MathUtils.clamp(ndcX, isPortrait ? -0.45 : -0.35, 0.65);
      const clampedY = THREE.MathUtils.clamp(ndcY, isPortrait ? 0.2 : 0.05, 0.68);
      const worldTarget = this.getScreenHoverWorldPos(clampedX, clampedY, camera, new THREE.Vector3());
      if (!this.isSpotOccupied("screen_hover", -1, worldTarget, candidate.id, 0.25)) {
        candidate.hoverNdcX = clampedX;
        candidate.hoverNdcY = clampedY;
        // Sweep briskly downward/sideways after glancing at the tap rather than staying parked
        candidate.hoverEndNdcX = THREE.MathUtils.clamp(
          clampedX + (clampedX > 0 ? -0.26 : 0.28),
          -0.45,
          0.62
        );
        candidate.hoverEndNdcY = THREE.MathUtils.clamp(clampedY - 0.18, isPortrait ? 0.2 : -0.05, 0.62);
        candidate.perchSlotIndex = -1;
        this.screenHoverCooldown = 12.0;
        if (candidate.state === "offscreen_wait") {
          candidate.mesh.root.position.copy(this.getFarOffscreenPoint(candidate.id + 1, camera));
        }
        this.startFlight(candidate, "flying_to_screen_hover", worldTarget, "wide_swoop", 0.72);
      }
    }
  }

  /**
   * User taps the foreground lower-right branch -> spring bounce + hops perched birds to a different twig or calls one in!
   */
  public tapPerchBranch(): THREE.Vector3 {
    this.branchVelZ -= 0.36;
    const perched = this.agents.filter((a) => a.state === "perched_branch");
    if (perched.length > 0) {
      perched.forEach((a) => {
        const nextTwig = this.findFreeBranchSlot(a.id, a.recentBranchSlots, a.perchSlotIndex);
        if (nextTwig !== null && Math.random() < 0.65) {
          a.perchSlotIndex = nextTwig;
          this.recordRecentSlot(a.recentBranchSlots, nextTwig, 2);
          this.startFlight(a, "flying_to_branch", this.branchRig.worldPerchPoints[nextTwig], "quick_hop", 0.8);
        } else {
          a.hopProgress = 0;
          a.tailFlick = 1.0;
          a.chirpTimer = 0.55;
          a.happyFlutterTimer = 0.45;
        }
      });
    } else {
      const slot = this.findFreeBranchSlot(-1);
      if (slot !== null) {
        const candidate =
          this.agents.find((a) => a.state === "offscreen_wait") ??
          this.agents.find((a) => !this.isFlying(a.state) && a.state !== "perched_branch");
        if (candidate) {
          candidate.perchSlotIndex = slot;
          this.recordRecentSlot(candidate.recentBranchSlots, slot, 2);
          if (candidate.state === "offscreen_wait") {
            candidate.mesh.root.position.copy(this.getFarOffscreenPoint(candidate.id));
          }
          this.startFlight(
            candidate,
            "flying_to_branch",
            this.branchRig.worldPerchPoints[slot],
            "wide_swoop",
            0.75
          );
        }
      }
    }
    return this.branchRig.worldPerchPoints[0].clone();
  }

  /**
   * User taps the heavy fallen floor log -> cute puff + hops perched log birds or invites one down!
   */
  public tapFloorBranch(camera?: THREE.PerspectiveCamera): THREE.Vector3 {
    const perched = this.agents.filter((a) => a.state === "perched_floor_branch");
    if (perched.length > 0) {
      perched.forEach((a) => {
        a.hopProgress = 0;
        a.tailFlick = 1.0;
        a.chirpTimer = 0.55;
        a.fluffTimer = 0.45;
      });
    } else {
      const slot = this.findFreeFloorSlot(-1);
      if (slot !== null) {
        const candidate =
          this.agents.find((a) => !this.isFlying(a.state) && a.state !== "perched_floor_branch") ??
          this.agents.find((a) => a.state === "offscreen_wait");
        if (candidate) {
          candidate.perchSlotIndex = slot;
          this.recordRecentSlot(candidate.recentFloorSlots, slot, 2);
          if (candidate.state === "offscreen_wait") {
            candidate.mesh.root.position.copy(this.getFarOffscreenPoint(candidate.id + 1, camera));
          }
          this.startFlight(
            candidate,
            "flying_to_floor_branch",
            this.floorBranchRig.perchPoints[slot],
            "wide_swoop",
            0.76
          );
        }
      }
    }
    return this.floorBranchRig.perchPoints[0].clone();
  }

  /**
   * Called when user taps the Christmas tree — startles perched tree birds to nearby free spots!
   */
  public startleTreeBirds(camera?: THREE.PerspectiveCamera): void {
    this.agents.forEach((agent) => {
      if (agent.state === "perched_tree") {
        agent.chirpTimer = 0.45;
        this.launchToFreeDestination(agent, camera, "tree");
      }
    });
  }

  public update(
    dt: number,
    elapsed: number,
    windX: number,
    camera: THREE.PerspectiveCamera,
    onTreeLand?: () => void
  ): void {
    // Keep swaying tree wire anchor matrix current so perched birds ride the tree motion with zero lag
    this.treeAnchor?.updateMatrixWorld(true);
    this.screenHoverCooldown = Math.max(0, this.screenHoverCooldown - dt);

    // 1. Keep lower-right branch anchored cleanly inside visible viewport on BOTH portrait mobile and desktop
    const targetBranchZ = -windX * 1.45;
    this.branchVelZ +=
      ((targetBranchZ - this.branchAngleZ) * 32 - this.branchVelZ * 5.2) * dt;
    this.branchAngleZ += this.branchVelZ * dt;

    const isPortrait = camera.aspect < 0.9;
    const distFromCam = isPortrait ? 4.95 : 4.45;
    const vHalf =
      Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distFromCam;
    const hHalf = vHalf * camera.aspect;

    this.branchRig.group.scale.setScalar(isPortrait ? 0.74 : 1.0);
    this.tmpCamOffset.set(
      isPortrait ? hHalf * 0.88 : hHalf * 0.75,
      isPortrait ? -vHalf * 0.2 : -vHalf * 0.56,
      -distFromCam
    );
    this.tmpCamOffset.applyMatrix4(camera.matrixWorld);
    this.branchRig.group.position.copy(this.tmpCamOffset);

    this.tmpQuat.copy(camera.quaternion);
    this.tmpSwayQuat.setFromAxisAngle(this.zAxis, this.branchAngleZ);
    this.branchRig.group.quaternion.copy(this.tmpQuat).multiply(this.tmpSwayQuat);
    this.branchRig.group.updateMatrixWorld(true);

    // Update live world-space perch points on the screen-locked branch
    for (let i = 0; i < this.branchRig.localPerchPoints.length; i++) {
      this.branchRig.worldPerchPoints[i]
        .copy(this.branchRig.localPerchPoints[i])
        .applyMatrix4(this.branchRig.group.matrixWorld);
    }

    this.agents.forEach((agent) => {
      const {
        root,
        bodyGroup,
        headPivot,
        beakPivot,
        leftWingPivot,
        rightWingPivot,
        tailPivot,
        legsGroup,
      } = agent.mesh;

      if (agent.state === "offscreen_wait") {
        setBirdOpacity(agent.mesh, 0);
        agent.stateTimer += dt;
        if (agent.stateTimer >= agent.stateDuration) {
          const freshSpawn = this.getFarOffscreenPoint(
            agent.id + Math.floor(elapsed * 2),
            camera
          );
          root.position.copy(freshSpawn);

          // On initial scene opening, spread all 3 birds across branch + tree + hover/log so none cluster on the ground!
          if (elapsed < 4.0) {
            if (agent.id === 0) {
              const s = this.findFreeBranchSlot(agent.id) ?? 0;
              agent.perchSlotIndex = s;
              this.recordRecentSlot(agent.recentBranchSlots, s, 2);
              this.startFlight(agent, "flying_to_branch", this.branchRig.worldPerchPoints[s], "wide_swoop");
              return;
            }
            if (agent.id === 1) {
              const s = this.findFreeFloorSlot(agent.id) ?? 0;
              agent.perchSlotIndex = s;
              this.recordRecentSlot(agent.recentFloorSlots, s, 2);
              this.startFlight(agent, "flying_to_floor_branch", this.floorBranchRig.perchPoints[s], "wide_swoop");
              return;
            }
            const ts = this.findFreeTreeSlot(agent.id, camera, true);
            if (ts !== null) {
              agent.perchSlotIndex = ts;
              this.recordRecentSlot(agent.recentTreeSlots, ts, 4);
              agent.treeHopsLeft = 1;
              this.startFlight(
                agent,
                "flying_to_tree",
                this.getWirePerchWorldPos(ts, new THREE.Vector3()),
                "tree_orbit"
              );
              return;
            }
          }

          this.launchToFreeDestination(agent, camera);
        }
        return;
      }

      if (this.isFlying(agent.state)) {
        // Track live moving perch targets cleanly
        if (agent.state === "flying_to_branch") {
          agent.flightEnd.copy(
            this.branchRig.worldPerchPoints[agent.perchSlotIndex]
          );
        } else if (agent.state === "flying_to_tree") {
          this.getWirePerchWorldPos(agent.perchSlotIndex, agent.flightEnd);
        } else if (agent.state === "flying_to_glean") {
          this.getGleanHoverWorldPos(agent.perchSlotIndex, agent.flightEnd);
        } else if (agent.state === "flying_to_screen_hover") {
          this.getScreenHoverWorldPos(agent.hoverNdcX, agent.hoverNdcY, camera, agent.flightEnd);
        }

        agent.flightProgress = Math.min(
          agent.flightProgress + dt / agent.flightDuration,
          1
        );

        const tRaw = agent.flightProgress;
        const t =
          agent.state === "flying_away"
            ? tRaw * tRaw * (1.25 - 0.25 * tRaw)
            : 1 - Math.pow(1 - tRaw, 2.15);

        cubicBezier(
          agent.flightStart,
          agent.flightCtrl1,
          agent.flightCtrl2,
          agent.flightEnd,
          t,
          this.tmpPos
        );
        cubicBezier(
          agent.flightStart,
          agent.flightCtrl1,
          agent.flightCtrl2,
          agent.flightEnd,
          Math.min(t + 0.03, 1),
          this.tmpNextPos
        );

        const boundFreq = agent.flightStyle === "quick_hop" ? 13.5 : agent.style === "swooper" ? 6.0 : 8.2;
        const boundAmp = agent.flightStyle === "quick_hop" ? 0.028 : agent.style === "swooper" ? 0.075 : 0.048;
        const boundingCycle = Math.sin(elapsed * boundFreq + agent.id * 2.5);
        const flapThreshold = agent.style === "swooper" ? 0.12 : -0.25;
        const isFlapBurst =
          agent.flightStyle === "quick_hop" ||
          agent.state === "flying_to_screen_hover" ||
          agent.state === "flying_to_glean" ||
          boundingCycle > flapThreshold ||
          tRaw > 0.74 ||
          tRaw < 0.24;
        const boundDip = Math.sin(tRaw * Math.PI) * boundingCycle * boundAmp;
        root.position.copy(this.tmpPos);
        root.position.y += boundDip;

        const distFromTree = root.position.distanceTo(new THREE.Vector3(0, 1.8, 0));
        if (agent.state === "flying_away") {
          const distFade = THREE.MathUtils.clamp(1 - (distFromTree - 5.2) / 4.0, 0, 1);
          const progressFade = THREE.MathUtils.clamp((1 - tRaw) * 3.5, 0, 1);
          setBirdOpacity(agent.mesh, Math.min(distFade, progressFade));
        } else if (agent.state === "flying_to_screen_hover") {
          setBirdOpacity(agent.mesh, 1);
        } else {
          const enterFade = THREE.MathUtils.clamp(1 - (distFromTree - 6.8) / 3.8, 0, 1);
          setBirdOpacity(agent.mesh, enterFade);
        }

        this.tmpDir.subVectors(this.tmpNextPos, this.tmpPos);
        if (this.tmpDir.lengthSq() > 0.00001) {
          this.tmpDir.normalize();
          const yaw = Math.atan2(this.tmpDir.x, this.tmpDir.z);
          const pitch = -Math.asin(THREE.MathUtils.clamp(this.tmpDir.y, -0.7, 0.7));
          const landingFlare = tRaw > 0.84 && agent.state !== "flying_away" ? -0.28 * ((tRaw - 0.84) / 0.16) : 0;
          root.rotation.y = yaw;
          root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, pitch * 0.65 + landingFlare, 0.24);
          const bank = THREE.MathUtils.clamp(
            (agent.flightCtrl1.x - this.tmpPos.x) * 0.2,
            -0.44,
            0.44
          );
          root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, bank, 0.16);
        }

        if (isFlapBurst) {
          agent.wingPhase += dt * (agent.flightStyle === "quick_hop" ? 56 : 48);
          const flapAngle = Math.sin(agent.wingPhase) * 0.92 + 0.15;
          leftWingPivot.rotation.set(0.18, 0.08, flapAngle);
          rightWingPivot.rotation.set(0.18, -0.08, -flapAngle);
        } else {
          leftWingPivot.rotation.z += (-0.65 - leftWingPivot.rotation.z) * 0.28;
          rightWingPivot.rotation.z += (0.65 - rightWingPivot.rotation.z) * 0.28;
        }

        const extendLegs = tRaw > 0.8 && agent.state !== "flying_away" && agent.state !== "flying_to_screen_hover" ? 1 : 0;
        legsGroup.rotation.x += ((extendLegs ? 0 : -1.05) - legsGroup.rotation.x) * 0.25;
        bodyGroup.position.y += (0 - bodyGroup.position.y) * 0.2;
        headPivot.rotation.set(0, 0, 0);
        beakPivot.rotation.x += (0 - beakPivot.rotation.x) * 0.3;
        tailPivot.rotation.x = tRaw > 0.82 ? 0.28 : 0.08;

        if (agent.flightProgress >= 1) {
          if (agent.state === "flying_to_branch") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_branch";
            agent.stateTimer = 0;
            agent.stateDuration = 1.5 + Math.random() * 1.4;
            agent.tailFlick = 1.0;
            agent.chirpTimer = 0.35;
            this.branchVelZ -= 0.18;
          } else if (agent.state === "flying_to_floor_branch") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_floor_branch";
            agent.stateTimer = 0;
            agent.stateDuration = 1.5 + Math.random() * 1.2;
            agent.tailFlick = 1.0;
            agent.chirpTimer = 0.32;
            agent.baseYaw = 0.65 + (Math.random() - 0.5) * 0.9;
          } else if (agent.state === "flying_to_snow") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_snow";
            agent.stateTimer = 0;
            agent.stateDuration = 1.3 + Math.random() * 1.0;
            agent.tailFlick = 1.0;
            agent.baseYaw = Math.random() * Math.PI * 2;
          } else if (agent.state === "flying_to_tree") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_tree";
            agent.stateTimer = 0;
            agent.stateDuration = 1.6 + Math.random() * 1.4;
            agent.tailFlick = 1.0;
            agent.chirpTimer = 0.35;
            agent.baseYaw =
              Math.atan2(root.position.x, root.position.z) +
              (Math.random() - 0.5) * 0.9;
            onTreeLand?.();
          } else if (agent.state === "flying_to_glean") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "hover_glean";
            agent.stateTimer = 0;
            agent.stateDuration = 0.65 + Math.random() * 0.35;
            agent.chirpTimer = 0.28;
          } else if (agent.state === "flying_to_screen_hover") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "hover_peek";
            agent.stateTimer = 0;
            agent.stateDuration = 1.05 + Math.random() * 0.45;
            agent.chirpTimer = 0.45;
            agent.headLookTimer = 0.08;
          } else {
            setBirdOpacity(agent.mesh, 0);
            agent.state = "offscreen_wait";
            agent.stateTimer = 0;
            agent.stateDuration = 1.2 + Math.random() * 1.1;
          }
        }
        return;
      }

      // PINE NEEDLE HOVER-GLEAN ("hover_glean"): real goldcrest/chickadee short burst hovering outside spruce tips before snapping onto a perch!
      if (agent.state === "hover_glean") {
        setBirdOpacity(agent.mesh, 1);
        agent.stateTimer += dt;
        const pNorm = Math.min(agent.stateTimer / agent.stateDuration, 1);

        this.getGleanHoverWorldPos(agent.perchSlotIndex, this.tmpPos);
        const sideSway = Math.sin(pNorm * Math.PI * 2) * 0.08;
        const len = Math.hypot(this.tmpPos.x, this.tmpPos.z) || 1;
        this.tmpPos.x += (-this.tmpPos.z / len) * sideSway;
        this.tmpPos.z += (this.tmpPos.x / len) * sideSway;
        this.tmpPos.y += Math.sin(elapsed * 11 + agent.id) * 0.025;
        root.position.lerp(this.tmpPos, 0.28);

        // Face inward toward the tree needles/ornaments while pecking/inspecting!
        const towardTreeYaw = Math.atan2(-root.position.x, -root.position.z);
        root.rotation.y += (towardTreeYaw - root.rotation.y) * 0.22;
        root.rotation.x += (0.12 - root.rotation.x) * 0.22;
        root.rotation.z += (Math.sin(pNorm * Math.PI * 2) * -0.16 - root.rotation.z) * 0.22;

        agent.wingPhase += dt * 56;
        const gleanFlap = Math.sin(agent.wingPhase) * 0.78 + 0.12;
        leftWingPivot.rotation.set(0.22, 0.1, gleanFlap);
        rightWingPivot.rotation.set(0.22, -0.1, -gleanFlap);
        legsGroup.rotation.x += (-0.9 - legsGroup.rotation.x) * 0.25;
        tailPivot.rotation.x = 0.28 + Math.sin(elapsed * 15) * 0.06;

        // Quick curious needle-inspecting pecks
        headPivot.rotation.x = Math.sin(elapsed * 16) * 0.22;
        headPivot.rotation.y = Math.sin(elapsed * 7) * 0.25;
        headPivot.rotation.z = Math.cos(elapsed * 9) * 0.18;

        if (agent.stateTimer >= agent.stateDuration) {
          // Snap swiftly onto the iron wire right beside it, or dart elsewhere!
          if (Math.random() < 0.68) {
            this.startFlight(
              agent,
              "flying_to_tree",
              this.getWirePerchWorldPos(agent.perchSlotIndex, new THREE.Vector3()),
              "quick_hop",
              0.8
            );
          } else {
            this.launchToFreeDestination(agent, camera, "tree");
          }
        }
        return;
      }

      // CUTE GLIDING SCREEN PEEK ("hover_peek"): rare brief fly-by curve near the camera, tilts head at user & peels down/right!
      if (agent.state === "hover_peek") {
        setBirdOpacity(agent.mesh, 1);
        agent.stateTimer += dt;
        const pNorm = Math.min(agent.stateTimer / agent.stateDuration, 1);
        // Smoothstep S-glide from hoverStart -> hoverEnd so the bird NEVER parks in one spot!
        const ease = pNorm * pNorm * (3 - 2 * pNorm);
        const curNdcX = THREE.MathUtils.lerp(agent.hoverNdcX, agent.hoverEndNdcX, ease);
        const curNdcY =
          THREE.MathUtils.lerp(agent.hoverNdcY, agent.hoverEndNdcY, ease) +
          Math.sin(pNorm * Math.PI) * 0.04;

        this.getScreenHoverWorldPos(curNdcX, curNdcY, camera, this.tmpPos);
        this.tmpPos.y += Math.sin(elapsed * 10 + agent.id) * 0.02;
        root.position.lerp(this.tmpPos, 0.26);

        // Turn naturally along glide + glance toward user mid-pass
        const toCamX = camera.position.x - root.position.x;
        const toCamZ = camera.position.z - root.position.z;
        const faceCamYaw = Math.atan2(toCamX, toCamZ);
        const travelYawBias = (agent.hoverEndNdcX - agent.hoverNdcX) * 0.7;
        root.rotation.y += (faceCamYaw + travelYawBias - root.rotation.y) * 0.22;
        root.rotation.x += (0.14 - root.rotation.x) * 0.2;
        root.rotation.z += ((agent.hoverNdcX - agent.hoverEndNdcX) * 0.35 - root.rotation.z) * 0.2;

        // Brisk hummingbird-like wing beat + tucked feet + fanned tail
        agent.wingPhase += dt * 54;
        const hoverFlap = Math.sin(agent.wingPhase) * 0.74 + 0.12;
        leftWingPivot.rotation.set(0.22, 0.1, hoverFlap);
        rightWingPivot.rotation.set(0.22, -0.1, -hoverFlap);
        legsGroup.rotation.x += (-0.95 - legsGroup.rotation.x) * 0.25;
        tailPivot.rotation.x = 0.26 + Math.sin(elapsed * 14) * 0.06;

        // Quick curious glance/head-cock at the user during the sweep
        agent.headLookTimer -= dt;
        if (agent.headLookTimer <= 0) {
          agent.headTargetYaw = (Math.random() - 0.5) * 0.45;
          agent.headTargetPitch = -0.1;
          agent.headTargetRoll = (Math.random() > 0.5 ? 1 : -1) * 0.28;
          agent.headLookTimer = 0.26 + Math.random() * 0.28;
          if (Math.random() < 0.45) agent.chirpTimer = 0.26;
        }
        headPivot.rotation.y += (agent.headTargetYaw - headPivot.rotation.y) * 0.44;
        headPivot.rotation.x += (agent.headTargetPitch - headPivot.rotation.x) * 0.4;
        headPivot.rotation.z += (agent.headTargetRoll - headPivot.rotation.z) * 0.4;

        if (agent.chirpTimer > 0) {
          agent.chirpTimer = Math.max(0, agent.chirpTimer - dt);
          beakPivot.rotation.x = Math.max(0, Math.sin(elapsed * 30)) * 0.34;
        } else {
          beakPivot.rotation.x += (0 - beakPivot.rotation.x) * 0.35;
        }

        if (agent.stateTimer >= agent.stateDuration) {
          this.launchToFreeDestination(agent, camera, "screen_hover");
        }
        return;
      }

      // PERCHED BEHAVIOR
      setBirdOpacity(agent.mesh, 1);
      agent.stateTimer += dt;

      // Keep anchored cleanly on moving perches (screen-locked foreground branch OR swaying tree wire!)
      if (agent.state === "perched_branch") {
        root.position.copy(this.branchRig.worldPerchPoints[agent.perchSlotIndex]);
        const camForwardYaw = Math.atan2(
          -camera.matrixWorld.elements[8],
          -camera.matrixWorld.elements[10]
        );
        agent.baseYaw = camForwardYaw - Math.PI * 0.45;
      } else if (agent.state === "perched_tree") {
        this.getWirePerchWorldPos(agent.perchSlotIndex, this.tmpPos);
        root.position.copy(this.tmpPos);
      }

      // Smoothly level root orientation
      root.rotation.x += (0 - root.rotation.x) * 0.18;
      root.rotation.z += (0 - root.rotation.z) * 0.18;
      root.rotation.y += (agent.baseYaw - root.rotation.y) * 0.12;

      // Happy wing-flutter (on cursor hover / tap) or cozy feather fluff-shake vs neat folded wings
      if (agent.happyFlutterTimer > 0) {
        agent.happyFlutterTimer = Math.max(0, agent.happyFlutterTimer - dt);
        const flutter = Math.sin(elapsed * 38 + agent.id) * 0.36;
        leftWingPivot.rotation.set(0.24, -0.18, -0.58 + flutter);
        rightWingPivot.rotation.set(0.24, 0.18, 0.58 - flutter);
      } else if (agent.fluffTimer > 0) {
        agent.fluffTimer = Math.max(0, agent.fluffTimer - dt);
        const shake = Math.sin(elapsed * 46) * 0.14;
        leftWingPivot.rotation.set(0.18, -0.22, -0.82 + shake);
        rightWingPivot.rotation.set(0.18, 0.22, 0.82 + shake);
        bodyGroup.rotation.z = Math.sin(elapsed * 44) * 0.16;
      } else {
        bodyGroup.rotation.z += (0 - bodyGroup.rotation.z) * 0.22;
        leftWingPivot.rotation.x += (0.14 - leftWingPivot.rotation.x) * 0.24;
        leftWingPivot.rotation.y += (-0.32 - leftWingPivot.rotation.y) * 0.24;
        leftWingPivot.rotation.z += (-1.22 - leftWingPivot.rotation.z) * 0.24;

        rightWingPivot.rotation.x += (0.14 - rightWingPivot.rotation.x) * 0.24;
        rightWingPivot.rotation.y += (0.32 - rightWingPivot.rotation.y) * 0.24;
        rightWingPivot.rotation.z += (1.22 - rightWingPivot.rotation.z) * 0.24;
      }

      legsGroup.rotation.x += (0 - legsGroup.rotation.x) * 0.25;

      // Interactive cursor-curiosity + social neighbor glance + snappy avian head-look physics
      let lookOverrideYaw: number | null = null;
      let lookOverridePitch: number | null = null;
      let lookOverrideRoll: number | null = null;

      if (this.cursorNdcX !== null && this.cursorNdcY !== null) {
        this.tmpProjected.copy(root.position).project(camera);
        if (this.tmpProjected.z < 1) {
          const dxNdc = this.cursorNdcX - this.tmpProjected.x;
          const dyNdc = this.cursorNdcY - this.tmpProjected.y;
          const screenDist = Math.hypot(dxNdc, dyNdc);
          if (screenDist < 0.55) {
            lookOverrideYaw = THREE.MathUtils.clamp(-dxNdc * 1.6, -0.85, 0.85);
            lookOverridePitch = THREE.MathUtils.clamp(-dyNdc * 0.85, -0.4, 0.4);
            lookOverrideRoll = THREE.MathUtils.clamp(dxNdc * 0.55, -0.28, 0.28);
          }
        }
      }

      agent.headLookTimer -= dt;
      if (agent.headLookTimer <= 0) {
        // Occasionally look curiously toward a nearby neighbor bird & chirp!
        const nearbyFriend = this.agents.find(
          (o) =>
            o.id !== agent.id &&
            !this.isFlying(o.state) &&
            o.state !== "offscreen_wait" &&
            o.mesh.root.position.distanceToSquared(root.position) < 1.25
        );
        if (nearbyFriend && Math.random() < 0.45) {
          const toFriendYaw =
            Math.atan2(
              nearbyFriend.mesh.root.position.x - root.position.x,
              nearbyFriend.mesh.root.position.z - root.position.z
            ) - root.rotation.y;
          agent.headTargetYaw = THREE.MathUtils.clamp(
            Math.atan2(Math.sin(toFriendYaw), Math.cos(toFriendYaw)),
            -1.05,
            1.05
          );
          agent.headTargetPitch = -0.14;
          agent.headTargetRoll = (Math.random() - 0.5) * 0.26;
          if (Math.random() < 0.5) {
            agent.chirpTimer = 0.35;
          }
        } else {
          agent.headTargetYaw = (Math.random() - 0.5) * 1.45;
          agent.headTargetPitch = (Math.random() - 0.45) * 0.42;
          agent.headTargetRoll = (Math.random() - 0.5) * 0.36;
          if (Math.random() < 0.14 && agent.fluffTimer <= 0) {
            agent.fluffTimer = 0.42;
          }
        }
        agent.headLookTimer = 0.45 + Math.random() * 1.1;
      }

      const targetYaw = lookOverrideYaw ?? agent.headTargetYaw;
      const targetPitch =
        (lookOverridePitch ?? agent.headTargetPitch) -
        (agent.chirpTimer > 0 ? 0.18 : 0);
      const targetRoll = lookOverrideRoll ?? agent.headTargetRoll;

      headPivot.rotation.y += (targetYaw - headPivot.rotation.y) * 0.36;
      headPivot.rotation.x += (targetPitch - headPivot.rotation.x) * 0.34;
      headPivot.rotation.z += (targetRoll - headPivot.rotation.z) * 0.32;

      // Cute mandible chirp motion
      if (agent.chirpTimer > 0) {
        agent.chirpTimer = Math.max(0, agent.chirpTimer - dt);
        const tweet = Math.max(0, Math.sin(elapsed * 28 + agent.id * 1.7));
        beakPivot.rotation.x = tweet * 0.32;
      } else {
        beakPivot.rotation.x += (0 - beakPivot.rotation.x) * 0.35;
      }

      // Playful little hop in place (with mini twig-hop or snow-step!)
      agent.hopTimer -= dt;
      if (agent.hopTimer <= 0 && agent.hopProgress >= 1) {
        agent.hopProgress = 0;
        agent.hopTimer = 2.0 + Math.random() * 2.6;
        agent.baseYaw += (Math.random() - 0.5) * 0.65;
        agent.tailFlick = 0.72;
      }

      if (agent.hopProgress < 1) {
        agent.hopProgress = Math.min(agent.hopProgress + dt * 5.0, 1);
        bodyGroup.position.y = Math.sin(agent.hopProgress * Math.PI) * 0.075;
      } else {
        bodyGroup.position.y = Math.sin(elapsed * 4.2 + agent.id) * 0.004;
      }

      if (agent.state === "perched_snow") {
        agent.peckTimer -= dt;
        if (agent.peckTimer <= 0) {
          agent.peckTimer = 0.85 + Math.random() * 1.2;
          agent.hopProgress = 0;
          agent.baseYaw += (Math.random() - 0.5) * 1.1;
        }
        const peckDip =
          agent.peckTimer < 0.24 ? Math.sin((agent.peckTimer / 0.24) * Math.PI) * 0.52 : 0;
        bodyGroup.rotation.x = peckDip;
      } else {
        bodyGroup.rotation.x += (0 - bodyGroup.rotation.x) * 0.2;
      }

      // Tail balance flick & happy wag
      agent.tailFlick = Math.max(0, agent.tailFlick - dt * 2.2);
      tailPivot.rotation.x =
        0.1 +
        Math.sin(elapsed * 3.2 + agent.id) * 0.05 +
        Math.sin(agent.tailFlick * Math.PI * 2) * agent.tailFlick * 0.28 +
        (agent.happyFlutterTimer > 0 ? Math.sin(elapsed * 22) * 0.16 : 0);

      // Decide next route when perch duration completes (brisk multi-spot touring, cute screen peeks & ground balance)
      if (agent.stateTimer >= agent.stateDuration) {
        const allowOffscreen = this.countOffscreenOrLeaving(agent.id) === 0;

        if (agent.state === "perched_branch") {
          if (agent.branchHopsLeft > 0) {
            const altTwig = this.findFreeBranchSlot(
              agent.id,
              agent.recentBranchSlots,
              agent.perchSlotIndex
            );
            if (altTwig !== null) {
              agent.branchHopsLeft -= 1;
              agent.perchSlotIndex = altTwig;
              this.recordRecentSlot(agent.recentBranchSlots, altTwig, 2);
              this.branchVelZ -= 0.12;
              this.startFlight(
                agent,
                "flying_to_branch",
                this.branchRig.worldPerchPoints[altTwig],
                "quick_hop"
              );
              return;
            }
          }
          this.branchVelZ -= 0.14;
          if (allowOffscreen && Math.random() < 0.12) {
            this.startFlight(
              agent,
              "flying_away",
              this.getFarOffscreenPoint(agent.id + Math.floor(elapsed), camera),
              "wide_swoop"
            );
            return;
          }
          this.launchToFreeDestination(agent, camera, "branch");
        } else if (agent.state === "perched_floor_branch") {
          if (Math.random() < 0.35) {
            const altLog = this.findFreeFloorSlot(
              agent.id,
              agent.recentFloorSlots,
              agent.perchSlotIndex
            );
            if (altLog !== null) {
              agent.perchSlotIndex = altLog;
              this.recordRecentSlot(agent.recentFloorSlots, altLog, 2);
              this.startFlight(
                agent,
                "flying_to_floor_branch",
                this.floorBranchRig.perchPoints[altLog],
                "quick_hop"
              );
              return;
            }
          }
          this.launchToFreeDestination(agent, camera, "floor_branch");
        } else if (agent.state === "perched_snow") {
          if (agent.miniHopsLeft > 0) {
            const nextSnow = this.findFreeSnowSlot(
              agent.id,
              root.position,
              agent.recentSnowSlots,
              agent.perchSlotIndex
            );
            if (nextSnow !== null) {
              agent.miniHopsLeft -= 1;
              agent.perchSlotIndex = nextSnow;
              this.recordRecentSlot(agent.recentSnowSlots, nextSnow, 3);
              this.startFlight(
                agent,
                "flying_to_snow",
                this.snowForageSlots[nextSnow],
                "quick_hop"
              );
              return;
            }
          }
          this.launchToFreeDestination(agent, camera, "snow");
        } else if (agent.state === "perched_tree") {
          // Hop swiftly across 2-3 different visible spots on the tree before moving elsewhere!
          if (agent.treeHopsLeft > 0) {
            const altTree = this.findFreeTreeSlot(
              agent.id,
              camera,
              false,
              agent.recentTreeSlots,
              agent.perchSlotIndex
            );
            if (altTree !== null) {
              agent.treeHopsLeft -= 1;
              agent.perchSlotIndex = altTree;
              this.recordRecentSlot(agent.recentTreeSlots, altTree, 4);
              this.startFlight(
                agent,
                "flying_to_tree",
                this.getWirePerchWorldPos(altTree, new THREE.Vector3()),
                "quick_hop"
              );
              return;
            }
          }
          if (allowOffscreen && Math.random() < 0.14) {
            this.startFlight(
              agent,
              "flying_away",
              this.getFarOffscreenPoint(agent.id + Math.floor(elapsed), camera),
              "wide_swoop"
            );
            return;
          }
          this.launchToFreeDestination(agent, camera, "tree");
        }
      }
    });
  }

  public dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
