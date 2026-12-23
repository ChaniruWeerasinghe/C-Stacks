"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  DEFAULT_TREE_CUSTOMIZATION,
  GiftDesign,
  RIBBON_COLORS,
  TREE_LIGHT_THEMES,
  TREE_ORNAMENT_THEMES,
  TREE_STYLES,
  TREE_TOPPER_FINISHES,
  TreeCustomization,
  TreeGift,
  TreeStyleId,
  TreeStyleOption,
} from "@/lib/tree/types";
import {
  getGiftPatternTexture,
  getSnowBumpTexture,
  getSnowSurfaceTexture,
  getSoftSnowSpriteTexture,
  getWarmBulbGlowTexture,
  getWovenLinenTexture,
} from "@/lib/tree/textures";
import { WinterBirdFlock } from "@/lib/tree/birds";
import { SnowyBunny } from "@/lib/tree/snowBunny";
import { buildTreeTopper } from "@/lib/tree/toppers";
import {
  LiveCardData,
  createLiveGreetingCardTexture,
  drawLiveGreetingCardCanvas,
} from "@/lib/tree/cardTexture";

export interface ChristmasTreeSceneHandle {
  captureSnapshot: () => string | null;
  resetCamera: () => void;
}

export type PreviewCardStage = "writing" | "tuck-in" | "sealed" | "pull-out";

interface ChristmasTreeSceneProps {
  treeStyle: TreeStyleId;
  treeCustomization?: TreeCustomization;
  layoutOffset?: "left-panel" | "right-panel" | "center";
  gifts: TreeGift[];
  previewGift?: GiftDesign | null;
  previewCardStage?: PreviewCardStage;
  previewCardText?: LiveCardData;
  selectedGiftId?: string | null;
  newestGiftId?: string | null;
  isDarkMode: boolean;
  onSelectGift?: (gift: TreeGift) => void;
}

function getBoxDimensions(shape: GiftDesign["shape"]): {
  w: number;
  h: number;
  d: number;
  isCylinder: boolean;
} {
  switch (shape) {
    case "tall":
      return { w: 0.34, h: 0.52, d: 0.34, isCylinder: false };
    case "flat":
      return { w: 0.52, h: 0.22, d: 0.42, isCylinder: false };
    case "hatbox":
      return { w: 0.42, h: 0.34, d: 0.42, isCylinder: true };
    case "cube":
    default:
      return { w: 0.4, h: 0.38, d: 0.4, isCylinder: false };
  }
}

function createGiftMaterial(design: GiftDesign): THREE.MeshStandardMaterial {
  const tex = getGiftPatternTexture(design.material, design.color);
  const baseColor = tex ? "#ffffff" : design.color;

  let roughness = 0.55;
  let metalness = 0.05;

  switch (design.material) {
    case "kraft":
      roughness = 0.88;
      metalness = 0.02;
      break;
    case "matte":
      roughness = 0.82;
      metalness = 0.03;
      break;
    case "glossy":
      roughness = 0.16;
      metalness = 0.12;
      break;
    case "metallic":
      roughness = 0.22;
      metalness = 0.82;
      break;
    case "holographic":
      roughness = 0.18;
      metalness = 0.65;
      break;
    default:
      roughness = 0.45;
      metalness = 0.06;
  }

  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(baseColor),
    map: tex ?? undefined,
    roughness,
    metalness,
  });
}

function createRibbonMaterial(ribbonHex: string): THREE.MeshStandardMaterial {
  const preset = RIBBON_COLORS.find(
    (r) => r.hex.toLowerCase() === ribbonHex.toLowerCase()
  );
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(ribbonHex),
    roughness: preset?.roughness ?? 0.32,
    metalness: preset?.metalness ?? 0.25,
  });
}

function createLiveGreetingCardMesh(
  cardTexture: THREE.CanvasTexture
): THREE.Group {
  const card = new THREE.Group();
  const edgeMat = new THREE.MeshStandardMaterial({
    color: "#E8DCC6",
    roughness: 0.72,
    metalness: 0.04,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: cardTexture,
    roughness: 0.62,
    metalness: 0.02,
  });
  const backMat = new THREE.MeshStandardMaterial({
    color: "#F5EEE0",
    roughness: 0.75,
    metalness: 0.02,
  });

  // Large, crisp tactile stationery card (0.78 x 0.54 in box-local space -> huge & sharp when scaled!)
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.54, 0.014),
    [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat]
  );
  body.castShadow = true;
  body.receiveShadow = true;
  card.add(body);

  return card;
}

const SHARED_GIFT_INTERIOR_MAT = new THREE.MeshStandardMaterial({
  color: "#221D1A",
  roughness: 0.95,
  metalness: 0.02,
});
const SHARED_BOW_KNOT_GEO = new THREE.SphereGeometry(0.032, 12, 12);
const SHARED_BOW_LOOP_GEO = new THREE.TorusGeometry(0.056, 0.015, 10, 20);
const SHARED_BOW_TAIL_GEO = new THREE.BoxGeometry(0.032, 0.006, 0.11);

function buildGiftBoxMesh(
  design: GiftDesign,
  withAnimatedLid = false,
  cardTexture?: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  const { w, h, d, isCylinder } = getBoxDimensions(design.shape);

  const boxMat = createGiftMaterial(design);
  const ribbonMat = createRibbonMaterial(design.ribbon);

  const lidHeight = Math.min(0.085, h * 0.26);
  const bodyHeight = h - lidHeight * 0.55;

  // Inner dark shadow hollow when lid opens
  const interiorMat = SHARED_GIFT_INTERIOR_MAT;

  // Hinged lid pivot at the back top rim so lid opens realistically
  const hingeZ = isCylinder ? -w * 0.5 : -d * 0.5;
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, bodyHeight, hingeZ);
  group.add(lidPivot);

  const lidContent = new THREE.Group();
  lidContent.position.set(0, 0, -hingeZ);
  lidPivot.add(lidContent);

  if (isCylinder) {
    const r = w * 0.5;
    const bodyGeo = new THREE.CylinderGeometry(r, r, bodyHeight, 28);
    const body = new THREE.Mesh(bodyGeo, boxMat);
    body.position.y = bodyHeight / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const interior = new THREE.Mesh(
      new THREE.CylinderGeometry(r - 0.022, r - 0.022, 0.02, 24),
      interiorMat
    );
    interior.position.y = bodyHeight - 0.006;
    group.add(interior);

    const lidGeo = new THREE.CylinderGeometry(r + 0.018, r + 0.018, lidHeight, 28);
    const lid = new THREE.Mesh(lidGeo, boxMat);
    lid.position.y = lidHeight * 0.22;
    lid.castShadow = true;
    lid.receiveShadow = true;
    lidContent.add(lid);

    // Body ribbons
    const ribWidth = 0.055;
    const ribA = new THREE.Mesh(
      new THREE.BoxGeometry(r * 2 + 0.02, bodyHeight, ribWidth),
      ribbonMat
    );
    ribA.position.y = bodyHeight / 2;
    ribA.castShadow = true;
    group.add(ribA);

    const ribB = new THREE.Mesh(
      new THREE.BoxGeometry(ribWidth, bodyHeight, r * 2 + 0.02),
      ribbonMat
    );
    ribB.position.y = bodyHeight / 2;
    ribB.castShadow = true;
    group.add(ribB);

    // Lid top ribbons
    const lRibA = new THREE.Mesh(
      new THREE.BoxGeometry(r * 2 + 0.046, lidHeight + 0.012, ribWidth),
      ribbonMat
    );
    lRibA.position.y = lidHeight * 0.22;
    lidContent.add(lRibA);

    const lRibB = new THREE.Mesh(
      new THREE.BoxGeometry(ribWidth, lidHeight + 0.012, r * 2 + 0.046),
      ribbonMat
    );
    lRibB.position.y = lidHeight * 0.22;
    lidContent.add(lRibB);
  } else {
    const bodyGeo = new THREE.BoxGeometry(w, bodyHeight, d);
    const body = new THREE.Mesh(bodyGeo, boxMat);
    body.position.y = bodyHeight / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const interior = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.036, d - 0.036),
      interiorMat
    );
    interior.rotation.x = -Math.PI / 2;
    interior.position.y = bodyHeight + 0.002;
    group.add(interior);

    const lidGeo = new THREE.BoxGeometry(w + 0.028, lidHeight, d + 0.028);
    const lid = new THREE.Mesh(lidGeo, boxMat);
    lid.position.y = lidHeight * 0.22;
    lid.castShadow = true;
    lid.receiveShadow = true;
    lidContent.add(lid);

    const ribWidth = Math.min(0.06, Math.min(w, d) * 0.16);
    const rib1 = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.018, bodyHeight, ribWidth),
      ribbonMat
    );
    rib1.position.y = bodyHeight / 2;
    rib1.castShadow = true;
    group.add(rib1);

    const rib2 = new THREE.Mesh(
      new THREE.BoxGeometry(ribWidth, bodyHeight, d + 0.018),
      ribbonMat
    );
    rib2.position.y = bodyHeight / 2;
    rib2.castShadow = true;
    group.add(rib2);

    const lRib1 = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.042, lidHeight + 0.012, ribWidth),
      ribbonMat
    );
    lRib1.position.y = lidHeight * 0.22;
    lidContent.add(lRib1);

    const lRib2 = new THREE.Mesh(
      new THREE.BoxGeometry(ribWidth, lidHeight + 0.012, d + 0.042),
      ribbonMat
    );
    lRib2.position.y = lidHeight * 0.22;
    lidContent.add(lRib2);
  }

  // Sculpted 3D ribbon bow mounted on top of the hinged lid
  const bowGroup = new THREE.Group();
  bowGroup.position.y = lidHeight * 0.72 + 0.012;

  const knot = new THREE.Mesh(SHARED_BOW_KNOT_GEO, ribbonMat);
  knot.scale.set(1, 0.72, 1);
  bowGroup.add(knot);

  const loopAngles = [0, Math.PI, Math.PI * 0.42, Math.PI * 1.42];
  loopAngles.forEach((angle, idx) => {
    const loop = new THREE.Mesh(SHARED_BOW_LOOP_GEO, ribbonMat);
    const isSecondary = idx >= 2;
    loop.scale.set(isSecondary ? 0.82 : 1.05, isSecondary ? 0.58 : 0.7, 0.85);
    loop.rotation.y = angle;
    loop.rotation.z = 0.42;
    loop.position.set(
      Math.cos(angle) * (isSecondary ? 0.042 : 0.055),
      0.026,
      -Math.sin(angle) * (isSecondary ? 0.042 : 0.055)
    );
    loop.castShadow = true;
    bowGroup.add(loop);
  });

  [-1, 1].forEach((dir) => {
    const tail = new THREE.Mesh(SHARED_BOW_TAIL_GEO, ribbonMat);
    tail.position.set(dir * 0.048, 0.004, 0.052);
    tail.rotation.y = dir * 0.45;
    bowGroup.add(tail);
  });

  lidContent.add(bowGroup);

  if (withAnimatedLid && cardTexture) {
    const cardMesh = createLiveGreetingCardMesh(cardTexture);
    cardMesh.position.set(0, bodyHeight + 0.38, 0.1);
    cardMesh.visible = true;
    group.add(cardMesh);
    group.userData.lidPivot = lidPivot;
    group.userData.cardMesh = cardMesh;
    group.userData.bodyHeight = bodyHeight;
  }

  return group;
}

function createFluffySnowClumpMesh(
  material: THREE.MeshStandardMaterial,
  baseScale: number,
  seed: number
): THREE.Group {
  const clump = new THREE.Group();
  // Build an organic multi-puff pillowy snow cluster resembling real snow caught on pine boughs
  const puffs = [
    { x: 0, y: 0.015, z: 0, sx: 1.0, sy: 0.56, sz: 0.82 },
    { x: 0.068, y: 0.008, z: 0.024, sx: 0.72, sy: 0.48, sz: 0.68 },
    { x: -0.064, y: 0.01, z: -0.018, sx: 0.68, sy: 0.45, sz: 0.64 },
  ];

  puffs.forEach((p, idx) => {
    const geo = new THREE.SphereGeometry(0.095, 14, 10);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const noise =
        1 +
        Math.sin(vx * 36 + seed + idx) * 0.16 +
        Math.cos(vz * 32 + seed * 1.4 - idx) * 0.14;
      const flatY = vy < 0 ? vy * 0.52 : vy * 1.05;
      pos.setXYZ(i, vx * p.sx * noise, flatY * p.sy * noise, vz * p.sz * noise);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(p.x, p.y, p.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    clump.add(mesh);
  });

  clump.scale.setScalar(baseScale);
  return clump;
}

interface TreeSnowClumpState {
  mesh: THREE.Group;
  baseScale: number;
  state: "on_tree" | "falling" | "regrowing";
  timer: number;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  fallingClone: THREE.Group | null;
}

function buildSculptedPineTree(
  style: TreeStyleOption,
  customization: TreeCustomization
): {
  treeGroup: THREE.Group;
  swayLower: THREE.Group;
  swayMid: THREE.Group;
  swayTop: THREE.Group;
  bulbMaterials: THREE.MeshStandardMaterial[];
  bulbHalos: THREE.Sprite[];
  fairyPointLights: THREE.PointLight[];
  baublePivots: { group: THREE.Group; phase: number; amp: number }[];
  wirePerchPoints: THREE.Vector3[];
  snowClumps: TreeSnowClumpState[];
  starMesh: THREE.Object3D;
} {
  const lightTheme =
    TREE_LIGHT_THEMES.find((t) => t.id === customization.lightTheme) ??
    TREE_LIGHT_THEMES[0];
  const ornamentTheme = TREE_ORNAMENT_THEMES.find(
    (t) => t.id === customization.ornamentTheme
  );
  const ornamentPalette =
    ornamentTheme && ornamentTheme.palette.length > 0
      ? ornamentTheme.palette
      : style.ornamentPalette;
  const topper =
    TREE_TOPPER_FINISHES.find((t) => t.id === customization.topperFinish) ??
    TREE_TOPPER_FINISHES[0];
  const showSnowTips =
    customization.snowLevel === "heavy" ||
    (customization.snowLevel === "light" && style.snowTips);
  const treeGroup = new THREE.Group();

  // 3-stage nested flex hierarchy for realistic evergreen wind physics
  const swayLower = new THREE.Group();
  swayLower.position.y = 0.25;
  treeGroup.add(swayLower);

  const swayMid = new THREE.Group();
  swayMid.position.y = 1.05;
  swayLower.add(swayMid);

  const swayTop = new THREE.Group();
  swayTop.position.y = 0.95;
  swayMid.add(swayTop);

  const bulbMaterials: THREE.MeshStandardMaterial[] = [];
  const bulbHalos: THREE.Sprite[] = [];
  const fairyPointLights: THREE.PointLight[] = [];
  const baublePivots: { group: THREE.Group; phase: number; amp: number }[] = [];

  // Wooden trunk (high-segment smooth cylinder)
  const trunkMat = new THREE.MeshStandardMaterial({
    color: "#4A3322",
    roughness: 0.9,
    metalness: 0.02,
  });
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.18, 0.78, 28),
    trunkMat
  );
  trunk.position.y = 0.39;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  // Smooth high-segment inner cores per flex zone
  const coreMat = new THREE.MeshStandardMaterial({
    color: style.foliagePrimary,
    roughness: 0.84,
    metalness: 0.03,
  });
  const coreLower = new THREE.Mesh(new THREE.ConeGeometry(0.96, 1.4, 32), coreMat);
  coreLower.position.y = 1.05;
  coreLower.castShadow = true;
  coreLower.receiveShadow = true;
  swayLower.add(coreLower);

  const coreMid = new THREE.Mesh(new THREE.ConeGeometry(0.66, 1.2, 32), coreMat);
  coreMid.position.y = 0.62;
  coreMid.castShadow = true;
  coreMid.receiveShadow = true;
  swayMid.add(coreMid);

  const coreTop = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.02, 28), coreMat);
  coreTop.position.y = 0.52;
  coreTop.castShadow = true;
  coreTop.receiveShadow = true;
  swayTop.add(coreTop);

  // Clean, smooth, high-segment 8-tier sculpted conifer boughs (no spiky clutter, smooth high-poly silhouettes)
  const primaryFoliageMat = new THREE.MeshStandardMaterial({
    color: style.foliagePrimary,
    roughness: 0.78,
    metalness: 0.04,
  });
  const secondaryFoliageMat = new THREE.MeshStandardMaterial({
    color: style.foliageSecondary,
    roughness: 0.74,
    metalness: 0.04,
  });
  const snowTipMat = new THREE.MeshStandardMaterial({
    color: "#F7F3EB",
    roughness: 0.68,
    metalness: 0.02,
  });

  const tiers = [
    { worldY: 0.76, radius: 1.24, fronds: 16, frondLen: 0.68, frondRad: 0.25 },
    { worldY: 1.08, radius: 1.12, fronds: 15, frondLen: 0.64, frondRad: 0.23 },
    { worldY: 1.4, radius: 0.98, fronds: 14, frondLen: 0.58, frondRad: 0.21 },
    { worldY: 1.72, radius: 0.84, fronds: 12, frondLen: 0.52, frondRad: 0.19 },
    { worldY: 2.04, radius: 0.7, fronds: 11, frondLen: 0.45, frondRad: 0.17 },
    { worldY: 2.34, radius: 0.55, fronds: 10, frondLen: 0.39, frondRad: 0.15 },
    { worldY: 2.64, radius: 0.4, fronds: 8, frondLen: 0.32, frondRad: 0.13 },
    { worldY: 2.92, radius: 0.25, fronds: 7, frondLen: 0.24, frondRad: 0.11 },
  ];

  tiers.forEach((tier, tierIdx) => {
    const tierOffset = tierIdx * 0.38;
    const parent =
      tier.worldY < 1.5 ? swayLower : tier.worldY < 2.3 ? swayMid : swayTop;
    const boneBaseY =
      tier.worldY < 1.5 ? 0.25 : tier.worldY < 2.3 ? 1.3 : 2.25;
    const localY = tier.worldY - boneBaseY;

    // Smooth high-segment under-collar
    const collar = new THREE.Mesh(
      new THREE.ConeGeometry(tier.radius * 0.92, 0.44, 32),
      tierIdx % 2 === 0 ? primaryFoliageMat : secondaryFoliageMat
    );
    collar.position.y = localY + 0.12;
    collar.castShadow = true;
    collar.receiveShadow = true;
    parent.add(collar);

    // Smooth radial pine boughs (18-segment cones instead of low-poly 7-sided triangles)
    const mainTuftGeo = new THREE.ConeGeometry(tier.frondRad, tier.frondLen, 18);
    const upperSprayGeo = new THREE.ConeGeometry(
      tier.frondRad * 0.62,
      tier.frondLen * 0.72,
      16
    );
    const snowCapGeo = showSnowTips
      ? new THREE.ConeGeometry(tier.frondRad * 0.46, tier.frondLen * 0.36, 14)
      : null;

    for (let i = 0; i < tier.fronds; i++) {
      const angle = (i / tier.fronds) * Math.PI * 2 + tierOffset;
      const bough = new THREE.Group();
      bough.position.set(0, localY + 0.04, 0);
      bough.rotation.y = angle;

      const mainTuft = new THREE.Mesh(
        mainTuftGeo,
        (i + tierIdx) % 2 === 0 ? primaryFoliageMat : secondaryFoliageMat
      );
      mainTuft.rotation.z = -Math.PI * 0.38;
      mainTuft.position.set(tier.radius * 0.68, -0.04, 0);
      mainTuft.scale.set(0.85, 1.0, 1.18);
      mainTuft.castShadow = true;
      mainTuft.receiveShadow = true;
      bough.add(mainTuft);

      const upperSpray = new THREE.Mesh(upperSprayGeo, secondaryFoliageMat);
      upperSpray.rotation.z = -Math.PI * 0.31;
      upperSpray.position.set(tier.radius * 0.56, 0.06, 0.03);
      upperSpray.castShadow = true;
      upperSpray.receiveShadow = true;
      bough.add(upperSpray);

      if (snowCapGeo && (i + tierIdx) % 2 === 0) {
        const snowCap = new THREE.Mesh(snowCapGeo, snowTipMat);
        snowCap.rotation.z = -Math.PI * 0.38;
        snowCap.position.set(tier.radius * 0.82, -0.02, 0);
        bough.add(snowCap);
      }

      parent.add(bough);
    }
  });

  // Smooth top pine spire
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.42, 24),
    secondaryFoliageMat
  );
  spire.position.y = 0.99;
  spire.castShadow = true;
  spire.receiveShadow = true;
  swayTop.add(spire);

  // Spiral dark-iron fairy light wire wrapping gracefully around the tree
  const spiralPoints: THREE.Vector3[] = [];
  const totalSpiralSteps = 140;
  const turns = 5.4;
  for (let i = 0; i <= totalSpiralSteps; i++) {
    const t = i / totalSpiralSteps;
    const y = 0.53 + t * 2.38;
    const radius = (1 - t * 0.82) * 1.25 + 0.06;
    const angle = t * Math.PI * 2 * turns;
    spiralPoints.push(
      new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    );
  }

  const garlandCurve = new THREE.CatmullRomCurve3(spiralPoints);
  const wireGeo = new THREE.TubeGeometry(garlandCurve, 160, 0.01, 10, false);
  const wireMat = new THREE.MeshStandardMaterial({
    color: "#2B2622",
    roughness: 0.45,
    metalness: 0.65,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  wireMesh.castShadow = true;
  swayLower.add(wireMesh);

  // Sample 360° wire perch spots strictly at mid-spans between fairy bulbs (in swayLower local space)
  const wirePerchPoints: THREE.Vector3[] = [];
  for (let i = 9; i <= 53; i++) {
    const t = (i + 0.5) / 62;
    const pt = garlandCurve.getPoint(t);
    wirePerchPoints.push(new THREE.Vector3(pt.x, pt.y + 0.012, pt.z));
  }

  // Glowing micro-bulbs + soft additive light halos + real light-casting PointLights along the wire
  const bulbGeo = new THREE.SphereGeometry(0.027, 14, 14);
  const glowTex = getWarmBulbGlowTexture();
  const bulbCount = 62;
  const lightBulbIndices = new Set([7, 17, 27, 37, 47, 55]);

  for (let i = 1; i < bulbCount; i++) {
    const t = i / bulbCount;
    const pt = garlandCurve.getPoint(t);
    const bulbColor = lightTheme.colors[(i - 1) % lightTheme.colors.length];
    const bulbMat = new THREE.MeshStandardMaterial({
      color: bulbColor,
      emissive: new THREE.Color(bulbColor),
      emissiveIntensity: 1.65,
      roughness: 0.15,
    });
    bulbMaterials.push(bulbMat);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.copy(pt);
    swayLower.add(bulb);

    // Visible radial halo matching this exact bulb's color
    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: new THREE.Color(bulbColor),
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.copy(pt);
    halo.scale.set(0.24, 0.24, 1);
    swayLower.add(halo);
    bulbHalos.push(halo);

    // Real physical PointLights evenly spiralling around the tree so light spreads onto the pine boughs!
    if (lightBulbIndices.has(i)) {
      const pColor =
        lightTheme.colors.length > 1 ? bulbColor : lightTheme.pointColor;
      const pLight = new THREE.PointLight(pColor, 0.95, 2.35, 1.8);
      pLight.position.set(pt.x * 1.08, pt.y, pt.z * 1.08);
      swayLower.add(pLight);
      fairyPointLights.push(pLight);
    }
  }

  // Smooth high-segment glass baubles with brass crown caps
  const baubleGeo = new THREE.SphereGeometry(0.072, 28, 28);
  const capGeo = new THREE.CylinderGeometry(0.02, 0.024, 0.03, 14);
  const capMat = new THREE.MeshStandardMaterial({
    color: "#D4AE6A",
    metalness: 0.88,
    roughness: 0.2,
  });

  const baubleCount = 26;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < baubleCount; i++) {
    const t = 0.06 + (i / baubleCount) * 0.84;
    const worldY = 0.88 + t * 2.26;
    const radius = (1 - t * 0.82) * 1.18 + 0.06;
    const angle = i * goldenAngle * 2.15;
    const colorHex = ornamentPalette[i % ornamentPalette.length];

    const parent = worldY < 1.5 ? swayLower : worldY < 2.3 ? swayMid : swayTop;
    const boneBaseY = worldY < 1.5 ? 0.25 : worldY < 2.3 ? 1.3 : 2.25;

    const scale = 0.86 + (i % 3) * 0.12;
    const ornamentPivot = new THREE.Group();
    ornamentPivot.position.set(
      Math.cos(angle) * radius,
      worldY - boneBaseY,
      Math.sin(angle) * radius
    );

    const isMetallic = i % 3 === 1;
    const baubleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: isMetallic ? 0.14 : 0.24,
      metalness: isMetallic ? 0.82 : 0.16,
    });

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = -0.015;
    ornamentPivot.add(cap);

    const ball = new THREE.Mesh(baubleGeo, baubleMat);
    ball.scale.setScalar(scale);
    ball.position.y = -0.085 * scale;
    ball.castShadow = true;
    ornamentPivot.add(ball);

    parent.add(ornamentPivot);
    baublePivots.push({
      group: ornamentPivot,
      phase: i * 1.37,
      amp: 0.85 + (i % 4) * 0.2,
    });
  }

  // Handcrafted customizable 3D Topper (Star, Unicorn, Heart, Snowflake, Crown, Moon, Bow, Angel)
  const starMesh = buildTreeTopper(
    customization.topperShape ?? "star",
    topper
  );
  starMesh.position.y = 1.3;
  swayTop.add(starMesh);

  const starLight = new THREE.PointLight(lightTheme.pointColor, 0.85, 2.2, 1.8);
  starLight.position.set(0, 1.32, 0.18);
  swayTop.add(starLight);
  fairyPointLights.push(starLight);

  // Fluffy snow clumps gathered naturally here & there across the tree boughs (not covering the whole tree!)
  const treeSnowMat = new THREE.MeshStandardMaterial({
    color: "#F8FAFC",
    bumpMap: getSnowBumpTexture(),
    bumpScale: 0.018,
    roughness: 0.82,
    metalness: 0.02,
  });

  const snowClumps: TreeSnowClumpState[] = [];
  const clumpPlacements = [
    { tier: 0, angle: 0.35, radius: 1.04, worldY: 0.88, scale: 1.15 },
    { tier: 0, angle: 2.05, radius: 1.02, worldY: 0.86, scale: 1.05 },
    { tier: 0, angle: 3.9, radius: 1.05, worldY: 0.88, scale: 1.2 },
    { tier: 1, angle: 1.18, radius: 0.94, worldY: 1.2, scale: 1.08 },
    { tier: 1, angle: 2.95, radius: 0.92, worldY: 1.18, scale: 0.96 },
    { tier: 1, angle: 5.1, radius: 0.96, worldY: 1.21, scale: 1.12 },
    { tier: 2, angle: 0.52, radius: 0.82, worldY: 1.52, scale: 0.98 },
    { tier: 2, angle: 2.42, radius: 0.8, worldY: 1.5, scale: 1.08 },
    { tier: 2, angle: 4.35, radius: 0.83, worldY: 1.53, scale: 0.92 },
    { tier: 3, angle: 1.55, radius: 0.69, worldY: 1.84, scale: 0.92 },
    { tier: 3, angle: 3.55, radius: 0.71, worldY: 1.85, scale: 1.0 },
    { tier: 3, angle: 5.65, radius: 0.68, worldY: 1.83, scale: 0.86 },
    { tier: 4, angle: 0.85, radius: 0.57, worldY: 2.15, scale: 0.84 },
    { tier: 4, angle: 2.8, radius: 0.56, worldY: 2.14, scale: 0.9 },
    { tier: 5, angle: 1.85, radius: 0.44, worldY: 2.45, scale: 0.78 },
    { tier: 5, angle: 4.45, radius: 0.45, worldY: 2.46, scale: 0.82 },
    { tier: 6, angle: 0.4, radius: 0.31, worldY: 2.75, scale: 0.7 },
    { tier: 6, angle: 3.25, radius: 0.3, worldY: 2.74, scale: 0.66 },
  ];

  const activePlacements =
    customization.snowLevel === "none"
      ? []
      : customization.snowLevel === "heavy"
        ? clumpPlacements
        : clumpPlacements.filter((_, i) => i % 2 === 0);

  activePlacements.forEach((cp, idx) => {
    const parent =
      cp.worldY < 1.5 ? swayLower : cp.worldY < 2.3 ? swayMid : swayTop;
    const boneBaseY =
      cp.worldY < 1.5 ? 0.25 : cp.worldY < 2.3 ? 1.3 : 2.25;
    const sizeScale = customization.snowLevel === "heavy" ? cp.scale * 1.18 : cp.scale;
    const clumpMesh = createFluffySnowClumpMesh(treeSnowMat, sizeScale, idx * 2.17);
    clumpMesh.position.set(
      Math.cos(cp.angle) * cp.radius,
      cp.worldY - boneBaseY,
      Math.sin(cp.angle) * cp.radius
    );
    clumpMesh.rotation.y = -cp.angle + Math.PI / 2;
    clumpMesh.rotation.x = 0.22;
    parent.add(clumpMesh);

    snowClumps.push({
      mesh: clumpMesh,
      baseScale: sizeScale,
      state: "on_tree",
      timer: 0,
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      fallingClone: null,
    });
  });

  treeGroup.userData.isTree = true;
  return {
    treeGroup,
    swayLower,
    swayMid,
    swayTop,
    bulbMaterials,
    bulbHalos,
    fairyPointLights,
    baublePivots,
    wirePerchPoints,
    snowClumps,
    starMesh,
  };
}

/**
 * Continuous seamless heightfield for ONE unified snow blanket across the entire plinth floor.
 * Layered non-parallel drift waves + deep organic banks around the trunk & heavy fallen log — zero separate pieces.
 */
function getSnowHeightAt(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const edgeFade = THREE.MathUtils.clamp(
    1 - Math.pow(Math.max(0, r - 1.92) / 0.5, 2.2),
    0,
    1
  );

  // Thick, plush base layer of snow
  let h = 0.068;

  // Flowing continuous wind-sculpted drifts (smooth organic fluid-like contours)
  h +=
    (Math.sin(x * 1.35 + z * 0.78) * 0.032 +
      Math.cos(x * 0.98 - z * 1.65 + 0.65) * 0.028 +
      Math.sin(x * 2.35 + z * 1.95 + 1.3) * 0.014 +
      Math.cos(x * 3.85 - z * 2.95 + 0.35) * 0.008 +
      Math.sin(x * 5.6 + z * 4.4 + 2.1) * 0.004) *
    edgeFade;

  // Smooth continuous snow mound rising organically around the tree trunk
  h += Math.exp(-(r * r) / 0.52) * 0.145;

  // Soft snow bank wrapping seamlessly around the heavy fallen floor log (-1.38, 0.88)
  const dxLog = x - -1.38;
  const dzLog = z - 0.88;
  const logDistSq = dxLog * dxLog * 0.62 + dzLog * dzLog * 1.15;
  h += Math.exp(-logDistSq / 0.55) * 0.095 * edgeFade;

  // Broad sweeping wind-drifted snow ridge behind the tree
  const dxBank = x - -0.78;
  const dzBank = z - -1.18;
  h += Math.exp(-(dxBank * dxBank + dzBank * dzBank) / 1.15) * 0.088 * edgeFade;

  // Gentle counter-drift on the right side for natural balance
  const dxRight = x - 1.18;
  const dzRight = z - -0.68;
  h += Math.exp(-(dxRight * dxRight + dzRight * dzRight) / 0.92) * 0.062 * edgeFade;

  // Soft organic wave right along the plinth rim so it sits thick like drifted snow
  return Math.max(0.012, h * (0.28 + 0.72 * edgeFade));
}

function buildSculptedSnowFloor(isMobile = false): THREE.BufferGeometry {
  const maxR = 2.42;
  const radialSegs = isMobile ? 42 : 64;
  const thetaSegs = isMobile ? 84 : 128;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const troughColor = new THREE.Color("#D4DFEE");
  const crestColor = new THREE.Color("#FFFFFF");
  const tmpCol = new THREE.Color();

  const pushVertex = (x: number, y: number, z: number) => {
    positions.push(x, y, z);
    uvs.push(x / (maxR * 2) + 0.5, z / (maxR * 2) + 0.5);
    // Smooth natural ambient shading: icy blue-white in low valleys, pure bright white on crests
    const t = THREE.MathUtils.clamp((y - 0.025) / 0.16, 0, 1);
    tmpCol.copy(troughColor).lerp(crestColor, t);
    colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
  };

  // Center vertex
  pushVertex(0, getSnowHeightAt(0, 0), 0);

  for (let ri = 1; ri <= radialSegs; ri++) {
    const r = (ri / radialSegs) * maxR;
    for (let ti = 0; ti < thetaSegs; ti++) {
      const ang = (ti / thetaSegs) * Math.PI * 2;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      // Tuck outer rim gently down over the top edge of the plinth for a seamless thick blanket look
      const y = ri === radialSegs ? -0.018 : getSnowHeightAt(x, z);
      pushVertex(x, y, z);
    }
  }

  // Inner fan triangles (CCW looking down from +Y so normals face up)
  for (let ti = 0; ti < thetaSegs; ti++) {
    const next = (ti + 1) % thetaSegs;
    indices.push(0, 1 + next, 1 + ti);
  }

  // Concentric rings
  for (let ri = 1; ri < radialSegs; ri++) {
    const ringA = 1 + (ri - 1) * thetaSegs;
    const ringB = 1 + ri * thetaSegs;
    for (let ti = 0; ti < thetaSegs; ti++) {
      const next = (ti + 1) % thetaSegs;
      const a = ringA + ti;
      const b = ringA + next;
      const c = ringB + ti;
      const d = ringB + next;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Intelligent, terrain-aware & collision-free gift placer for up to 20 boxes on PC / 10 on mobile
const MAX_PC_VISIBLE_GIFTS = 20;
const MAX_MOBILE_VISIBLE_GIFTS = 10;

interface PlacedGiftSlot {
  x: number;
  z: number;
  rotY: number;
  baseY: number;
  radius: number;
}

const LOG_COS = Math.cos(0.42);
const LOG_SIN = Math.sin(0.42);

function isOverlappingFallenLog(x: number, z: number, boxRadius: number): boolean {
  const dx = x - -1.38;
  const dz = z - 0.88;
  // Transform into the floor log's local XZ frame (matching buildHeavyFloorBranch rotation.y = 0.42)
  const lx = dx * LOG_COS - dz * LOG_SIN;
  const lz = dx * LOG_SIN + dz * LOG_COS;
  return (
    lx >= -0.88 - boxRadius &&
    lx <= 0.98 + boxRadius &&
    lz >= -0.58 - boxRadius &&
    lz <= 0.34 + boxRadius
  );
}

function getGiftSnowSupport(
  x: number,
  z: number,
  rotY: number,
  shape: GiftDesign["shape"]
): { baseY: number; slopeSpread: number } {
  const { w, d, isCylinder } = getBoxDimensions(shape);
  const hw = w * 0.54;
  const hd = d * 0.54;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);

  const offsets: [number, number][] = isCylinder
    ? [
        [0, 0],
        ...Array.from({ length: 12 }, (_, idx): [number, number] => {
          const ang = (idx / 12) * Math.PI * 2;
          return [Math.cos(ang) * hw, Math.sin(ang) * hw];
        }),
      ]
    : [
        [0, 0],
        [-hw, -hd],
        [hw, -hd],
        [-hw, hd],
        [hw, hd],
        [-hw, 0],
        [hw, 0],
        [0, -hd],
        [0, hd],
        [-hw * 0.5, -hd * 0.5],
        [hw * 0.5, -hd * 0.5],
        [-hw * 0.5, hd * 0.5],
        [hw * 0.5, hd * 0.5],
      ];

  let minSnow = Infinity;
  let maxSnow = -Infinity;

  for (const [lx, lz] of offsets) {
    const wx = x + lx * cos + lz * sin;
    const wz = z - lx * sin + lz * cos;
    const h = getSnowHeightAt(wx, wz);
    if (h < minSnow) minSnow = h;
    if (h > maxSnow) maxSnow = h;
  }

  // Always anchor cleanly ABOVE the highest snow point under the full footprint + rim
  const baseY = Math.max(0.032, maxSnow + 0.014);
  return { baseY, slopeSpread: maxSnow - minSnow };
}

function computeIntelligentGiftPlacements(gifts: TreeGift[]): PlacedGiftSlot[] {
  const placed: PlacedGiftSlot[] = [];

  // Candidate rings well clear of the lowest pine tier overhang (~1.18-1.26m) and comfortably inside the plinth rim (2.38m)
  const candidateRings = [
    { radius: 1.32, count: 28, angleOffset: 0.14 },
    { radius: 1.64, count: 34, angleOffset: 0.06 },
    { radius: 1.94, count: 40, angleOffset: 0.21 },
  ];

  // Build ordered angle sweeps starting from the camera-facing front (+Z => angle ~ PI/2) outward cleanly left & right
  const rawCandidates: { x: number; z: number; angle: number; radius: number; ringIdx: number }[] = [];
  candidateRings.forEach((ring, ringIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const signedIdx = i % 2 === 0 ? i / 2 : -Math.ceil(i / 2);
      const angle = Math.PI * 0.5 + (signedIdx / ring.count) * Math.PI * 2 + ring.angleOffset;
      rawCandidates.push({
        x: Math.cos(angle) * ring.radius,
        z: Math.sin(angle) * ring.radius,
        angle,
        radius: ring.radius,
        ringIdx,
      });
    }
  });

  gifts.forEach((gift, giftIdx) => {
    const { w, h, d, isCylinder } = getBoxDimensions(gift.design.shape);
    const boxRadius = isCylinder ? w * 0.54 : Math.hypot(w, d) * 0.5;
    // Tall/cube boxes sit slightly further from lowest boughs so needles never clip into the bow
    const minTreeClearance = h >= 0.36 ? 1.3 : 1.24;
    const maxRimRadius = 2.28 - boxRadius;

    let bestSlot: PlacedGiftSlot | null = null;
    let bestScore = Infinity;

    for (const minGap of [0.08, 0.02, 0]) {
      for (const cand of rawCandidates) {
        if (cand.radius < minTreeClearance || cand.radius > maxRimRadius) continue;
        if (isOverlappingFallenLog(cand.x, cand.z, boxRadius)) continue;

        let collides = false;
        let minNeighborGap = Infinity;
        for (const prev of placed) {
          const dist = Math.hypot(cand.x - prev.x, cand.z - prev.z);
          const req = prev.radius + boxRadius + minGap;
          if (dist < req) {
            collides = true;
            break;
          }
          if (dist - req < minNeighborGap) minNeighborGap = dist - req;
        }
        if (collides) continue;

        const rotY = -cand.angle + Math.PI * 0.48 + ((giftIdx % 3) - 1) * 0.14;
        const { baseY, slopeSpread } = getGiftSnowSupport(
          cand.x,
          cand.z,
          rotY,
          gift.design.shape
        );

        // Front-arc preference (-1..+1 -> 0 at front +Z, higher toward rear -Z) so initial gifts look framed nicely
        const frontDist = Math.abs(Math.atan2(Math.sin(cand.angle - Math.PI * 0.5), Math.cos(cand.angle - Math.PI * 0.5)));
        // Prefer inner ring earlier, gently push taller boxes outward so they never block smaller boxes behind
        const heightRingPenalty =
          h >= 0.46 && cand.ringIdx === 0 ? 0.55 : h <= 0.24 && cand.ringIdx === 2 ? 0.35 : 0;

        const score =
          cand.ringIdx * 0.72 +
          frontDist * 0.48 +
          slopeSpread * 9.5 +
          heightRingPenalty -
          Math.min(0.4, minNeighborGap) * 0.2;

        if (score < bestScore) {
          bestScore = score;
          bestSlot = {
            x: cand.x,
            z: cand.z,
            rotY,
            baseY,
            radius: boxRadius,
          };
        }
      }
      if (bestSlot) break;
    }

    if (!bestSlot) {
      let fx = 0;
      let fz = 1.6;
      for (let step = 0; step < 36; step++) {
        const fallbackAngle = Math.PI * 0.5 + (giftIdx + step) * 2.39996;
        const fallbackR = Math.min(maxRimRadius, Math.max(minTreeClearance, 1.44 + (step % 4) * 0.14));
        const cx = Math.cos(fallbackAngle) * fallbackR;
        const cz = Math.sin(fallbackAngle) * fallbackR;
        if (!isOverlappingFallenLog(cx, cz, boxRadius)) {
          fx = cx;
          fz = cz;
          break;
        }
      }
      const rotY = -Math.atan2(fz, fx) + Math.PI * 0.48;
      const { baseY } = getGiftSnowSupport(fx, fz, rotY, gift.design.shape);
      bestSlot = { x: fx, z: fz, rotY, baseY, radius: boxRadius };
    }

    placed.push(bestSlot);
  });

  return placed;
}

export const ChristmasTreeScene = forwardRef<
  ChristmasTreeSceneHandle,
  ChristmasTreeSceneProps
>(function ChristmasTreeScene(
  {
    treeStyle,
    treeCustomization,
    layoutOffset = "center",
    gifts,
    previewGift,
    previewCardStage = "sealed",
    previewCardText,
    selectedGiftId,
    newestGiftId,
    isDarkMode,
    onSelectGift,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  // Keep latest callbacks/props accessible inside Three.js event handlers
  const onSelectGiftRef = useRef(onSelectGift);
  onSelectGiftRef.current = onSelectGift;

  const giftsRef = useRef(gifts);
  giftsRef.current = gifts;

  // Scene refs for incremental updates without rebuilding WebGL context
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const treeMountRef = useRef<THREE.Group | null>(null);
  const giftsMountRef = useRef<THREE.Group | null>(null);
  const previewMountRef = useRef<THREE.Group | null>(null);
  const plinthMeshRef = useRef<THREE.Mesh | null>(null);
  const snowFloorMeshRef = useRef<THREE.Mesh | null>(null);
  const skySnowFineMatRef = useRef<THREE.PointsMaterial | null>(null);
  const skySnowFluffyMatRef = useRef<THREE.PointsMaterial | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const warmPointLightRef = useRef<THREE.PointLight | null>(null);
  const bulbMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const bulbHalosRef = useRef<THREE.Sprite[]>([]);
  const fairyPointLightsRef = useRef<THREE.PointLight[]>([]);
  const isDarkModeRef = useRef(isDarkMode);
  isDarkModeRef.current = isDarkMode;
  const layoutOffsetRef = useRef(layoutOffset);
  layoutOffsetRef.current = layoutOffset;
  const previewCardStageRef = useRef<PreviewCardStage>(previewCardStage);
  const previewStageStartRef = useRef<number>(0);
  if (previewCardStageRef.current !== previewCardStage) {
    previewCardStageRef.current = previewCardStage;
    previewStageStartRef.current = typeof performance !== "undefined" ? performance.now() : 0;
  }
  const liveCardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveCardTexRef = useRef<THREE.CanvasTexture | null>(null);
  const previewCardTextRef = useRef<LiveCardData>(
    previewCardText ?? { ownerName: "Friend", senderName: "", message: "" }
  );
  previewCardTextRef.current =
    previewCardText ?? { ownerName: "Friend", senderName: "", message: "" };
  const swayLowerRef = useRef<THREE.Group | null>(null);
  const swayMidRef = useRef<THREE.Group | null>(null);
  const swayTopRef = useRef<THREE.Group | null>(null);
  const birdFlockRef = useRef<WinterBirdFlock | null>(null);
  const snowBunnyRef = useRef<SnowyBunny | null>(null);
  const baublePivotsRef = useRef<{ group: THREE.Group; phase: number; amp: number }[]>([]);
  const snowClumpsRef = useRef<TreeSnowClumpState[]>([]);
  const dropSnowClumpRef = useRef<(() => void) | null>(null);
  const starMeshRef = useRef<THREE.Object3D | null>(null);
  // Spring-damped tree wobble state (triggered by wind gusts or tapping the tree)
  const treePhysicsRef = useRef({
    angleX: 0,
    angleZ: 0,
    velX: 0,
    velZ: 0,
  });
  const snowBurstTriggerRef = useRef<(() => void) | null>(null);
  const giftMeshMapRef = useRef<
    Map<
      string,
      {
        group: THREE.Group;
        baseY: number;
        gift: TreeGift;
        dropStart?: number;
        settleStart?: number;
        flight?: {
          startMs: number;
          durationMs: number;
          startPos: THREE.Vector3;
          controlPos: THREE.Vector3;
          endPos: THREE.Vector3;
          startQuat: THREE.Quaternion;
          endQuat: THREE.Quaternion;
          startScale: number;
          slotX: number;
          slotZ: number;
        };
      }
    >
  >(new Map());
  const lastPreviewWorldPosRef = useRef(new THREE.Vector3());
  const lastPreviewWorldQuatRef = useRef(new THREE.Quaternion());
  const lastPreviewScaleRef = useRef(1.38);
  const hasLastPreviewRef = useRef(false);
  const animatedGiftIdsRef = useRef<Set<string>>(new Set());
  const spawnFloorPuffRef = useRef<
    ((wx: number, wy: number, wz: number) => void) | null
  >(null);
  const hoveredGiftIdRef = useRef<string | null>(null);
  const selectedGiftIdRef = useRef<string | null>(selectedGiftId ?? null);
  selectedGiftIdRef.current = selectedGiftId ?? null;

  useImperativeHandle(ref, () => ({
    captureSnapshot: () => {
      try {
        const renderer = rendererRef.current;
        const scene = sceneRef.current;
        const camera = cameraRef.current;
        if (!renderer || !scene || !camera) return null;

        // Temporarily clear screen layout offset so the Story Card PNG is 100% dead-center!
        const prevView = camera.view ? { ...camera.view } : null;
        camera.clearViewOffset();
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
        const dataUrl = renderer.domElement.toDataURL("image/png");

        // Restore live screen view offset immediately
        if (prevView && prevView.enabled) {
          camera.setViewOffset(
            prevView.fullWidth,
            prevView.fullHeight,
            prevView.offsetX,
            prevView.offsetY,
            prevView.width,
            prevView.height
          );
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);
        }
        return dataUrl;
      } catch {
        return null;
      }
    },
    resetCamera: () => {
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!camera || !controls) return;
      const isPortrait = camera.aspect < 1;
      const zDist = isPortrait
        ? Math.min(15.2, 8.8 / Math.max(camera.aspect, 0.58))
        : 8.8;
      camera.position.set(0, isPortrait ? 3.2 : 3.05, zDist);
      controls.target.set(0, isPortrait ? 1.32 : 1.45, 0);
      controls.update();
    },
  }));

  // 1. Initialize WebGL renderer, camera, lights, plinth, and snow once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("3D view requires WebGL support in your browser.");
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    const isMobile = width < 768;
    setIsMobileViewport(isMobile);
    const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
    const isLowEnd =
      isMobile &&
      ((nav?.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) ||
        (nav?.deviceMemory !== undefined && nav.deviceMemory <= 4));

    const maxDpr = isLowEnd ? 1.25 : isMobile ? 1.5 : 2.0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const aspect = width / height;
    const initialZ =
      aspect < 1 ? Math.min(15.2, 8.8 / Math.max(aspect, 0.58)) : 8.8;

    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 45);
    camera.position.set(0, aspect < 1 ? 3.2 : 3.05, initialZ);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.zoomToCursor = true;
    controls.minDistance = 2.4;
    controls.maxDistance = isMobile ? 17.5 : 12.2;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(0, aspect < 1 ? 1.32 : 1.45, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.48;
    controls.update();
    controlsRef.current = controls;

    // Pause auto-rotate briefly while user drags
    let resumeTimer: number | null = null;
    const handleControlStart = () => {
      controls.autoRotate = false;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
    const handleControlEnd = () => {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        controls.autoRotate = true;
      }, 4500);
    };
    controls.addEventListener("start", handleControlStart);
    controls.addEventListener("end", handleControlEnd);

    // Studio & Festive Lighting
    const ambient = new THREE.AmbientLight("#FFF8EC", 0.92);
    scene.add(ambient);
    ambientLightRef.current = ambient;

    const hemi = new THREE.HemisphereLight("#FFFBF2", "#8E7B64", 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#FFF5E4", 1.35);
    keyLight.position.set(4.5, 7.2, 5.2);
    keyLight.castShadow = true;
    const shadowSize = isLowEnd ? 512 : isMobile ? 1024 : 2048;
    keyLight.shadow.mapSize.width = shadowSize;
    keyLight.shadow.mapSize.height = shadowSize;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 24;
    // Expanded shadow frustum so the tree, star, and wire shadows NEVER get cut off!
    const d = 6.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const rimLight = new THREE.DirectionalLight("#E5EFE6", 0.48);
    rimLight.position.set(-4.5, 4.0, -4.2);
    scene.add(rimLight);

    const warmPoint = new THREE.PointLight("#FFD28A", 1.15, 7.5);
    warmPoint.position.set(0, 2.0, 0.8);
    scene.add(warmPoint);
    warmPointLightRef.current = warmPoint;

    // Organic Matte Stone Circular Plinth (no ruled lines)
    const plinthGeo = new THREE.CylinderGeometry(2.38, 2.46, 0.22, 72);
    const plinthMat = new THREE.MeshStandardMaterial({
      map: getWovenLinenTexture(false),
      roughness: 0.94,
      metalness: 0.02,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.11;
    plinth.receiveShadow = true;
    scene.add(plinth);
    plinthMeshRef.current = plinth;

    // ONE seamless, continuous 3D sculpted snow blanket across the entire plinth (zero separate pieces)
    const snowFloorGeo = buildSculptedSnowFloor(isMobile);
    const snowFloorMat = new THREE.MeshStandardMaterial({
      map: getSnowSurfaceTexture(false),
      bumpMap: getSnowBumpTexture(),
      bumpScale: 0.095,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.01,
    });
    const snowFloor = new THREE.Mesh(snowFloorGeo, snowFloorMat);
    snowFloor.receiveShadow = true;
    snowFloor.castShadow = false;
    scene.add(snowFloor);
    snowFloorMeshRef.current = snowFloor;

    const snowTex = getSoftSnowSpriteTexture();

    // Expanded soft ground shadow receiver so full tree shadow spreads naturally without getting sliced off
    const groundShadowGeo = new THREE.CircleGeometry(6.5, 64);
    const groundShadowMat = new THREE.ShadowMaterial({ opacity: 0.11 });
    const groundShadow = new THREE.Mesh(groundShadowGeo, groundShadowMat);
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = -0.225;
    groundShadow.receiveShadow = true;
    scene.add(groundShadow);

    // Mount groups
    const treeMount = new THREE.Group();
    scene.add(treeMount);
    treeMountRef.current = treeMount;

    const giftsMount = new THREE.Group();
    scene.add(giftsMount);
    giftsMountRef.current = giftsMount;

    const previewMount = new THREE.Group();
    scene.add(previewMount);
    previewMountRef.current = previewMount;

    // Realistic winter songbirds + lower-right artistic perch branch
    const birdFlock = new WinterBirdFlock();
    scene.add(birdFlock.group);
    birdFlockRef.current = birdFlock;

    // Cute Snowy Bunny hopping between open non-overlapping snow spots
    const snowBunny = new SnowyBunny();
    scene.add(snowBunny.group);
    snowBunnyRef.current = snowBunny;

    const applyViewOffset = (w: number, h: number) => {
      if (w >= 768) {
        if (layoutOffsetRef.current === "left-panel") {
          // Shift tree projection slightly right so it balances cleanly beside the left panel while snow spans 100% width
          camera.setViewOffset(w, h, -w * 0.115, 0, w, h);
          return;
        }
        if (layoutOffsetRef.current === "right-panel") {
          camera.setViewOffset(w, h, w * 0.125, 0, w, h);
          return;
        }
        camera.clearViewOffset();
        return;
      }
      // Full-screen canvas spans 100% height on mobile too, so lift the tree slightly above the docked bottom card
      // (positive yOffset in setViewOffset shifts the rendered scene UP away from the card while keeping full snow behind it)
      const mobileLift = layoutOffsetRef.current === "right-panel" ? 0.16 : 0.165;
      camera.setViewOffset(w, h, 0, h * mobileLift, w, h);
    };
    applyViewOffset(width, height);

    // Sky Snowfall — 2 lush wind-driven layers spanning the entire wide viewport edge-to-edge
    const skyFineCount = isLowEnd ? 110 : isMobile ? 160 : 390;
    const skyFinePos = new Float32Array(skyFineCount * 3);
    const skyFineSpeed = new Float32Array(skyFineCount);
    const skyFinePhase = new Float32Array(skyFineCount);
    for (let i = 0; i < skyFineCount; i++) {
      skyFinePos[i * 3] = (Math.random() - 0.5) * 16.5;
      skyFinePos[i * 3 + 1] = -0.2 + Math.random() * 7.6;
      skyFinePos[i * 3 + 2] = (Math.random() - 0.5) * 13.0;
      skyFineSpeed[i] = 0.008 + Math.random() * 0.011;
      skyFinePhase[i] = Math.random() * Math.PI * 2;
    }
    const skyFineGeo = new THREE.BufferGeometry();
    skyFineGeo.setAttribute("position", new THREE.BufferAttribute(skyFinePos, 3));
    const skyFineMat = new THREE.PointsMaterial({
      size: 0.085,
      map: snowTex,
      color: isDarkModeRef.current ? "#FFFFFF" : "#D4E1EE",
      transparent: true,
      opacity: isDarkModeRef.current ? 0.85 : 0.72,
      depthWrite: false,
    });
    skySnowFineMatRef.current = skyFineMat;
    const skyFineSnow = new THREE.Points(skyFineGeo, skyFineMat);
    scene.add(skyFineSnow);

    const skyFluffyCount = isLowEnd ? 55 : isMobile ? 80 : 195;
    const skyFluffyPos = new Float32Array(skyFluffyCount * 3);
    const skyFluffySpeed = new Float32Array(skyFluffyCount);
    const skyFluffyPhase = new Float32Array(skyFluffyCount);
    for (let i = 0; i < skyFluffyCount; i++) {
      skyFluffyPos[i * 3] = (Math.random() - 0.5) * 15.0;
      skyFluffyPos[i * 3 + 1] = -0.2 + Math.random() * 7.2;
      skyFluffyPos[i * 3 + 2] = (Math.random() - 0.5) * 11.5;
      skyFluffySpeed[i] = 0.013 + Math.random() * 0.014;
      skyFluffyPhase[i] = Math.random() * Math.PI * 2;
    }
    const skyFluffyGeo = new THREE.BufferGeometry();
    skyFluffyGeo.setAttribute("position", new THREE.BufferAttribute(skyFluffyPos, 3));
    const skyFluffyMat = new THREE.PointsMaterial({
      size: 0.165,
      map: snowTex,
      color: isDarkModeRef.current ? "#FFFFFF" : "#DCE7F2",
      transparent: true,
      opacity: isDarkModeRef.current ? 0.92 : 0.8,
      depthWrite: false,
    });
    skySnowFluffyMatRef.current = skyFluffyMat;
    const skyFluffySnow = new THREE.Points(skyFluffyGeo, skyFluffyMat);
    scene.add(skyFluffySnow);

    // Floor-Level Wind Spindrift + Interactive Tree-Shake Burst Snow
    const driftCount = 56;
    const driftPos = new Float32Array(driftCount * 3);
    const driftPhase = new Float32Array(driftCount);
    const driftSpeed = new Float32Array(driftCount);
    for (let i = 0; i < driftCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * 2.15;
      const sx = Math.cos(ang) * rad;
      const sz = Math.sin(ang) * rad;
      driftPos[i * 3] = sx;
      driftPos[i * 3 + 1] = getSnowHeightAt(sx, sz) + 0.02 + Math.random() * 0.12;
      driftPos[i * 3 + 2] = sz;
      driftPhase[i] = Math.random() * Math.PI * 2;
      driftSpeed[i] = 0.55 + Math.random() * 0.7;
    }
    const driftGeo = new THREE.BufferGeometry();
    driftGeo.setAttribute("position", new THREE.BufferAttribute(driftPos, 3));
    const driftMat = new THREE.PointsMaterial({
      size: 0.075,
      map: snowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const floorSpindrift = new THREE.Points(driftGeo, driftMat);
    scene.add(floorSpindrift);

    // Interactive snow burst shaken off boughs — falls under gravity, lands on the floor snow, then gently settles
    const burstCount = 64;
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel = new Float32Array(burstCount * 3);
    const burstLife = new Float32Array(burstCount);
    const burstLanded = new Uint8Array(burstCount);
    for (let i = 0; i < burstCount; i++) {
      burstPos[i * 3 + 1] = -10;
      burstLife[i] = 0;
      burstLanded[i] = 0;
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      size: 0.135,
      map: snowTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const burstSnow = new THREE.Points(burstGeo, burstMat);
    scene.add(burstSnow);

    // Helper to trigger a puff of burst snow from any world position (used when a tree snow clump hits the floor!)
    const spawnFloorPuffAt = (wx: number, wy: number, wz: number) => {
      const attr = burstGeo.getAttribute("position") as THREE.BufferAttribute;
      let spawned = 0;
      for (let i = 0; i < burstCount && spawned < 12; i++) {
        if (burstLife[i] > 0) continue;
        const ang = Math.random() * Math.PI * 2;
        attr.setXYZ(i, wx + (Math.random() - 0.5) * 0.12, wy + 0.03, wz + (Math.random() - 0.5) * 0.12);
        burstVel[i * 3] = Math.cos(ang) * (0.012 + Math.random() * 0.02);
        burstVel[i * 3 + 1] = 0.014 + Math.random() * 0.018;
        burstVel[i * 3 + 2] = Math.sin(ang) * (0.012 + Math.random() * 0.02);
        burstLife[i] = 0.9;
        burstLanded[i] = 0;
        spawned++;
      }
      if (spawned > 0) attr.needsUpdate = true;
    };
    spawnFloorPuffRef.current = spawnFloorPuffAt;

    // Helper to drop a fluffy snow clump from the pine tree down onto the floor snow
    dropSnowClumpRef.current = () => {
      const candidates = snowClumpsRef.current.filter((c) => c.state === "on_tree");
      if (candidates.length === 0) return;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      picked.state = "falling";
      picked.timer = 0;

      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      picked.mesh.getWorldPosition(worldPos);
      picked.mesh.getWorldQuaternion(worldQuat);

      const clone = picked.mesh.clone(true);
      clone.position.copy(worldPos);
      clone.quaternion.copy(worldQuat);
      clone.scale.setScalar(picked.baseScale);
      scene.add(clone);

      picked.fallingClone = clone;
      picked.mesh.visible = false;
      picked.vel.set(
        (Math.random() - 0.5) * 0.008,
        0.004,
        (Math.random() - 0.5) * 0.008
      );
      picked.rotVel.set(
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 3.5
      );
    };

    snowBurstTriggerRef.current = () => {
      const attr = burstGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < burstCount; i++) {
        const t = Math.random();
        const y = 0.85 + t * 2.3;
        const r = (1 - t * 0.8) * 1.15;
        const ang = Math.random() * Math.PI * 2;
        attr.setXYZ(i, Math.cos(ang) * r, y, Math.sin(ang) * r);
        burstVel[i * 3] = Math.cos(ang) * (0.018 + Math.random() * 0.026);
        burstVel[i * 3 + 1] = 0.01 + Math.random() * 0.022;
        burstVel[i * 3 + 2] = Math.sin(ang) * (0.018 + Math.random() * 0.026);
        burstLife[i] = 1.0;
        burstLanded[i] = 0;
      }
      attr.needsUpdate = true;
      // Also knock 1–2 fluffy clumps loose when user taps the tree!
      dropSnowClumpRef.current?.();
      if (Math.random() > 0.35) dropSnowClumpRef.current?.();
    };

    // Pointer raycasting for clicking & hovering gifts + tapping tree for physics shake
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    };

    const getGiftIdFromPointer = (clientX: number, clientY: number): string | null => {
      updatePointer(clientX, clientY);

      const targets: THREE.Object3D[] = [];
      giftMeshMapRef.current.forEach((entry) => targets.push(entry.group));
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length === 0) return null;

      let obj: THREE.Object3D | null = hits[0].object;
      while (obj) {
        if (obj.userData?.giftId) {
          return obj.userData.giftId as string;
        }
        obj = obj.parent;
      }
      return null;
    };

    const getBirdIdFromPointer = (clientX: number, clientY: number): number | null => {
      updatePointer(clientX, clientY);
      const targets = birdFlock.agents.map((a) => a.mesh.root);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length === 0) return null;

      let obj: THREE.Object3D | null = hits[0].object;
      while (obj) {
        if (typeof obj.userData?.birdId === "number") {
          return obj.userData.birdId as number;
        }
        obj = obj.parent;
      }
      return null;
    };

    const hitPerchBranchFromPointer = (clientX: number, clientY: number): boolean => {
      updatePointer(clientX, clientY);
      const hits = raycaster.intersectObjects(birdFlock.branchRig.group.children, true);
      return hits.length > 0;
    };

    const hitFloorBranchFromPointer = (clientX: number, clientY: number): boolean => {
      updatePointer(clientX, clientY);
      const hits = raycaster.intersectObjects(birdFlock.floorBranchRig.group.children, true);
      return hits.length > 0;
    };

    const hitBunnyFromPointer = (clientX: number, clientY: number): boolean => {
      updatePointer(clientX, clientY);
      const hits = raycaster.intersectObjects(snowBunny.group.children, true);
      return hits.length > 0;
    };

    const hitTreeFromPointer = (clientX: number, clientY: number): boolean => {
      if (!treeMountRef.current) return false;
      updatePointer(clientX, clientY);
      const hits = raycaster.intersectObjects(treeMountRef.current.children, true);
      return hits.length > 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hitId = getGiftIdFromPointer(e.clientX, e.clientY);
      hoveredGiftIdRef.current = hitId;
      if (hitId) {
        birdFlock.setPointerHover(pointer.x, pointer.y, null);
        renderer.domElement.style.cursor = "pointer";
        return;
      }
      const hitBird = getBirdIdFromPointer(e.clientX, e.clientY);
      birdFlock.setPointerHover(pointer.x, pointer.y, hitBird);
      if (
        hitBird !== null ||
        hitPerchBranchFromPointer(e.clientX, e.clientY) ||
        hitFloorBranchFromPointer(e.clientX, e.clientY) ||
        hitBunnyFromPointer(e.clientX, e.clientY)
      ) {
        renderer.domElement.style.cursor = "pointer";
        return;
      }
      renderer.domElement.style.cursor = "grab";
    };

    const handlePointerLeave = () => {
      hoveredGiftIdRef.current = null;
      birdFlock.setPointerHover(null, null, null);
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 6) return; // User was dragging camera
      const hitId = getGiftIdFromPointer(e.clientX, e.clientY);
      if (hitId && onSelectGiftRef.current) {
        const found = giftsRef.current.find((g) => g.id === hitId);
        if (found) onSelectGiftRef.current(found);
        return;
      }
      // 1. Direct tap/click on any bird -> playful takeoff snow puff + darts to a new spot!
      const hitBird = getBirdIdFromPointer(e.clientX, e.clientY);
      if (hitBird !== null) {
        const origin = birdFlock.pokeBird(hitBird, camera);
        if (origin) {
          spawnFloorPuffAt(origin.x, origin.y, origin.z);
        }
        return;
      }
      // 2. Tap/click the lower-right perch branch -> spring bounce + hops perched birds or invites one in!
      if (hitPerchBranchFromPointer(e.clientX, e.clientY)) {
        const pt = birdFlock.tapPerchBranch();
        spawnFloorPuffAt(pt.x, pt.y, pt.z);
        return;
      }
      // 3. Tap/click the cute snowy bunny -> playful hop + snow puff!
      if (hitBunnyFromPointer(e.clientX, e.clientY)) {
        const origin = snowBunny.poke();
        spawnFloorPuffAt(origin.x, origin.y, origin.z);
        return;
      }
      // 4. Tap/click the heavy fallen floor log -> puffs snow off the log & hops/invites a bird!
      if (hitFloorBranchFromPointer(e.clientX, e.clientY)) {
        const pt = birdFlock.tapFloorBranch(camera);
        spawnFloorPuffAt(pt.x, pt.y + 0.04, pt.z);
        return;
      }
      // 5. Tapping the tree triggers a playful wind-shake physics impulse + snow flurry + startles perched birds & bunny!
      if (hitTreeFromPointer(e.clientX, e.clientY)) {
        treePhysicsRef.current.velZ += (Math.random() > 0.5 ? 1 : -1) * 0.24;
        treePhysicsRef.current.velX += (Math.random() - 0.5) * 0.16;
        snowBurstTriggerRef.current?.();
        birdFlock.startleTreeBirds(camera);
        snowBunny.startle();
        return;
      }
      // 5. Tapping open snow or sky calls a bird to hop down to that snow patch or peek up close in mid-air!
      updatePointer(e.clientX, e.clientY);
      const snowHits = snowFloorMeshRef.current
        ? raycaster.intersectObject(snowFloorMeshRef.current, false)
        : [];
      birdFlock.tapEnvironment(
        pointer.x,
        pointer.y,
        snowHits.length > 0 ? snowHits[0].point : null,
        camera
      );
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      setIsMobileViewport(w < 768);
      camera.aspect = w / h;
      applyViewOffset(w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Pre-allocated scratch vectors for preview mount animation (avoids per-frame GC allocations)
    const tmpLocalAnchor = new THREE.Vector3();
    const tmpCardTargetVec = new THREE.Vector3();

    // Animation loop with wind gust field, spring-damped tree sway, falling snow clumps, and floor snow physics
    let rafId = 0;
    let nextClumpDropTimer = 2.8;
    const startTimeMs = performance.now();
    let prevTimeMs = startTimeMs;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const nowFrameMs = performance.now();
      const dt = Math.min((nowFrameMs - prevTimeMs) / 1000, 0.05);
      prevTimeMs = nowFrameMs;
      const elapsed = (nowFrameMs - startTimeMs) / 1000;

      // Organic shifting winter wind gust field
      const gustEnvelope = Math.pow(
        0.5 + 0.5 * Math.sin(elapsed * 0.42 + Math.sin(elapsed * 0.19) * 1.4),
        1.6
      );
      const windX = 0.011 + gustEnvelope * 0.026 + Math.sin(elapsed * 1.35) * 0.005;
      const windZ = Math.cos(elapsed * 0.37) * 0.009 + gustEnvelope * 0.008;

      // Spring-damped tree sway physics driven by wind + tap impulses
      const phys = treePhysicsRef.current;
      const targetAngleZ = -windX * 1.45;
      const targetAngleX = windZ * 1.25;
      const stiffness = 26;
      const damping = 4.2;

      phys.velZ += ((targetAngleZ - phys.angleZ) * stiffness - phys.velZ * damping) * dt;
      phys.velX += ((targetAngleX - phys.angleX) * stiffness - phys.velX * damping) * dt;
      phys.angleZ += phys.velZ * dt;
      phys.angleX += phys.velX * dt;

      if (swayLowerRef.current) {
        swayLowerRef.current.rotation.z = phys.angleZ * 0.48;
        swayLowerRef.current.rotation.x = phys.angleX * 0.48;
      }
      if (swayMidRef.current) {
        // Delayed phase wave traveling up the pine tree
        swayMidRef.current.rotation.z =
          phys.angleZ * 0.65 + Math.sin(elapsed * 2.1) * 0.008;
        swayMidRef.current.rotation.x =
          phys.angleX * 0.65 + Math.cos(elapsed * 1.8) * 0.006;
      }
      if (swayTopRef.current) {
        swayTopRef.current.rotation.z =
          phys.angleZ * 0.85 - phys.velZ * 0.06 + Math.sin(elapsed * 2.7 + 0.6) * 0.014;
        swayTopRef.current.rotation.x =
          phys.angleX * 0.85 - phys.velX * 0.06 + Math.cos(elapsed * 2.3 + 0.5) * 0.011;
      }

      // Hanging bauble pendulum physics reacting to wind & tree velocity
      const baubles = baublePivotsRef.current;
      for (let i = 0; i < baubles.length; i++) {
        const b = baubles[i];
        const swingZ =
          Math.sin(elapsed * 2.3 + b.phase) * (0.04 + gustEnvelope * 0.08) * b.amp -
          phys.velZ * 0.55;
        const swingX =
          Math.cos(elapsed * 1.9 + b.phase) * (0.03 + gustEnvelope * 0.05) * b.amp -
          phys.velX * 0.55;
        b.group.rotation.z = swingZ;
        b.group.rotation.x = swingX;
      }

      // Gentle fairy light twinkle + glowing halos + real dynamic light spread across pine boughs
      const darkBoost = isDarkModeRef.current ? 1.55 : 1.0;
      const bulbs = bulbMaterialsRef.current;
      const halos = bulbHalosRef.current;
      for (let i = 0; i < bulbs.length; i++) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.5 + i * 0.9);
        bulbs[i].emissiveIntensity = (1.1 + pulse * 0.95) * darkBoost;
        if (halos[i]) {
          const haloScale = (0.19 + pulse * 0.11) * (isDarkModeRef.current ? 1.28 : 1.0);
          halos[i].scale.set(haloScale, haloScale, 1);
          (halos[i].material as THREE.SpriteMaterial).opacity =
            (0.45 + pulse * 0.35) * (isDarkModeRef.current ? 1.15 : 0.92);
        }
      }

      const fLights = fairyPointLightsRef.current;
      for (let i = 0; i < fLights.length; i++) {
        const wave = 0.5 + 0.5 * Math.sin(elapsed * 2.2 + i * 1.4);
        fLights[i].intensity = (0.75 + wave * 0.55) * darkBoost;
      }

      // Subtle star shimmer
      if (starMeshRef.current) {
        starMeshRef.current.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
      }

      // Periodic realistic falling snow clumps breaking loose from tree boughs from time to time
      nextClumpDropTimer -= dt * (1 + gustEnvelope * 0.85);
      if (nextClumpDropTimer <= 0) {
        dropSnowClumpRef.current?.();
        nextClumpDropTimer = 3.2 + Math.random() * 3.8;
      }

      const clumps = snowClumpsRef.current;
      for (let i = 0; i < clumps.length; i++) {
        const c = clumps[i];
        if (c.state === "falling" && c.fallingClone) {
          c.vel.y -= 0.0022; // real gravity acceleration
          c.vel.x += windX * 0.012;
          c.vel.z += windZ * 0.012;
          c.fallingClone.position.add(c.vel);
          c.fallingClone.rotation.x += c.rotVel.x * dt;
          c.fallingClone.rotation.y += c.rotVel.y * dt;
          c.fallingClone.rotation.z += c.rotVel.z * dt;

          const fx = c.fallingClone.position.x;
          const fy = c.fallingClone.position.y;
          const fz = c.fallingClone.position.z;
          const floorY =
            Math.hypot(fx, fz) <= 2.34 ? getSnowHeightAt(fx, fz) + 0.015 : -0.35;

          if (fy <= floorY) {
            if (Math.hypot(fx, fz) <= 2.34) {
              spawnFloorPuffAt(fx, floorY, fz);
            }
            scene.remove(c.fallingClone);
            c.fallingClone = null;
            c.state = "regrowing";
            c.timer = 9.5 + Math.random() * 6.0;
          }
        } else if (c.state === "regrowing") {
          c.timer -= dt;
          if (c.timer <= 0) {
            c.state = "on_tree";
            c.mesh.visible = true;
            c.mesh.scale.setScalar(0.05);
          }
        } else if (c.state === "on_tree" && c.mesh.scale.x < c.baseScale - 0.005) {
          const nextS = c.mesh.scale.x + (c.baseScale - c.mesh.scale.x) * dt * 1.4;
          c.mesh.scale.setScalar(nextS);
        }
      }

      // Sky snowfall Layer 1: Fine drifting snow falling steadily from above
      const skyFineAttr = skyFineGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < skyFineCount; i++) {
        let x =
          skyFineAttr.getX(i) +
          windX * 1.15 +
          Math.sin(elapsed * 1.4 + skyFinePhase[i]) * 0.005;
        let y = skyFineAttr.getY(i) - skyFineSpeed[i];
        let z =
          skyFineAttr.getZ(i) +
          windZ * 1.05 +
          Math.cos(elapsed * 1.15 + skyFinePhase[i]) * 0.004;
        if (y < -0.25) {
          y = 7.2 + Math.random() * 0.8;
          x = (Math.random() - 0.5) * 16.5;
          z = (Math.random() - 0.5) * 13.0;
        }
        if (x > 8.2) x = -8.2;
        if (x < -8.2) x = 8.2;
        if (z > 6.5) z = -6.5;
        if (z < -6.5) z = 6.5;
        skyFineAttr.setXYZ(i, x, y, z);
      }
      skyFineAttr.needsUpdate = true;

      // Sky snowfall Layer 2: Fluffy larger snowflakes drifting gracefully across the full width
      const skyFluffyAttr = skyFluffyGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < skyFluffyCount; i++) {
        let x =
          skyFluffyAttr.getX(i) +
          windX * 1.45 +
          Math.sin(elapsed * 1.8 + skyFluffyPhase[i]) * 0.009;
        let y = skyFluffyAttr.getY(i) - skyFluffySpeed[i] * (1 - gustEnvelope * 0.18);
        let z =
          skyFluffyAttr.getZ(i) +
          windZ * 1.3 +
          Math.cos(elapsed * 1.5 + skyFluffyPhase[i]) * 0.007;
        if (y < -0.25) {
          y = 6.8 + Math.random() * 0.9;
          x = (Math.random() - 0.5) * 15.0;
          z = (Math.random() - 0.5) * 11.5;
        }
        if (x > 7.5) x = -7.5;
        if (x < -7.5) x = 7.5;
        if (z > 5.8) z = -5.8;
        if (z < -5.8) z = 5.8;
        skyFluffyAttr.setXYZ(i, x, y, z);
      }
      skyFluffyAttr.needsUpdate = true;

      // Subtle wind-skimming spindrift wisps gliding close across the snow floor
      const driftAttr = driftGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < driftCount; i++) {
        let x = driftAttr.getX(i) + windX * 0.85 * driftSpeed[i];
        let z = driftAttr.getZ(i) + windZ * 0.85 * driftSpeed[i] + Math.sin(elapsed * 1.2 + driftPhase[i]) * 0.002;
        if (Math.hypot(x, z) > 2.28) {
          const resetAng = Math.atan2(-windZ, -windX) + (Math.random() - 0.5) * 1.8;
          const resetR = 1.85 + Math.random() * 0.35;
          x = Math.cos(resetAng) * resetR;
          z = Math.sin(resetAng) * resetR;
        }
        const floorY = getSnowHeightAt(x, z);
        const hop = Math.abs(Math.sin(elapsed * 1.9 + driftPhase[i])) * (0.04 + gustEnvelope * 0.12);
        driftAttr.setXYZ(i, x, floorY + 0.018 + hop, z);
      }
      driftAttr.needsUpdate = true;

      // Tree-shake burst snow particles: fly with gravity + wind, land cleanly on floor snow, settle away
      const burstAttr = burstGeo.getAttribute("position") as THREE.BufferAttribute;
      let anyBurstActive = false;
      for (let i = 0; i < burstCount; i++) {
        if (burstLife[i] <= 0) continue;
        anyBurstActive = true;
        if (burstLanded[i] === 0) {
          burstVel[i * 3] = burstVel[i * 3] * 0.97 + windX * 0.08;
          burstVel[i * 3 + 1] -= 0.0014; // gravity
          burstVel[i * 3 + 2] = burstVel[i * 3 + 2] * 0.97 + windZ * 0.08;
          const nx = burstAttr.getX(i) + burstVel[i * 3];
          const ny = burstAttr.getY(i) + burstVel[i * 3 + 1];
          const nz = burstAttr.getZ(i) + burstVel[i * 3 + 2];
          const radius = Math.hypot(nx, nz);
          const groundY = radius <= 2.34 ? getSnowHeightAt(nx, nz) + 0.022 : -0.35;

          if (ny <= groundY) {
            if (radius <= 2.34) {
              // Land softly on top of the snow floor and rest there before melting into drift
              burstAttr.setXYZ(i, nx, groundY, nz);
              burstLanded[i] = 1;
              burstLife[i] = 0.72;
            } else {
              burstLife[i] = 0;
              burstAttr.setXYZ(i, 0, -10, 0);
            }
          } else {
            burstAttr.setXYZ(i, nx, ny, nz);
          }
        } else {
          // Rest gently on the snow surface, sinking gradually into the drift
          burstLife[i] -= dt * 0.24;
          const bx = burstAttr.getX(i);
          const by = burstAttr.getY(i) - dt * 0.012;
          const bz = burstAttr.getZ(i);
          if (burstLife[i] <= 0) {
            burstLife[i] = 0;
            burstAttr.setXYZ(i, 0, -10, 0);
          } else {
            burstAttr.setXYZ(i, bx, by, bz);
          }
        }
      }
      if (anyBurstActive) burstAttr.needsUpdate = true;

      // Animate placed gifts (real-time flight arc from preview box -> snow landing puff + bounce, hover lift, selected bob)
      const nowMs = performance.now();
      giftMeshMapRef.current.forEach((entry, id) => {
        const isHovered = hoveredGiftIdRef.current === id;
        const isSelected = selectedGiftIdRef.current === id;

        if (entry.flight) {
          const f = entry.flight;
          const rawT = Math.min((nowMs - f.startMs) / f.durationMs, 1);
          // Smooth ease-in-out cubic flight curve
          const t =
            rawT < 0.5
              ? 4 * rawT * rawT * rawT
              : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
          const inv = 1 - t;

          // Parabolic quadratic Bezier arc from user's floating box straight under the tree!
          entry.group.position.set(
            inv * inv * f.startPos.x +
              2 * inv * t * f.controlPos.x +
              t * t * f.endPos.x,
            inv * inv * f.startPos.y +
              2 * inv * t * f.controlPos.y +
              t * t * f.endPos.y,
            inv * inv * f.startPos.z +
              2 * inv * t * f.controlPos.z +
              t * t * f.endPos.z
          );

          // Rotate smoothly into final placement angle under the tree
          entry.group.quaternion.slerpQuaternions(f.startQuat, f.endQuat, t);

          // Shrink smoothly from floating preview size down to tree-placed scale
          const s = THREE.MathUtils.lerp(f.startScale, 1.0, t);
          entry.group.scale.setScalar(s);

          if (rawT >= 1) {
            entry.group.position.copy(f.endPos);
            entry.group.quaternion.copy(f.endQuat);
            entry.group.scale.setScalar(1.0);
            spawnFloorPuffRef.current?.(f.slotX, entry.baseY, f.slotZ);
            entry.flight = undefined;
            entry.settleStart = nowMs;
          }
        } else if (entry.settleStart) {
          // Soft cushion squash-and-stretch right as the gift settles into the snow
          const tNorm = Math.min((nowMs - entry.settleStart) / 420, 1);
          const squash = Math.sin(tNorm * Math.PI * 2.5) * (1 - tNorm) * 0.11;
          entry.group.scale.set(1 + squash, 1 - squash, 1 + squash);
          entry.group.position.y =
            entry.baseY + Math.max(0, Math.sin(tNorm * Math.PI * 2) * (1 - tNorm) * 0.08);
          if (tNorm >= 1) {
            entry.group.scale.set(1, 1, 1);
            entry.group.position.y = entry.baseY;
            entry.settleStart = undefined;
          }
        } else if (entry.dropStart) {
          const tNorm = Math.min((nowMs - entry.dropStart) / 720, 1);
          const easeOutBounce = (x: number) => {
            const n1 = 7.5625;
            const d1 = 2.75;
            if (x < 1 / d1) return n1 * x * x;
            if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
            if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
            return n1 * (x -= 2.625 / d1) * x + 0.984375;
          };
          const b = easeOutBounce(tNorm);
          entry.group.position.y = entry.baseY + (1 - b) * 1.75;
          // Subtle squash-and-stretch on landing
          const squash = Math.sin(tNorm * Math.PI * 3) * (1 - tNorm) * 0.08;
          entry.group.scale.set(1 + squash, 1 - squash, 1 + squash);
          if (tNorm >= 1) {
            entry.group.scale.set(1, 1, 1);
            entry.dropStart = undefined;
          }
        } else {
          const targetY =
            entry.baseY +
            (isSelected
              ? 0.1 + Math.sin(elapsed * 3.5) * 0.03
              : isHovered
                ? 0.085
                : 0);
          entry.group.position.y += (targetY - entry.group.position.y) * 0.15;
          const targetTilt = isHovered ? 0.075 : 0;
          entry.group.rotation.z += (targetTilt - entry.group.rotation.z) * 0.14;
        }
      });

      // Update camera controls FIRST so the screen-locked foreground branch has zero 1-frame lag/jitter
      controls.update();
      camera.updateMatrixWorld();

      // Animate realistic winter birds (bounding flight, screen-locked branch perching, iron-wire perching, head-look)
      birdFlock.update(dt, elapsed, windX, camera, () => {
        // Subtle wire-landing impulse on the Christmas tree
        treePhysicsRef.current.velZ += (Math.random() > 0.5 ? 1 : -1) * 0.06;
      });

      // Animate cute snowy bunny hopping between open non-overlapping snow spots
      snowBunny.update(dt, elapsed);

      // Keep preview gift box & live 3D greeting card anchored to OUR camera side (never rotates away with the tree!)
      if (previewMountRef.current && previewMountRef.current.children.length > 0) {
        const mount = previewMountRef.current;
        const previewObj = mount.children[0];
        const stage = previewCardStageRef.current;
        const lidPivot = previewObj.userData.lidPivot as THREE.Group | undefined;
        const cardMesh = previewObj.userData.cardMesh as THREE.Group | undefined;
        const bodyH = (previewObj.userData.bodyHeight as number | undefined) ?? 0.28;
        const tSec = Math.max(0, (performance.now() - previewStageStartRef.current) / 1000);

        // Screen-space anchor: right beside the drawer on desktop, compactly centered in the open upper window on mobile!
        const isDesktop = camera.aspect >= 0.9;
        const distFromCam = isDesktop ? 4.45 : 5.0;
        const vHalf =
          Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distFromCam;
        const hHalf = vHalf * camera.aspect;

        // Dynamically size the preview box + live card to fit small mobile screens comfortably
        const targetPreviewScale = isDesktop
          ? 1.38
          : THREE.MathUtils.clamp((hHalf * 1.18) / 0.78, 0.78, 0.98);
        previewObj.scale.setScalar(targetPreviewScale);

        tmpLocalAnchor.set(
          isDesktop ? hHalf * 0.36 : 0,
          (isDesktop
            ? -vHalf * 0.24
            : stage === "sealed"
              ? vHalf * 0.04
              : -vHalf * 0.02) +
            Math.sin(elapsed * 2.1) * (isDesktop ? 0.032 : 0.018),
          -distFromCam
        );
        tmpLocalAnchor.applyMatrix4(camera.matrixWorld);
        mount.position.copy(tmpLocalAnchor);
        mount.quaternion.copy(camera.quaternion);

        previewObj.position.set(0, isDesktop ? 0 : -0.26, 0);
        previewObj.rotation.x = 0.22;

        const cardTargetHoverY = bodyH + (isDesktop ? 0.54 : 0.44);
        const cardBaseScale = isDesktop ? 1.0 : 0.92;

        if (stage === "writing") {
          // Box sits cleanly with lid wide open; live 3D greeting card hovers upright above it!
          previewObj.rotation.y += ((isDesktop ? -0.2 : 0) - previewObj.rotation.y) * 0.1;
          if (lidPivot) lidPivot.rotation.x += (-1.38 - lidPivot.rotation.x) * 0.12;
          if (cardMesh) {
            cardMesh.visible = true;
            const hoverY = cardTargetHoverY + Math.sin(elapsed * 2.4) * 0.02;
            tmpCardTargetVec.set(0, hoverY, isDesktop ? 0.2 : 0.16);
            cardMesh.position.lerp(tmpCardTargetVec, 0.16);
            cardMesh.rotation.x += (-0.18 - cardMesh.rotation.x) * 0.14;
            cardMesh.rotation.y += ((isDesktop ? 0.2 : 0) - cardMesh.rotation.y) * 0.14;
            cardMesh.scale.x += (cardBaseScale - cardMesh.scale.x) * 0.16;
            cardMesh.scale.y = cardMesh.scale.x;
            cardMesh.scale.z = cardMesh.scale.x;
          }
        } else if (stage === "tuck-in") {
          // Smooth tuck choreography: Lid opens wide -> big live 3D card shrinks & glides INTO the box -> lid shuts!
          previewObj.rotation.y += ((isDesktop ? -0.2 : 0) - previewObj.rotation.y) * 0.16;
          const lidOpen =
            tSec < 0.62
              ? THREE.MathUtils.clamp(tSec / 0.22, 0, 1)
              : 1 - THREE.MathUtils.clamp((tSec - 0.62) / 0.26, 0, 1);
          if (lidPivot) lidPivot.rotation.x = -lidOpen * 1.5;
          if (cardMesh) {
            const p = THREE.MathUtils.clamp((tSec - 0.08) / 0.52, 0, 1);
            const eased = p * p * (3 - 2 * p);
            cardMesh.visible = p < 0.98;
            cardMesh.position.set(
              0,
              cardTargetHoverY * (1 - eased) + (bodyH - 0.08) * eased,
              (isDesktop ? 0.2 : 0.16) * (1 - eased)
            );
            cardMesh.rotation.set(-0.18 + 0.35 * eased, (isDesktop ? 0.2 : 0) * (1 - eased), 0);
            cardMesh.scale.setScalar(cardBaseScale - eased * 0.62);
          }
        } else if (stage === "pull-out") {
          // Reverse choreography: Lid swings wide open -> live 3D card rises UP out of the box toward us!
          previewObj.rotation.y += ((isDesktop ? -0.2 : 0) - previewObj.rotation.y) * 0.16;
          const lidOpen = THREE.MathUtils.clamp(tSec / 0.22, 0, 1);
          if (lidPivot) lidPivot.rotation.x = -lidOpen * 1.5;
          if (cardMesh) {
            const p = THREE.MathUtils.clamp((tSec - 0.12) / 0.52, 0, 1);
            const eased = 1 - Math.pow(1 - p, 2.6);
            cardMesh.visible = true;
            cardMesh.position.set(
              0,
              bodyH - 0.08 + eased * (cardTargetHoverY - (bodyH - 0.08)),
              eased * (isDesktop ? 0.2 : 0.16)
            );
            cardMesh.rotation.set(0.17 - 0.35 * eased, (isDesktop ? 0.2 : 0) * eased, 0);
            cardMesh.scale.setScalar(0.3 + eased * (cardBaseScale - 0.3));
          }
        } else {
          // Sealed — spins smoothly right on our side so user admires every side of their wrapped gift!
          previewObj.rotation.y = elapsed * 0.78;
          if (lidPivot) lidPivot.rotation.x += (0 - lidPivot.rotation.x) * 0.16;
          if (cardMesh) cardMesh.visible = false;
        }

        // Continuously snapshot live world transform so sealing & placing launches seamlessly from this exact spot!
        previewObj.updateMatrixWorld(true);
        previewObj.getWorldPosition(lastPreviewWorldPosRef.current);
        previewObj.getWorldQuaternion(lastPreviewWorldQuatRef.current);
        lastPreviewScaleRef.current = previewObj.scale.x || 1.38;
        hasLastPreviewRef.current = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resizeObserver.disconnect();
      controls.removeEventListener("start", handleControlStart);
      controls.removeEventListener("end", handleControlEnd);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.dispose();
      birdFlock.dispose();
      snowFloorGeo.dispose();
      snowFloorMat.dispose();
      skyFineGeo.dispose();
      skyFineMat.dispose();
      skyFluffyGeo.dispose();
      skyFluffyMat.dispose();
      driftGeo.dispose();
      driftMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      groundShadowGeo.dispose();
      groundShadowMat.dispose();
      renderer.dispose();
    };
  }, []);

  // 2. React to Light / Dark Mode lighting, plinth stone rim & floor snow texture
  useEffect(() => {
    const plinth = plinthMeshRef.current;
    if (plinth) {
      const mat = plinth.material as THREE.MeshStandardMaterial;
      mat.map = getWovenLinenTexture(isDarkMode);
      mat.needsUpdate = true;
    }
    const snowFloor = snowFloorMeshRef.current;
    if (snowFloor) {
      const mat = snowFloor.material as THREE.MeshStandardMaterial;
      mat.map = getSnowSurfaceTexture(isDarkMode);
      mat.needsUpdate = true;
    }
    if (skySnowFineMatRef.current) {
      skySnowFineMatRef.current.color.set(isDarkMode ? "#FFFFFF" : "#D4E1EE");
      skySnowFineMatRef.current.opacity = isDarkMode ? 0.85 : 0.72;
    }
    if (skySnowFluffyMatRef.current) {
      skySnowFluffyMatRef.current.color.set(isDarkMode ? "#FFFFFF" : "#DCE7F2");
      skySnowFluffyMatRef.current.opacity = isDarkMode ? 0.92 : 0.8;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = isDarkMode ? 0.56 : 0.94;
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = isDarkMode ? 0.95 : 1.38;
    }
    if (warmPointLightRef.current) {
      warmPointLightRef.current.intensity = isDarkMode ? 2.1 : 1.1;
    }
  }, [isDarkMode]);

  // 2b. Re-apply camera view offset smoothly when layout shifts between left panel & right gift drawer
  useEffect(() => {
    const camera = cameraRef.current;
    const container = containerRef.current;
    if (!camera || !container) return;
    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 280);
    if (w >= 768) {
      if (layoutOffset === "left-panel") {
        camera.setViewOffset(w, h, -w * 0.115, 0, w, h);
      } else if (layoutOffset === "right-panel") {
        camera.setViewOffset(w, h, w * 0.125, 0, w, h);
      } else {
        camera.clearViewOffset();
      }
    } else {
      const mobileLift = layoutOffset === "right-panel" ? 0.16 : 0.165;
      camera.setViewOffset(w, h, 0, h * mobileLift, w, h);
    }
    camera.updateProjectionMatrix();
  }, [layoutOffset]);

  // 3. Rebuild tree mesh whenever treeStyle changes
  useEffect(() => {
    const mount = treeMountRef.current;
    if (!mount) return;

    // Clean up any mid-air falling snow clump clones before rebuilding tree
    snowClumpsRef.current.forEach((c) => {
      if (c.fallingClone && sceneRef.current) {
        sceneRef.current.remove(c.fallingClone);
        c.fallingClone = null;
      }
    });

    while (mount.children.length > 0) {
      const child = mount.children[0];
      mount.remove(child);
    }

    const styleObj =
      TREE_STYLES.find((s) => s.id === treeStyle) ?? TREE_STYLES[0];
    const resolvedCustomization =
      treeCustomization ?? DEFAULT_TREE_CUSTOMIZATION;
    const {
      treeGroup,
      swayLower,
      swayMid,
      swayTop,
      bulbMaterials,
      bulbHalos,
      fairyPointLights,
      baublePivots,
      wirePerchPoints,
      snowClumps,
      starMesh,
    } = buildSculptedPineTree(styleObj, resolvedCustomization);
    swayLowerRef.current = swayLower;
    swayMidRef.current = swayMid;
    swayTopRef.current = swayTop;
    bulbMaterialsRef.current = bulbMaterials;
    bulbHalosRef.current = bulbHalos;
    fairyPointLightsRef.current = fairyPointLights;
    baublePivotsRef.current = baublePivots;
    snowClumpsRef.current = snowClumps;
    starMeshRef.current = starMesh;
    birdFlockRef.current?.setWirePerchPoints(wirePerchPoints, swayLower);
    mount.add(treeGroup);
  }, [treeStyle, treeCustomization]);

  // 4. Sync placed gifts under the tree
  useEffect(() => {
    const mount = giftsMountRef.current;
    if (!mount) return;

    while (mount.children.length > 0) {
      mount.remove(mount.children[0]);
    }
    giftMeshMapRef.current.clear();

    // Render max 10 boxes on mobile for smooth FPS, max 20 on PC to keep the snow plinth spacious
    const maxVisible = isMobileViewport
      ? MAX_MOBILE_VISIBLE_GIFTS
      : MAX_PC_VISIBLE_GIFTS;
    const visibleGifts =
      gifts.length > maxVisible ? gifts.slice(-maxVisible) : gifts;
    const placements = computeIntelligentGiftPlacements(visibleGifts);

    const groundRaycaster = new THREE.Raycaster();
    const downDir = new THREE.Vector3(0, -1, 0);
    const rayOrigin = new THREE.Vector3();
    const snowMesh = snowFloorMeshRef.current;
    if (snowMesh) {
      snowMesh.updateMatrixWorld(true);
    }

    visibleGifts.forEach((gift, index) => {
      const boxGroup = buildGiftBoxMesh(gift.design);
      const slot = placements[index];
      let giftBaseY = slot.baseY;

      // Verify against the actual rendered snow mesh triangles + box world bounds so no box ever sinks
      if (snowMesh) {
        const { w, d } = getBoxDimensions(gift.design.shape);
        const hw = w * 0.54;
        const hd = d * 0.54;
        const cos = Math.cos(slot.rotY);
        const sin = Math.sin(slot.rotY);
        const checkPts: [number, number][] = [
          [0, 0],
          [-hw, -hd],
          [hw, -hd],
          [-hw, hd],
          [hw, hd],
        ];
        let measuredMaxY = -Infinity;
        for (const [lx, lz] of checkPts) {
          rayOrigin.set(
            slot.x + lx * cos + lz * sin,
            2.0,
            slot.z - lx * sin + lz * cos
          );
          groundRaycaster.set(rayOrigin, downDir);
          const hits = groundRaycaster.intersectObject(snowMesh, false);
          if (hits.length > 0 && hits[0].point.y > measuredMaxY) {
            measuredMaxY = hits[0].point.y;
          }
        }
        if (measuredMaxY > -Infinity) {
          giftBaseY = Math.max(giftBaseY, measuredMaxY + 0.014);
        }
      }

      // Use YXZ rotation order so Y-angles beyond ±90° never decompose into X=π, Z=π (which flips boxes upside down when tilting Z)
      boxGroup.rotation.order = "YXZ";
      const endQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0, slot.rotY, 0, "YXZ")
      );
      boxGroup.position.set(slot.x, giftBaseY, slot.z);
      boxGroup.rotation.set(0, slot.rotY, 0);
      boxGroup.updateMatrixWorld(true);
      const worldBounds = new THREE.Box3().setFromObject(boxGroup);
      if (Number.isFinite(worldBounds.min.y) && worldBounds.min.y < giftBaseY - 0.002) {
        giftBaseY += giftBaseY - worldBounds.min.y;
      }

      const endPos = new THREE.Vector3(slot.x, giftBaseY, slot.z);
      boxGroup.userData.giftId = gift.id;

      const isNewest =
        newestGiftId === gift.id && !animatedGiftIdsRef.current.has(gift.id);

      if (isNewest && hasLastPreviewRef.current) {
        // Real-time flight straight from the floating sealed preview box into its exact snow slot under the tree!
        animatedGiftIdsRef.current.add(gift.id);
        hasLastPreviewRef.current = false;

        const startPos = lastPreviewWorldPosRef.current.clone();
        const startQuat = lastPreviewWorldQuatRef.current.clone();
        const startScale = lastPreviewScaleRef.current;

        const controlPos = startPos
          .clone()
          .add(endPos)
          .multiplyScalar(0.5);
        controlPos.y = Math.max(startPos.y, endPos.y) + 0.85;

        boxGroup.position.copy(startPos);
        boxGroup.quaternion.copy(startQuat);
        boxGroup.scale.setScalar(startScale);

        mount.add(boxGroup);
        giftMeshMapRef.current.set(gift.id, {
          group: boxGroup,
          baseY: giftBaseY,
          gift,
          flight: {
            startMs: performance.now(),
            durationMs: 920,
            startPos,
            controlPos,
            endPos,
            startQuat,
            endQuat,
            startScale,
            slotX: slot.x,
            slotZ: slot.z,
          },
        });
      } else if (isNewest) {
        animatedGiftIdsRef.current.add(gift.id);
        boxGroup.position.set(slot.x, giftBaseY + 1.65, slot.z);
        boxGroup.quaternion.copy(endQuat);
        mount.add(boxGroup);
        giftMeshMapRef.current.set(gift.id, {
          group: boxGroup,
          baseY: giftBaseY,
          gift,
          dropStart: performance.now(),
        });
      } else {
        boxGroup.position.copy(endPos);
        boxGroup.quaternion.copy(endQuat);
        mount.add(boxGroup);
        giftMeshMapRef.current.set(gift.id, {
          group: boxGroup,
          baseY: giftBaseY,
          gift,
        });
      }
    });

    // Update open snow forage spots for birds so they land on real sculpted snow clear of gifts & floor log
    const openSnowSpots: THREE.Vector3[] = [];
    for (const r of [1.46, 1.88, 2.02]) {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + 0.25;
        const sx = Math.cos(ang) * r;
        const sz = Math.sin(ang) * r;
        if (sz < -0.55) continue;
        if (isOverlappingFallenLog(sx, sz, 0.22)) continue;
        let overlapsGift = false;
        for (const p of placements) {
          if (Math.hypot(sx - p.x, sz - p.z) < p.radius + 0.26) {
            overlapsGift = true;
            break;
          }
        }
        if (overlapsGift) continue;
        let sy = getSnowHeightAt(sx, sz) + 0.008;
        if (snowMesh) {
          rayOrigin.set(sx, 2.0, sz);
          groundRaycaster.set(rayOrigin, downDir);
          const hits = groundRaycaster.intersectObject(snowMesh, false);
          if (hits.length > 0) {
            sy = Math.max(sy, hits[0].point.y + 0.006);
          }
        }
        openSnowSpots.push(new THREE.Vector3(sx, sy, sz));
      }
    }
    if (openSnowSpots.length > 0) {
      birdFlockRef.current?.setSnowForagePoints(openSnowSpots);
      snowBunnyRef.current?.setOpenSnowSpots(openSnowSpots);
    }

    // Feed exact world-space gift top heights so the bunny can jump up and sit curiously on top of gifts!
    const giftTopSpots: THREE.Vector3[] = [];
    giftMeshMapRef.current.forEach((entry) => {
      const { h } = getBoxDimensions(entry.gift.design.shape);
      const topY = entry.baseY + h + 0.032;
      giftTopSpots.push(
        new THREE.Vector3(entry.group.position.x, topY, entry.group.position.z)
      );
    });
    snowBunnyRef.current?.setGiftTopSpots(giftTopSpots);
  }, [gifts, newestGiftId, isMobileViewport]);

  // 5. Sync live camera-anchored preview gift box while user writes/wraps
  useEffect(() => {
    const mount = previewMountRef.current;
    if (!mount) return;

    while (mount.children.length > 0) {
      const child = mount.children[0];
      mount.remove(child);
    }

    if (!previewGift) {
      liveCardTexRef.current?.dispose();
      liveCardTexRef.current = null;
      liveCardCanvasRef.current = null;
      return;
    }

    // Create reusable live greeting card CanvasTexture if not yet initialized
    if (!liveCardTexRef.current || !liveCardCanvasRef.current) {
      const { canvas, texture } = createLiveGreetingCardTexture(
        previewCardTextRef.current
      );
      liveCardCanvasRef.current = canvas;
      liveCardTexRef.current = texture;
    }

    const previewBox = buildGiftBoxMesh(
      previewGift,
      true,
      liveCardTexRef.current
    );
    previewBox.scale.setScalar(1.38);
    mount.add(previewBox);
  }, [previewGift]);

  // 5b. Redraw live 3D greeting card texture on every keystroke!
  useEffect(() => {
    if (!previewCardText || !liveCardCanvasRef.current || !liveCardTexRef.current) {
      return;
    }
    drawLiveGreetingCardCanvas(liveCardCanvasRef.current, previewCardText);
    liveCardTexRef.current.needsUpdate = true;
  }, [previewCardText]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-center">
        <div className="max-w-sm rounded-2xl border border-[#D5B58E]/40 bg-[#FFFDF9] dark:bg-[#16231C] p-6">
          <p className="text-sm font-medium text-[#1D241F] dark:text-[#F5EFE6]">
            {webglError}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ transform: "translateZ(0)" }}
      className="w-full h-full relative select-none touch-none will-change-transform"
      aria-label="Interactive 3D Christmas Tree"
    />
  );
});
