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

  // Sharp tapered songbird beak (upper + lower mandible)
  const upperBeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.012, 0.056, 7),
    matBeak
  );
  upperBeak.rotation.x = Math.PI / 2 + 0.08;
  upperBeak.position.set(0, 0.016, 0.072);
  headPivot.add(upperBeak);

  const lowerBeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.0085, 0.044, 6),
    matBeak
  );
  lowerBeak.rotation.x = Math.PI / 2 - 0.04;
  lowerBeak.position.set(0, 0.01, 0.066);
  headPivot.add(lowerBeak);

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

  // Raise bird perch points cleanly on top of the bark/snow pillow so feet never clip into the wood
  const perchA = new THREE.Vector3(-0.08, 0.242, -0.045).applyMatrix4(group.matrixWorld);
  const perchB = new THREE.Vector3(0.41, 0.435, -0.37).applyMatrix4(group.matrixWorld);

  return {
    group,
    perchPoints: [perchA, perchB],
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

  // Perch points placed on the clearly visible inner-to-mid section of the branch so birds never clip off the right edge!
  const perch1Local = mainCurve.getPoint(0.64).add(new THREE.Vector3(0, 0.018, 0));
  const perch2Local = mainCurve.getPoint(0.84).add(new THREE.Vector3(0, 0.012, 0));

  return {
    group,
    localPerchPoints: [perch1Local, perch2Local],
    worldPerchPoints: [perch1Local.clone(), perch2Local.clone()],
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
  | "flying_away";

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
  flightStart: THREE.Vector3;
  flightControl: THREE.Vector3;
  flightEnd: THREE.Vector3;
  perchSlotIndex: number;
  baseYaw: number;
  // Snappy avian head-look state
  headTargetYaw: number;
  headTargetPitch: number;
  headTargetRoll: number;
  headLookTimer: number;
  // Subtle hop / peck / tail flick animation
  hopTimer: number;
  hopProgress: number;
  peckTimer: number;
  tailFlick: number;
  wingPhase: number;
}

const SNOW_FORAGE_SLOTS: THREE.Vector3[] = [
  new THREE.Vector3(0.74, 0.075, 1.32),
  new THREE.Vector3(-0.36, 0.075, 1.48),
  new THREE.Vector3(1.28, 0.068, 0.64),
];

const DEFAULT_WIRE_PERCH_SLOTS: THREE.Vector3[] = [
  new THREE.Vector3(1.12, 1.15, 0.42),
  new THREE.Vector3(-0.98, 1.56, 0.48),
  new THREE.Vector3(0.84, 1.98, 0.46),
  new THREE.Vector3(-0.72, 2.34, 0.36),
  new THREE.Vector3(0.56, 2.68, 0.3),
];

function quadraticBezier(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  t: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const inv = 1 - t;
  out.set(
    inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z
  );
  return out;
}

export class WinterBirdFlock {
  public readonly group = new THREE.Group();
  public readonly branchRig: WinterBranchRig;
  public readonly floorBranchRig: FloorBranchRig;
  public readonly agents: BirdAgent[] = [];

  private wirePerchSlots: THREE.Vector3[] = DEFAULT_WIRE_PERCH_SLOTS;
  private branchVelZ = 0;
  private branchAngleZ = 0;
  private tmpPos = new THREE.Vector3();
  private tmpNextPos = new THREE.Vector3();
  private tmpDir = new THREE.Vector3();
  private tmpCamOffset = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();
  private tmpSwayQuat = new THREE.Quaternion();
  private readonly zAxis = new THREE.Vector3(0, 0, 1);

  public setWirePerchPoints(points: THREE.Vector3[]): void {
    if (points.length > 0) {
      this.wirePerchSlots = points.map((p) => p.clone());
    }
  }

  constructor() {
    this.branchRig = buildLowerRightPerchBranch();
    this.branchRig.group.userData.isPerchBranch = true;
    this.group.add(this.branchRig.group);

    this.floorBranchRig = buildHeavyFloorBranch();
    this.floorBranchRig.group.userData.isFloorBranch = true;
    this.group.add(this.floorBranchRig.group);

    // Create 3 distinct, anatomically detailed winter songbirds with unique movement styles & routes
    const birdConfigs: {
      palette: BirdPalette;
      scale: number;
      hasCrest: boolean;
      style: BirdStyle;
      initialDelay: number;
      slot: number;
    }[] = [
      { palette: SLATE_WINTER_TIT, scale: 1.05, hasCrest: false, style: "classic", initialDelay: 0.4, slot: 0 },
      { palette: WINTER_ROBIN_FINCH, scale: 1.0, hasCrest: false, style: "classic", initialDelay: 2.8, slot: 1 },
      { palette: GOLDEN_CRESTED_FINCH, scale: 0.96, hasCrest: true, style: "swooper", initialDelay: 1.4, slot: 0 },
    ];

    birdConfigs.forEach((cfg, idx) => {
      const bird = buildRealisticSongbird(cfg.palette, cfg.scale, cfg.hasCrest);
      bird.root.userData.birdId = idx;
      const spawnPos = this.getFarOffscreenPoint(cfg.style === "swooper" ? idx + 2 : idx);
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
        flightStart: spawnPos.clone(),
        flightControl: new THREE.Vector3(0, 2.5, 1.5),
        flightEnd: this.branchRig.worldPerchPoints[cfg.slot].clone(),
        perchSlotIndex: cfg.slot,
        baseYaw: -Math.PI * 0.55,
        headTargetYaw: 0,
        headTargetPitch: 0,
        headTargetRoll: 0,
        headLookTimer: 0.4,
        hopTimer: 2.2,
        hopProgress: 1,
        peckTimer: 1.2,
        tailFlick: 0,
        wingPhase: idx * 2.1,
      };
      this.agents.push(agent);
    });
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
          .addScaledVector(right, 11.5 + Math.random() * 2.5)
          .addScaledVector(up, 1.2 + Math.random() * 2.5)
          .addScaledVector(forward, (Math.random() - 0.5) * 3.5);
      }
      if (mode === 1) {
        return origin
          .addScaledVector(right, -(11.5 + Math.random() * 2.5))
          .addScaledVector(up, 1.4 + Math.random() * 2.5)
          .addScaledVector(forward, (Math.random() - 0.5) * 3.5);
      }
      if (mode === 2) {
        return origin
          .addScaledVector(right, (Math.random() - 0.5) * 9)
          .addScaledVector(up, 7.8 + Math.random() * 2.0)
          .addScaledVector(forward, 2.5 + Math.random() * 3.0);
      }
      return origin
        .addScaledVector(right, (Math.random() - 0.5) * 7)
        .addScaledVector(up, 2.2 + Math.random() * 2.2)
        .addScaledVector(forward, 11.0 + Math.random() * 3.0);
    }

    const dir = mode % 2 === 0 ? 1 : -1;
    return new THREE.Vector3(
      dir * (11.5 + Math.random() * 2.5),
      3.0 + Math.random() * 2.5,
      (Math.random() - 0.5) * 4
    );
  }

  private startFlight(
    agent: BirdAgent,
    nextState: BirdState,
    target: THREE.Vector3,
    arcLift = 0.85,
    speedMultiplier = 1
  ) {
    agent.state = nextState;
    agent.flightProgress = 0;
    agent.flightStart.copy(agent.mesh.root.position);
    agent.flightEnd.copy(target);

    const dist = agent.flightStart.distanceTo(agent.flightEnd);
    const baseSpeed = agent.style === "swooper" ? 5.15 : 4.6;
    agent.flightDuration = THREE.MathUtils.clamp(
      (dist / baseSpeed) * speedMultiplier,
      0.62,
      2.45
    );

    const mid = agent.flightStart
      .clone()
      .add(agent.flightEnd)
      .multiplyScalar(0.5);
    const extraArc = agent.style === "swooper" ? arcLift * 1.45 : arcLift;
    mid.y += extraArc + Math.random() * 0.45;
    mid.z += (Math.random() - 0.5) * (agent.style === "swooper" ? 1.55 : 0.85);
    agent.flightControl.copy(mid);
  }

  /**
   * User directly taps/clicks a bird -> returns its takeoff world position for a snow puff & launches it to a new perch!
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

    if (agent.state === "perched_tree" || agent.state === "perched_snow") {
      const branchSlot = agent.id % this.branchRig.worldPerchPoints.length;
      agent.perchSlotIndex = branchSlot;
      this.startFlight(
        agent,
        "flying_to_branch",
        this.branchRig.worldPerchPoints[branchSlot],
        0.95,
        0.78
      );
    } else if (agent.state === "perched_branch" || agent.state === "perched_floor_branch") {
      if (agent.style === "swooper") {
        const snowSlot = Math.floor(Math.random() * SNOW_FORAGE_SLOTS.length);
        agent.perchSlotIndex = snowSlot;
        this.startFlight(
          agent,
          "flying_to_snow",
          SNOW_FORAGE_SLOTS[snowSlot],
          1.15,
          0.8
        );
      } else {
        const treeSlot = Math.floor(Math.random() * this.wirePerchSlots.length);
        agent.perchSlotIndex = treeSlot;
        this.startFlight(
          agent,
          "flying_to_tree",
          this.wirePerchSlots[treeSlot],
          0.85,
          0.78
        );
      }
    } else {
      // If poked mid-air, swoop briskly to the tree wire!
      const treeSlot = Math.floor(Math.random() * this.wirePerchSlots.length);
      agent.perchSlotIndex = treeSlot;
      this.startFlight(
        agent,
        "flying_to_tree",
        this.wirePerchSlots[treeSlot],
        0.9,
        0.8
      );
    }
    void camera;
    return origin;
  }

  /**
   * User taps the foreground lower-right branch -> spring bounce + invites a bird or hops perched birds!
   */
  public tapPerchBranch(): THREE.Vector3 {
    this.branchVelZ -= 0.34;
    const perched = this.agents.filter((a) => a.state === "perched_branch");
    if (perched.length > 0) {
      perched.forEach((a) => {
        a.hopProgress = 0;
        a.tailFlick = 1.0;
      });
    } else {
      const waiting = this.agents.find((a) => a.state === "offscreen_wait");
      if (waiting) {
        waiting.stateTimer = waiting.stateDuration;
      }
    }
    return this.branchRig.worldPerchPoints[0].clone();
  }

  /**
   * Called when user taps the Christmas tree — startles perched tree birds!
   */
  public startleTreeBirds(camera?: THREE.PerspectiveCamera): void {
    this.agents.forEach((agent) => {
      if (agent.state === "perched_tree") {
        const roll = Math.random();
        if (roll < 0.45) {
          const branchSlot = agent.id % this.branchRig.worldPerchPoints.length;
          agent.perchSlotIndex = branchSlot;
          this.startFlight(
            agent,
            "flying_to_branch",
            this.branchRig.worldPerchPoints[branchSlot],
            0.75,
            0.82
          );
        } else if (roll < 0.72) {
          const floorSlot = agent.id % this.floorBranchRig.perchPoints.length;
          agent.perchSlotIndex = floorSlot;
          this.startFlight(
            agent,
            "flying_to_floor_branch",
            this.floorBranchRig.perchPoints[floorSlot],
            0.7,
            0.85
          );
        } else {
          this.startFlight(
            agent,
            "flying_away",
            this.getFarOffscreenPoint(agent.id + 1, camera),
            1.1,
            0.85
          );
        }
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
    // 1. Keep lower-right branch permanently anchored to the camera's lower-right viewport edge
    const targetBranchZ = -windX * 1.45;
    this.branchVelZ +=
      ((targetBranchZ - this.branchAngleZ) * 32 - this.branchVelZ * 5.2) * dt;
    this.branchAngleZ += this.branchVelZ * dt;

    // Responsive placement so the foreground branch & BOTH bird perches sit cleanly inside the lower-right on desktop AND mobile!
    const isPortrait = camera.aspect < 0.9;
    const distFromCam = isPortrait ? 4.85 : 4.45;
    const vHalf =
      Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distFromCam;
    const hHalf = vHalf * camera.aspect;

    this.tmpCamOffset.set(
      isPortrait ? hHalf * 0.98 : hHalf * 0.8,
      isPortrait ? -vHalf * 0.44 : -vHalf * 0.62,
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
      const { root, bodyGroup, headPivot, leftWingPivot, rightWingPivot, tailPivot, legsGroup } =
        agent.mesh;

      if (agent.state === "offscreen_wait") {
        setBirdOpacity(agent.mesh, 0);
        agent.stateTimer += dt;
        if (agent.stateTimer >= agent.stateDuration) {
          const freshSpawn = this.getFarOffscreenPoint(
            agent.style === "swooper"
              ? 1 + Math.floor(elapsed)
              : agent.id + Math.floor(elapsed * 3),
            camera
          );
          root.position.copy(freshSpawn);

          // Golden Crested Finch ("swooper") enters high from upper-left/sky toward upper tree or snow floor
          if (agent.style === "swooper") {
            const topMin = Math.max(0, this.wirePerchSlots.length - 4);
            const treeSlot =
              topMin + Math.floor(Math.random() * (this.wirePerchSlots.length - topMin));
            agent.perchSlotIndex = treeSlot;
            this.startFlight(
              agent,
              "flying_to_tree",
              this.wirePerchSlots[treeSlot],
              1.15
            );
            return;
          }

          const roll = Math.random();
          if (roll < 0.48) {
            const slot = agent.id % this.branchRig.worldPerchPoints.length;
            agent.perchSlotIndex = slot;
            this.startFlight(
              agent,
              "flying_to_branch",
              this.branchRig.worldPerchPoints[slot],
              0.75
            );
          } else if (roll < 0.76) {
            const floorSlot = agent.id % this.floorBranchRig.perchPoints.length;
            agent.perchSlotIndex = floorSlot;
            this.startFlight(
              agent,
              "flying_to_floor_branch",
              this.floorBranchRig.perchPoints[floorSlot],
              0.8
            );
          } else {
            const treeSlot = Math.floor(Math.random() * this.wirePerchSlots.length);
            agent.perchSlotIndex = treeSlot;
            this.startFlight(
              agent,
              "flying_to_tree",
              this.wirePerchSlots[treeSlot],
              0.9
            );
          }
        }
        return;
      }

      const isFlying =
        agent.state === "flying_to_branch" ||
        agent.state === "flying_to_floor_branch" ||
        agent.state === "flying_to_snow" ||
        agent.state === "flying_to_tree" ||
        agent.state === "flying_away";

      if (isFlying) {
        if (agent.state === "flying_to_branch") {
          agent.flightEnd.copy(
            this.branchRig.worldPerchPoints[agent.perchSlotIndex]
          );
        }
        agent.flightProgress = Math.min(
          agent.flightProgress + dt / agent.flightDuration,
          1
        );

        const tRaw = agent.flightProgress;
        const t =
          agent.state === "flying_away"
            ? tRaw * tRaw * (1.25 - 0.25 * tRaw)
            : 1 - Math.pow(1 - tRaw, 2.2);

        quadraticBezier(
          agent.flightStart,
          agent.flightControl,
          agent.flightEnd,
          t,
          this.tmpPos
        );
        quadraticBezier(
          agent.flightStart,
          agent.flightControl,
          agent.flightEnd,
          Math.min(t + 0.03, 1),
          this.tmpNextPos
        );

        // Swooper species glides longer with deeper wave-swoops; classic songbirds flap faster
        const boundFreq = agent.style === "swooper" ? 5.2 : 7.2;
        const boundAmp = agent.style === "swooper" ? 0.088 : 0.055;
        const boundingCycle = Math.sin(elapsed * boundFreq + agent.id * 2.5);
        const flapThreshold = agent.style === "swooper" ? 0.15 : -0.25;
        const isFlapBurst = boundingCycle > flapThreshold || tRaw > 0.78 || tRaw < 0.22;
        const boundDip = Math.sin(tRaw * Math.PI) * boundingCycle * boundAmp;
        root.position.copy(this.tmpPos);
        root.position.y += boundDip;

        // Smooth distance-based fade when flying far away or swooping in from far offscreen
        const distFromTree = root.position.distanceTo(new THREE.Vector3(0, 1.8, 0));
        if (agent.state === "flying_away") {
          const distFade = THREE.MathUtils.clamp(1 - (distFromTree - 5.2) / 4.2, 0, 1);
          const progressFade = THREE.MathUtils.clamp((1 - tRaw) * 3.5, 0, 1);
          setBirdOpacity(agent.mesh, Math.min(distFade, progressFade));
        } else {
          const enterFade = THREE.MathUtils.clamp(1 - (distFromTree - 6.8) / 3.8, 0, 1);
          setBirdOpacity(agent.mesh, enterFade);
        }

        this.tmpDir.subVectors(this.tmpNextPos, this.tmpPos);
        if (this.tmpDir.lengthSq() > 0.00001) {
          this.tmpDir.normalize();
          const yaw = Math.atan2(this.tmpDir.x, this.tmpDir.z);
          const pitch = -Math.asin(THREE.MathUtils.clamp(this.tmpDir.y, -0.7, 0.7));
          root.rotation.y = yaw;
          root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, pitch * 0.65, 0.22);
          const bank = THREE.MathUtils.clamp(
            (agent.flightControl.x - this.tmpPos.x) * 0.22,
            -0.42,
            0.42
          );
          root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, bank, 0.16);
        }

        if (isFlapBurst) {
          agent.wingPhase += dt * 44;
          const flapAngle = Math.sin(agent.wingPhase) * 0.92 + 0.15;
          leftWingPivot.rotation.set(0.18, 0.08, flapAngle);
          rightWingPivot.rotation.set(0.18, -0.08, -flapAngle);
        } else {
          leftWingPivot.rotation.z += (-0.65 - leftWingPivot.rotation.z) * 0.28;
          rightWingPivot.rotation.z += (0.65 - rightWingPivot.rotation.z) * 0.28;
        }

        const extendLegs = tRaw > 0.82 && agent.state !== "flying_away" ? 1 : 0;
        legsGroup.rotation.x += ((extendLegs ? 0 : -1.05) - legsGroup.rotation.x) * 0.25;
        bodyGroup.position.y += (0 - bodyGroup.position.y) * 0.2;
        headPivot.rotation.set(0, 0, 0);
        tailPivot.rotation.x = 0.08;

        if (agent.flightProgress >= 1) {
          if (agent.state === "flying_to_branch") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_branch";
            agent.stateTimer = 0;
            agent.stateDuration = 4.2 + Math.random() * 3.8;
            agent.tailFlick = 1.0;
            this.branchVelZ -= 0.18;
          } else if (agent.state === "flying_to_floor_branch") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_floor_branch";
            agent.stateTimer = 0;
            agent.stateDuration = 4.0 + Math.random() * 3.8;
            agent.tailFlick = 1.0;
            agent.baseYaw = 0.65 + (Math.random() - 0.5) * 0.9;
          } else if (agent.state === "flying_to_snow") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_snow";
            agent.stateTimer = 0;
            agent.stateDuration = 4.2 + Math.random() * 3.2;
            agent.tailFlick = 1.0;
            agent.baseYaw = Math.random() * Math.PI * 2;
          } else if (agent.state === "flying_to_tree") {
            setBirdOpacity(agent.mesh, 1);
            agent.state = "perched_tree";
            agent.stateTimer = 0;
            agent.stateDuration = 4.5 + Math.random() * 4.5;
            agent.tailFlick = 1.0;
            agent.baseYaw =
              Math.atan2(root.position.x, root.position.z) +
              (Math.random() - 0.5) * 0.9;
            onTreeLand?.();
          } else {
            setBirdOpacity(agent.mesh, 0);
            agent.state = "offscreen_wait";
            agent.stateTimer = 0;
            agent.stateDuration = 3.2 + Math.random() * 4.2;
          }
        }
        return;
      }

      // PERCHED BEHAVIOR (on lower-right branch, heavy floor log, or Christmas tree iron wire)
      setBirdOpacity(agent.mesh, 1);
      agent.stateTimer += dt;

      // Keep anchored cleanly to the screen-locked lower-right branch when perched on it
      if (agent.state === "perched_branch") {
        const baseSpot = this.branchRig.worldPerchPoints[agent.perchSlotIndex];
        root.position.copy(baseSpot);
        // Face generally leftward toward the Christmas tree regardless of camera orbit angle
        const camForwardYaw = Math.atan2(
          -camera.matrixWorld.elements[8],
          -camera.matrixWorld.elements[10]
        );
        agent.baseYaw = camForwardYaw - Math.PI * 0.45;
      }

      // Smoothly level body & fold wings neatly against sides
      root.rotation.x += (0 - root.rotation.x) * 0.18;
      root.rotation.z += (0 - root.rotation.z) * 0.18;
      root.rotation.y += (agent.baseYaw - root.rotation.y) * 0.12;

      leftWingPivot.rotation.x += (0.14 - leftWingPivot.rotation.x) * 0.24;
      leftWingPivot.rotation.y += (-0.32 - leftWingPivot.rotation.y) * 0.24;
      leftWingPivot.rotation.z += (-1.22 - leftWingPivot.rotation.z) * 0.24;

      rightWingPivot.rotation.x += (0.14 - rightWingPivot.rotation.x) * 0.24;
      rightWingPivot.rotation.y += (0.32 - rightWingPivot.rotation.y) * 0.24;
      rightWingPivot.rotation.z += (1.22 - rightWingPivot.rotation.z) * 0.24;

      legsGroup.rotation.x += (0 - legsGroup.rotation.x) * 0.25;

      // Snappy, curious avian head-look physics (quick turn -> hold -> tilt)
      agent.headLookTimer -= dt;
      if (agent.headLookTimer <= 0) {
        agent.headTargetYaw = (Math.random() - 0.5) * 1.45;
        agent.headTargetPitch = (Math.random() - 0.45) * 0.42;
        agent.headTargetRoll = (Math.random() - 0.5) * 0.34;
        agent.headLookTimer = 0.45 + Math.random() * 1.15;
      }
      // Fast snappy head rotation like a real songbird
      headPivot.rotation.y += (agent.headTargetYaw - headPivot.rotation.y) * 0.36;
      headPivot.rotation.x += (agent.headTargetPitch - headPivot.rotation.x) * 0.34;
      headPivot.rotation.z += (agent.headTargetRoll - headPivot.rotation.z) * 0.32;

      // Occasional playful little hop in place while perched
      agent.hopTimer -= dt;
      if (agent.hopTimer <= 0 && agent.hopProgress >= 1) {
        agent.hopProgress = 0;
        agent.hopTimer = 2.4 + Math.random() * 3.0;
        agent.baseYaw += (Math.random() - 0.5) * 0.65;
        agent.tailFlick = 0.65;
      }
      // Gentle alive breathing + foraging snow peck when on the snow floor
      if (agent.hopProgress < 1) {
        agent.hopProgress = Math.min(agent.hopProgress + dt * 4.8, 1);
        bodyGroup.position.y = Math.sin(agent.hopProgress * Math.PI) * 0.075;
      } else {
        bodyGroup.position.y = Math.sin(elapsed * 4.2 + agent.id) * 0.004;
      }

      if (agent.state === "perched_snow") {
        agent.peckTimer -= dt;
        if (agent.peckTimer <= 0) {
          agent.peckTimer = 0.9 + Math.random() * 1.4;
          agent.hopProgress = 0;
          agent.baseYaw += (Math.random() - 0.5) * 1.1;
        }
        // Quick curious pecking tilt toward the snow near gifts
        const peckDip =
          agent.peckTimer < 0.25 ? Math.sin((agent.peckTimer / 0.25) * Math.PI) * 0.55 : 0;
        bodyGroup.rotation.x = peckDip;
      } else {
        bodyGroup.rotation.x += (0 - bodyGroup.rotation.x) * 0.2;
      }

      // Tail balance flick right after landing or hopping
      agent.tailFlick = Math.max(0, agent.tailFlick - dt * 2.2);
      tailPivot.rotation.x =
        0.1 +
        Math.sin(elapsed * 3.2 + agent.id) * 0.05 +
        Math.sin(agent.tailFlick * Math.PI * 2) * agent.tailFlick * 0.28;

      // Decide next destination when perch duration completes
      if (agent.stateTimer >= agent.stateDuration) {
        if (agent.state === "perched_branch") {
          this.branchVelZ -= 0.14;
          const roll = Math.random();
          if (roll < 0.55) {
            const otherBirdTreeSlot = this.agents.find(
              (a) => a.id !== agent.id && a.state === "perched_tree"
            )?.perchSlotIndex;
            let treeSlot = Math.floor(Math.random() * this.wirePerchSlots.length);
            if (treeSlot === otherBirdTreeSlot) {
              treeSlot = (treeSlot + 1) % this.wirePerchSlots.length;
            }
            agent.perchSlotIndex = treeSlot;
            this.startFlight(
              agent,
              "flying_to_tree",
              this.wirePerchSlots[treeSlot],
              0.85
            );
          } else if (roll < 0.82) {
            const floorSlot = agent.id % this.floorBranchRig.perchPoints.length;
            agent.perchSlotIndex = floorSlot;
            this.startFlight(
              agent,
              "flying_to_floor_branch",
              this.floorBranchRig.perchPoints[floorSlot],
              0.8
            );
          } else {
            this.startFlight(
              agent,
              "flying_away",
              this.getFarOffscreenPoint(agent.id + Math.floor(elapsed), camera),
              1.1
            );
          }
        } else if (agent.state === "perched_floor_branch") {
          const roll = Math.random();
          if (roll < 0.52) {
            const treeSlot = Math.floor(Math.random() * this.wirePerchSlots.length);
            agent.perchSlotIndex = treeSlot;
            this.startFlight(
              agent,
              "flying_to_tree",
              this.wirePerchSlots[treeSlot],
              0.9
            );
          } else if (roll < 0.78) {
            const branchSlot = agent.id % this.branchRig.worldPerchPoints.length;
            agent.perchSlotIndex = branchSlot;
            this.startFlight(
              agent,
              "flying_to_branch",
              this.branchRig.worldPerchPoints[branchSlot],
              0.85
            );
          } else {
            this.startFlight(
              agent,
              "flying_away",
              this.getFarOffscreenPoint(agent.id + Math.floor(elapsed) + 2, camera),
              1.2
            );
          }
        } else if (agent.state === "perched_snow") {
          const roll = Math.random();
          if (roll < 0.5) {
            const topMin = Math.max(0, this.wirePerchSlots.length - 4);
            const treeSlot =
              topMin + Math.floor(Math.random() * (this.wirePerchSlots.length - topMin));
            agent.perchSlotIndex = treeSlot;
            this.startFlight(
              agent,
              "flying_to_tree",
              this.wirePerchSlots[treeSlot],
              1.15
            );
          } else if (roll < 0.82) {
            const branchSlot = agent.id % this.branchRig.worldPerchPoints.length;
            agent.perchSlotIndex = branchSlot;
            this.startFlight(
              agent,
              "flying_to_branch",
              this.branchRig.worldPerchPoints[branchSlot],
              0.9
            );
          } else {
            this.startFlight(
              agent,
              "flying_away",
              this.getFarOffscreenPoint(agent.id + Math.floor(elapsed) + 1, camera),
              1.25
            );
          }
        } else if (agent.state === "perched_tree") {
          if (agent.style === "swooper") {
            const roll = Math.random();
            if (roll < 0.45) {
              const snowSlot = Math.floor(Math.random() * SNOW_FORAGE_SLOTS.length);
              agent.perchSlotIndex = snowSlot;
              this.startFlight(
                agent,
                "flying_to_snow",
                SNOW_FORAGE_SLOTS[snowSlot],
                1.05
              );
            } else if (roll < 0.78) {
              const branchSlot = agent.id % this.branchRig.worldPerchPoints.length;
              agent.perchSlotIndex = branchSlot;
              this.startFlight(
                agent,
                "flying_to_branch",
                this.branchRig.worldPerchPoints[branchSlot],
                0.95
              );
            } else {
              this.startFlight(
                agent,
                "flying_away",
                this.getFarOffscreenPoint(agent.id + Math.floor(elapsed), camera),
                1.35
              );
            }
            return;
          }
          const roll = Math.random();
          if (roll < 0.34) {
            const branchSlot = agent.id % this.branchRig.worldPerchPoints.length;
            agent.perchSlotIndex = branchSlot;
            this.startFlight(
              agent,
              "flying_to_branch",
              this.branchRig.worldPerchPoints[branchSlot],
              0.75
            );
          } else if (roll < 0.58) {
            const floorSlot = agent.id % this.floorBranchRig.perchPoints.length;
            agent.perchSlotIndex = floorSlot;
            this.startFlight(
              agent,
              "flying_to_floor_branch",
              this.floorBranchRig.perchPoints[floorSlot],
              0.7
            );
          } else if (roll < 0.74) {
            const nextSlot = (agent.perchSlotIndex + 2) % this.wirePerchSlots.length;
            agent.perchSlotIndex = nextSlot;
            this.startFlight(
              agent,
              "flying_to_tree",
              this.wirePerchSlots[nextSlot],
              0.55,
              0.9
            );
          } else {
            this.startFlight(
              agent,
              "flying_away",
              this.getFarOffscreenPoint(agent.id + Math.floor(elapsed), camera),
              1.2
            );
          }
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
