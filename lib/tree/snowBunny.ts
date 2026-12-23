import * as THREE from "three";

type BunnyState =
  | "resting"
  | "crouch"
  | "jumping"
  | "scurrying"
  | "sniffing"
  | "lookout"
  | "perked"
  | "on_gift"
  | "under_tree";

const GRAVITY = 4.8;

/**
 * Generates a subtle, soft mottled ivory-cream fur texture with natural warmth and micro-strand grain
 * so the bunny looks plush and lifelike rather than flat plastic white.
 */
function createBunnyFurTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Soft warm ivory winter coat gradient
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, "#ECE5DA");
  grad.addColorStop(0.5, "#F6F1E9");
  grad.addColorStop(1, "#EDE7DC");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle dappled soft undercoat patches
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 22;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = rand() > 0.45;
    g.addColorStop(0, warm ? "rgba(214, 203, 187, 0.16)" : "rgba(255, 253, 249, 0.22)");
    g.addColorStop(1, "rgba(246, 241, 233, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine directional fur strokes
  ctx.lineCap = "round";
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 9;
    const ang = (rand() - 0.5) * 0.45;
    ctx.strokeStyle =
      rand() > 0.5 ? "rgba(202, 190, 174, 0.24)" : "rgba(255, 255, 255, 0.34)";
    ctx.lineWidth = 0.7 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an organic outer-ear fur texture with authentic delicate Arctic Hare charcoal tips.
 */
function createEarOuterTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, "#4B4641"); // soft charcoal-taupe tip
  grad.addColorStop(0.16, "#8D847A");
  grad.addColorStop(0.32, "#EFE9DE");
  grad.addColorStop(1.0, "#F7F2EA");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sculpts a tapered, cupped realistic rabbit ear geometry (narrow base, fuller mid, graceful pointed tip).
 */
function createSculptedEarGeometry(height = 0.148): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.032, 16, 16);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Normalized height t: 0 at ear base, 1 at ear tip
    const t = THREE.MathUtils.clamp((y + 0.032) / 0.064, 0, 1);

    // Taper width: narrower at root, plump in middle, softly pointed at tip
    const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.98 + 0.24 * (1 - t);
    x *= widthProfile * 0.92;

    // Map height from 0 .. height
    y = t * height;

    // Slight gentle backward curvature + concave front cup so ears look alive
    const cup = z > 0 ? -0.008 * Math.sin(t * Math.PI) * Math.max(0, 1 - Math.abs(x) / 0.028) : 0;
    const thicknessProfile = 0.44 * (1 - t * 0.48);
    z = z * thicknessProfile + cup - Math.pow(t, 1.8) * 0.012;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

export class SnowyBunny {
  public readonly group = new THREE.Group();
  private readonly bodyPivot = new THREE.Group();
  private readonly headGroup = new THREE.Group();
  private readonly noseGroup = new THREE.Group();
  private readonly earLeft = new THREE.Group();
  private readonly earRight = new THREE.Group();
  private readonly tailGroup = new THREE.Group();
  private readonly frontLegLeft = new THREE.Group();
  private readonly frontLegRight = new THREE.Group();
  private readonly hindLegLeft = new THREE.Group();
  private readonly hindLegRight = new THREE.Group();

  private state: BunnyState = "resting";
  private stateTimer = 2.2;
  private currentYaw = 0.55;
  private targetYaw = 0.55;
  private headLookYaw = 0;
  private headLookTarget = 0;
  private nextLookTimer = 1.1;

  // Real velocity + gravity jump physics
  private readonly vel = new THREE.Vector3();
  private readonly targetSpot = new THREE.Vector3();
  private landingState: "resting" | "on_gift" | "under_tree" = "resting";
  private landingSquash = 0;

  // Scurry (fast low hop-walk) state
  private scurryElapsed = 0;
  private scurryDuration = 0.9;
  private readonly scurryStart = new THREE.Vector3();

  private openSpots: THREE.Vector3[] = [
    new THREE.Vector3(0.45, 0.1, 1.72),
    new THREE.Vector3(-0.35, 0.1, 1.78),
    new THREE.Vector3(1.52, 0.1, 1.05),
    new THREE.Vector3(-1.42, 0.1, -0.45),
  ];
  private giftTopSpots: THREE.Vector3[] = [];
  private readonly treeHideSpots: THREE.Vector3[] = [
    new THREE.Vector3(0.72, 0.11, 0.68),
    new THREE.Vector3(-0.68, 0.11, 0.72),
    new THREE.Vector3(0.84, 0.11, -0.42),
    new THREE.Vector3(-0.78, 0.11, -0.48),
  ];

  constructor() {
    this.group.userData.isSnowBunny = true;
    this.group.position.copy(this.openSpots[0]);

    const furTex = createBunnyFurTexture();
    const earOuterTex = createEarOuterTexture();

    const furMat = new THREE.MeshStandardMaterial({
      color: "#F9F5EE",
      map: furTex ?? undefined,
      roughness: 0.9,
      metalness: 0.01,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: "#FFFDF9",
      roughness: 0.92,
      metalness: 0.0,
    });
    const warmFurMat = new THREE.MeshStandardMaterial({
      color: "#EFE7DA",
      map: furTex ?? undefined,
      roughness: 0.91,
      metalness: 0.01,
    });
    const earOuterMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      map: earOuterTex ?? undefined,
      roughness: 0.89,
      metalness: 0.01,
    });
    const innerEarMat = new THREE.MeshStandardMaterial({
      color: "#E4B2AE",
      roughness: 0.82,
      metalness: 0.01,
    });
    const noseMat = new THREE.MeshStandardMaterial({
      color: "#DE8E92",
      roughness: 0.45,
      metalness: 0.05,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: "#1B1816",
      roughness: 0.12,
      metalness: 0.12,
    });
    const eyelidMat = new THREE.MeshStandardMaterial({
      color: "#DDD3C5",
      roughness: 0.9,
      metalness: 0.01,
    });
    const catchlightMat = new THREE.MeshBasicMaterial({
      color: "#FFFFFF",
    });
    const whiskerMat = new THREE.MeshStandardMaterial({
      color: "#E8E1D6",
      roughness: 0.6,
      transparent: true,
      opacity: 0.72,
    });
    const mouthMat = new THREE.MeshStandardMaterial({
      color: "#7B615E",
      roughness: 0.8,
    });

    this.group.add(this.bodyPivot);

    // 1. Anatomically sculpted torso (raised clearly off y=0 so paws stand cleanly on snow)
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.098, 22, 16), furMat);
    torso.scale.set(0.9, 0.88, 1.32);
    torso.position.set(0, 0.118, -0.005);
    torso.rotation.x = 0.12;
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyPivot.add(torso);

    // Soft rounded rump / back arch
    const rump = new THREE.Mesh(new THREE.SphereGeometry(0.092, 20, 14), warmFurMat);
    rump.scale.set(1.04, 0.94, 1.06);
    rump.position.set(0, 0.128, -0.068);
    rump.castShadow = true;
    rump.receiveShadow = true;
    this.bodyPivot.add(rump);

    // Muscular twin haunches (gives the classic crouching rabbit silhouette)
    const haunchGeo = new THREE.SphereGeometry(0.072, 16, 14);
    [-0.064, 0.064].forEach((hx) => {
      const haunch = new THREE.Mesh(haunchGeo, furMat);
      haunch.scale.set(0.74, 0.96, 1.18);
      haunch.position.set(hx, 0.092, -0.075);
      haunch.rotation.x = -0.18;
      haunch.castShadow = true;
      haunch.receiveShadow = true;
      this.bodyPivot.add(haunch);
    });

    // Tapered shoulder & upper chest
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.074, 18, 14), furMat);
    chest.scale.set(0.92, 0.92, 1.04);
    chest.position.set(0, 0.122, 0.068);
    chest.castShadow = true;
    chest.receiveShadow = true;
    this.bodyPivot.add(chest);

    // Fluffy snowy chest ruff (dewlap) smoothly connecting chin to body
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), creamMat);
    ruff.scale.set(1.12, 0.72, 0.88);
    ruff.position.set(0, 0.132, 0.105);
    ruff.rotation.x = 0.25;
    ruff.castShadow = true;
    this.bodyPivot.add(ruff);

    // 2. Fluffy multi-puff cotton tail (perched naturally at the rear)
    this.tailGroup.position.set(0, 0.118, -0.158);
    this.bodyPivot.add(this.tailGroup);
    const tailPuffs = [
      { p: [0, 0, 0], r: 0.044 },
      { p: [0, 0.022, -0.012], r: 0.032 },
      { p: [-0.022, 0.008, -0.006], r: 0.028 },
      { p: [0.022, 0.008, -0.006], r: 0.028 },
      { p: [0, -0.014, -0.018], r: 0.027 },
    ];
    tailPuffs.forEach(({ p, r }) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), creamMat);
      puff.position.set(p[0], p[1], p[2]);
      puff.castShadow = true;
      this.tailGroup.add(puff);
    });

    // 3. Articulated Front Legs & Soft Paws (resting cleanly on y=0)
    const buildFrontLeg = (side: -1 | 1): THREE.Group => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.046, 0.082, 0.082);

      const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.02, 0.056, 8, 12),
        furMat
      );
      arm.position.set(0, -0.036, 0.006);
      arm.rotation.x = 0.12;
      arm.castShadow = true;
      leg.add(arm);

      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), creamMat);
      paw.scale.set(0.95, 0.62, 1.32);
      paw.position.set(0, -0.068, 0.022);
      paw.castShadow = true;
      leg.add(paw);

      // Tiny subtle toe ridges
      [-0.009, 0, 0.009].forEach((tx) => {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 6), creamMat);
        toe.position.set(tx, -0.071, 0.044);
        leg.add(toe);
      });

      return leg;
    };
    this.frontLegLeft = buildFrontLeg(-1);
    this.frontLegRight = buildFrontLeg(1);
    this.bodyPivot.add(this.frontLegLeft);
    this.bodyPivot.add(this.frontLegRight);

    // 4. Articulated Hind Snowshoe Feet (long, grounded, iconic rabbit feet!)
    const buildHindLeg = (side: -1 | 1): THREE.Group => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.074, 0.048, -0.068);

      const ankle = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.019, 0.044, 8, 10),
        warmFurMat
      );
      ankle.position.set(0, -0.018, -0.018);
      ankle.rotation.x = -0.78;
      ankle.castShadow = true;
      leg.add(ankle);

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), creamMat);
      foot.scale.set(0.92, 0.56, 2.25);
      foot.position.set(0, -0.034, 0.028);
      foot.castShadow = true;
      leg.add(foot);

      [-0.01, 0, 0.01].forEach((tx) => {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), creamMat);
        toe.position.set(tx, -0.037, 0.072);
        leg.add(toe);
      });

      return leg;
    };
    this.hindLegLeft = buildHindLeg(-1);
    this.hindLegRight = buildHindLeg(1);
    this.bodyPivot.add(this.hindLegLeft);
    this.bodyPivot.add(this.hindLegRight);

    // 5. Sculpted Head, Fluffy Cheeks, Expressive Eyes, Nose & Delicate Whiskers
    this.headGroup.position.set(0, 0.192, 0.095);
    this.bodyPivot.add(this.headGroup);

    // Cranium (slightly taller in back, rounded brow)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.074, 22, 16), furMat);
    cranium.scale.set(0.98, 0.94, 1.08);
    cranium.position.set(0, 0.008, -0.005);
    cranium.castShadow = true;
    cranium.receiveShadow = true;
    this.headGroup.add(cranium);

    // Forehead / bridge of nose sloping smoothly down to muzzle
    const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), furMat);
    bridge.scale.set(0.84, 0.78, 1.24);
    bridge.position.set(0, -0.004, 0.046);
    bridge.rotation.x = 0.34;
    bridge.castShadow = true;
    this.headGroup.add(bridge);

    // Cute soft puffy cheeks flanking the muzzle
    const cheekGeo = new THREE.SphereGeometry(0.038, 16, 12);
    [-0.032, 0.032].forEach((cx) => {
      const cheek = new THREE.Mesh(cheekGeo, creamMat);
      cheek.scale.set(1.06, 0.84, 0.92);
      cheek.position.set(cx, -0.02, 0.042);
      cheek.castShadow = true;
      this.headGroup.add(cheek);
    });

    // Chin tuft
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), creamMat);
    chin.scale.set(1.05, 0.72, 0.92);
    chin.position.set(0, -0.042, 0.058);
    this.headGroup.add(chin);

    // Nose & whisker group (subtly twitches!)
    this.noseGroup.position.set(0, -0.012, 0.088);
    this.headGroup.add(this.noseGroup);

    // Soft sculpted twin whisker pads
    [-0.012, 0.012].forEach((wx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), creamMat);
      pad.scale.set(1.05, 0.88, 0.9);
      pad.position.set(wx, -0.006, -0.008);
      this.noseGroup.add(pad);
    });

    // Cute heart/triangle pink bunny nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), noseMat);
    nose.scale.set(1.22, 0.82, 0.72);
    nose.position.set(0, 0.003, 0.006);
    this.noseGroup.add(nose);

    // Subtle Y-mouth cleft
    const philtrum = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.011, 0.003), mouthMat);
    philtrum.position.set(0, -0.007, 0.004);
    this.noseGroup.add(philtrum);

    // Delicate fanning whiskers (3 per cheek)
    [-1, 1].forEach((side) => {
      [-0.22, 0, 0.24].forEach((pitch, idx) => {
        const len = 0.068 - idx * 0.006;
        const wGeo = new THREE.CylinderGeometry(0.0005, 0.0012, len, 4);
        const whisker = new THREE.Mesh(wGeo, whiskerMat);
        whisker.position.set(side * (0.02 + len * 0.42), -0.004 + pitch * 0.014, -0.006);
        whisker.rotation.z = side * (-Math.PI / 2 + pitch);
        whisker.rotation.y = side * -0.22;
        this.noseGroup.add(whisker);
      });
    });

    // Side-set expressive glossy eyes with soft fur eyelid rims + crisp white catchlight specks
    [-1, 1].forEach((side) => {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(side * 0.052, 0.016, 0.044);
      eyeWrap.rotation.y = side * 0.56;

      // Soft recessed fur rim / eyelid
      const lid = new THREE.Mesh(new THREE.TorusGeometry(0.0145, 0.0038, 8, 16), eyelidMat);
      lid.scale.set(1.0, 1.06, 0.85);
      eyeWrap.add(lid);

      const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), eyeMat);
      eyeBall.scale.set(1.0, 1.06, 0.86);
      eyeWrap.add(eyeBall);

      // Tiny lively catchlight sparkle
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 8, 6), catchlightMat);
      glint.position.set(-side * 0.003, 0.0055, 0.0112);
      eyeWrap.add(glint);

      const glintTiny = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 6, 6), catchlightMat);
      glintTiny.position.set(side * 0.004, -0.004, 0.0108);
      eyeWrap.add(glintTiny);

      this.headGroup.add(eyeWrap);
    });

    // 6. Tapered, Cupped Sculpted Ears (with authentic Arctic Hare charcoal ear tips!)
    const outerEarGeo = createSculptedEarGeometry(0.148);
    const innerEarGeo = createSculptedEarGeometry(0.118);

    const buildEar = (side: -1 | 1): THREE.Group => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.032, 0.06, -0.022);
      earPivot.rotation.set(-0.28, side * 0.24, side * -0.18);

      const outer = new THREE.Mesh(outerEarGeo, earOuterMat);
      outer.castShadow = true;
      outer.receiveShadow = true;
      earPivot.add(outer);

      const inner = new THREE.Mesh(innerEarGeo, innerEarMat);
      inner.scale.set(0.68, 0.94, 0.62);
      inner.position.set(0, 0.014, 0.007);
      earPivot.add(inner);

      return earPivot;
    };

    this.earLeft = buildEar(-1);
    this.earRight = buildEar(1);
    this.headGroup.add(this.earLeft);
    this.headGroup.add(this.earRight);

    this.group.traverse((obj) => {
      obj.userData.isSnowBunny = true;
    });
  }

  public setOpenSnowSpots(spots: THREE.Vector3[]): void {
    if (!spots || spots.length === 0) return;
    this.openSpots = spots.map((s) => s.clone());

    if (this.state === "resting" || this.state === "perked" || this.state === "sniffing") {
      let nearest = this.openSpots[0];
      let nearestDist = Infinity;
      for (const s of this.openSpots) {
        const d = Math.hypot(s.x - this.group.position.x, s.z - this.group.position.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = s;
        }
      }
      if (nearestDist > 0.24) {
        this.startScurry(nearest, "resting");
      } else {
        this.group.position.y = nearest.y;
      }
    }
  }

  public setGiftTopSpots(tops: THREE.Vector3[]): void {
    this.giftTopSpots = tops.map((t) => t.clone());
  }

  public poke(): THREE.Vector3 {
    this.chooseNextAction(true);
    return this.group.position.clone();
  }

  public startle(): void {
    if (this.state === "jumping" || this.state === "crouch") return;
    this.state = "perked";
    this.stateTimer = 0.55;
  }

  private queueJump(
    destination: THREE.Vector3,
    afterState: "resting" | "on_gift" | "under_tree",
    quick = false
  ): void {
    this.targetSpot.copy(destination);
    this.landingState = afterState;
    this.targetYaw = Math.atan2(
      destination.x - this.group.position.x,
      destination.z - this.group.position.z
    );
    this.state = "crouch";
    this.stateTimer = quick ? 0.08 : 0.15;
  }

  private startScurry(
    destination: THREE.Vector3,
    afterState: "resting" | "under_tree"
  ): void {
    this.scurryStart.copy(this.group.position);
    this.targetSpot.copy(destination);
    this.landingState = afterState;
    this.scurryElapsed = 0;
    const dist = Math.hypot(
      destination.x - this.scurryStart.x,
      destination.z - this.scurryStart.z
    );
    this.scurryDuration = Math.max(0.45, Math.min(1.45, dist / 1.35));
    this.targetYaw = Math.atan2(
      destination.x - this.scurryStart.x,
      destination.z - this.scurryStart.z
    );
    this.state = "scurrying";
  }

  private launchBallisticJump(): void {
    const start = this.group.position;
    const end = this.targetSpot;
    const dx = end.x - start.x;
    const dz = end.z - start.z;
    const horizDist = Math.hypot(dx, dz);

    const apexY = Math.max(start.y, end.y) + Math.min(0.44, 0.18 + horizDist * 0.15);
    const upHeight = Math.max(0.08, apexY - start.y);
    const downHeight = Math.max(0.08, apexY - end.y);

    const vy = Math.sqrt(2 * GRAVITY * upHeight);
    const tUp = vy / GRAVITY;
    const tDown = Math.sqrt((2 * downHeight) / GRAVITY);
    const totalTime = Math.max(0.28, tUp + tDown);

    this.vel.set(dx / totalTime, vy, dz / totalTime);
    this.state = "jumping";
  }

  private pickOpenSpot(minDist = 0.28, maxDist = 1.3): THREE.Vector3 | null {
    if (this.openSpots.length === 0) return null;
    const cur = this.group.position;
    const filtered = this.openSpots.filter((s) => {
      const d = Math.hypot(s.x - cur.x, s.z - cur.z);
      return d >= minDist && d <= maxDist;
    });
    const pool = filtered.length > 0 ? filtered : this.openSpots;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private chooseNextAction(isPlayful = false): void {
    const roll = Math.random();
    const cur = this.group.position;

    if (this.state === "under_tree") {
      const out = this.pickOpenSpot(0.5, 1.8);
      if (out) this.startScurry(out, "resting");
      return;
    }

    if (this.state === "on_gift") {
      const down = this.pickOpenSpot(0.35, 1.4);
      if (down) this.queueJump(down, "resting", isPlayful);
      return;
    }

    if (this.giftTopSpots.length > 0 && roll < (isPlayful ? 0.36 : 0.24)) {
      const nearby = this.giftTopSpots.filter(
        (g) => Math.hypot(g.x - cur.x, g.z - cur.z) <= 1.65
      );
      const gPool = nearby.length > 0 ? nearby : this.giftTopSpots;
      this.queueJump(
        gPool[Math.floor(Math.random() * gPool.length)],
        "on_gift",
        isPlayful
      );
      return;
    }

    if (roll < (isPlayful ? 0.6 : 0.4)) {
      const hideSpot =
        this.treeHideSpots[Math.floor(Math.random() * this.treeHideSpots.length)];
      this.startScurry(hideSpot, "under_tree");
      return;
    }

    if (roll < 0.7) {
      const spot = this.pickOpenSpot(0.35, 1.5);
      if (spot) {
        this.startScurry(spot, "resting");
        return;
      }
    }

    if (roll < 0.86) {
      this.state = "sniffing";
      this.stateTimer = 2.0 + Math.random() * 1.8;
      return;
    }

    this.state = "lookout";
    this.stateTimer = 2.2 + Math.random() * 1.8;
  }

  public update(dt: number, elapsed: number): void {
    let diff = this.targetYaw - this.currentYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.currentYaw += diff * Math.min(1, dt * 10);
    this.group.rotation.y = this.currentYaw;

    if (this.landingSquash > 0.001) {
      this.landingSquash *= Math.pow(0.002, dt);
    } else {
      this.landingSquash = 0;
    }

    // Gentle lifelike bunny nose wiggle!
    const noseFast = this.state === "sniffing" || this.state === "perked" ? 22 : 9.5;
    this.noseGroup.position.y = -0.012 + Math.sin(elapsed * noseFast) * 0.0022;

    if (this.state === "crouch") {
      this.stateTimer -= dt;
      this.bodyPivot.scale.set(1.12, 0.78, 1.1);
      this.bodyPivot.rotation.x = 0.14;
      this.earLeft.rotation.x = -0.44;
      this.earRight.rotation.x = -0.44;
      this.frontLegLeft.rotation.x = 0.25;
      this.frontLegRight.rotation.x = 0.25;
      this.hindLegLeft.rotation.x = -0.22;
      this.hindLegRight.rotation.x = -0.22;
      if (this.stateTimer <= 0) this.launchBallisticJump();
      return;
    }

    if (this.state === "jumping") {
      this.vel.y -= GRAVITY * dt;
      this.group.position.addScaledVector(this.vel, dt);

      this.bodyPivot.rotation.x = THREE.MathUtils.clamp(-this.vel.y * 0.22, -0.44, 0.36);
      const stretch = THREE.MathUtils.clamp(Math.abs(this.vel.y) * 0.08, 0, 0.16);
      this.bodyPivot.scale.set(1 - stretch * 0.42, 1 + stretch, 1 + stretch * 0.28);
      this.earLeft.rotation.x = -0.78;
      this.earRight.rotation.x = -0.78;

      // Legs extend backward on launch and reach forward before landing!
      const airSwing = THREE.MathUtils.clamp(-this.vel.y * 0.24, -0.58, 0.62);
      this.hindLegLeft.rotation.x = -airSwing * 1.1;
      this.hindLegRight.rotation.x = -airSwing * 1.1;
      this.frontLegLeft.rotation.x = airSwing * 0.85;
      this.frontLegRight.rotation.x = airSwing * 0.85;

      if (this.vel.y <= 0 && this.group.position.y <= this.targetSpot.y) {
        this.group.position.copy(this.targetSpot);
        this.vel.set(0, 0, 0);
        this.landingSquash = 0.22;
        this.bodyPivot.rotation.x = 0;
        this.hindLegLeft.rotation.x = 0;
        this.hindLegRight.rotation.x = 0;
        this.frontLegLeft.rotation.x = 0;
        this.frontLegRight.rotation.x = 0;
        this.state = this.landingState;
        this.stateTimer =
          this.landingState === "on_gift" ? 3.0 + Math.random() * 2.4 : 2.2 + Math.random() * 2.2;
      }
      return;
    }

    if (this.state === "scurrying") {
      this.scurryElapsed += dt;
      const t = Math.min(this.scurryElapsed / this.scurryDuration, 1);
      const x = THREE.MathUtils.lerp(this.scurryStart.x, this.targetSpot.x, t);
      const z = THREE.MathUtils.lerp(this.scurryStart.z, this.targetSpot.z, t);
      const baseY = THREE.MathUtils.lerp(this.scurryStart.y, this.targetSpot.y, t);
      const hopPhase = Math.sin(t * Math.PI * 5);
      const lowHopY = Math.abs(hopPhase) * 0.055;
      this.group.position.set(x, baseY + lowHopY, z);

      this.bodyPivot.rotation.x = hopPhase * -0.15;
      this.bodyPivot.scale.set(0.97, 0.9 + Math.abs(hopPhase) * 0.1, 1.1);
      this.earLeft.rotation.x = -0.68;
      this.earRight.rotation.x = -0.68;
      this.headGroup.rotation.x = 0.12;
      this.tailGroup.rotation.x = -0.18 + hopPhase * 0.2;

      // Coordinated bunny gait (hind feet push together, front paws reach together)
      this.frontLegLeft.rotation.x = hopPhase * 0.55;
      this.frontLegRight.rotation.x = hopPhase * 0.55;
      this.hindLegLeft.rotation.x = -hopPhase * 0.62;
      this.hindLegRight.rotation.x = -hopPhase * 0.62;

      if (t >= 1) {
        this.group.position.copy(this.targetSpot);
        this.bodyPivot.rotation.x = 0;
        this.frontLegLeft.rotation.x = 0;
        this.frontLegRight.rotation.x = 0;
        this.hindLegLeft.rotation.x = 0;
        this.hindLegRight.rotation.x = 0;
        this.state = this.landingState;
        this.stateTimer =
          this.landingState === "under_tree"
            ? 2.8 + Math.random() * 2.2
            : 1.8 + Math.random() * 2.2;
      }
      return;
    }

    // Idle behaviors: resting, sniffing, lookout, perked, on_gift, under_tree
    const breath = Math.sin(elapsed * 2.7) * 0.022;
    this.nextLookTimer -= dt;
    if (this.nextLookTimer <= 0) {
      this.headLookTarget = (Math.random() - 0.5) * 1.1;
      this.nextLookTimer = 1.0 + Math.random() * 1.6;
    }
    this.headLookYaw += (this.headLookTarget - this.headLookYaw) * Math.min(1, dt * 6);
    this.headGroup.rotation.y = this.headLookYaw;

    // Reset legs smoothly to planted stance
    this.hindLegLeft.rotation.x *= 0.85;
    this.hindLegRight.rotation.x *= 0.85;

    if (this.state === "sniffing") {
      this.bodyPivot.scale.set(1.03, 0.86 + breath, 1.07);
      this.bodyPivot.rotation.x += (0.24 - this.bodyPivot.rotation.x) * 0.16;
      this.headGroup.rotation.x = 0.34 + Math.sin(elapsed * 16) * 0.055;
      this.earLeft.rotation.x = -0.46;
      this.earRight.rotation.x = -0.46;
      this.frontLegLeft.rotation.x += (0.2 - this.frontLegLeft.rotation.x) * 0.14;
      this.frontLegRight.rotation.x += (0.2 - this.frontLegRight.rotation.x) * 0.14;
      this.tailGroup.rotation.x = Math.sin(elapsed * 14) * 0.08;
    } else if (this.state === "lookout") {
      // Sits up tall on hind legs scanning around, front paws adorably tucked at chest!
      this.bodyPivot.scale.set(0.94, 1.18 + breath, 0.92);
      this.bodyPivot.rotation.x += (-0.36 - this.bodyPivot.rotation.x) * 0.12;
      this.headGroup.rotation.x = 0.24;
      this.earLeft.rotation.x = 0.06;
      this.earRight.rotation.x = 0.06;
      this.frontLegLeft.rotation.x += (-0.75 - this.frontLegLeft.rotation.x) * 0.14;
      this.frontLegRight.rotation.x += (-0.75 - this.frontLegRight.rotation.x) * 0.14;
      this.tailGroup.rotation.x = 0;
    } else if (this.state === "under_tree") {
      this.bodyPivot.scale.set(1.06, 0.84 + breath, 1.04);
      this.bodyPivot.rotation.x += (0.08 - this.bodyPivot.rotation.x) * 0.14;
      this.headGroup.rotation.x = -0.1;
      this.earLeft.rotation.x = -0.52;
      this.earRight.rotation.x = -0.52;
      this.frontLegLeft.rotation.x *= 0.85;
      this.frontLegRight.rotation.x *= 0.85;
    } else {
      this.bodyPivot.scale.set(
        1 + this.landingSquash * 0.65 - breath * 0.35,
        1 - this.landingSquash + breath,
        1 + this.landingSquash * 0.4 - breath * 0.25
      );
      this.bodyPivot.rotation.x *= 0.85;
      this.frontLegLeft.rotation.x *= 0.85;
      this.frontLegRight.rotation.x *= 0.85;
      this.headGroup.rotation.x =
        this.state === "perked" || this.state === "on_gift"
          ? -0.12 + Math.sin(elapsed * 2.2) * 0.035
          : Math.sin(elapsed * 4.0) * 0.028;

      const perkBoost = this.state === "perked" || this.state === "on_gift" ? -0.1 : -0.28;
      const twitchL = Math.max(0, Math.sin(elapsed * 1.9) * Math.sin(elapsed * 7.3)) * 0.2;
      const twitchR = Math.max(0, Math.sin(elapsed * 1.7 + 1.4) * Math.sin(elapsed * 6.9)) * 0.18;
      this.earLeft.rotation.x += (perkBoost + twitchL - this.earLeft.rotation.x) * 0.14;
      this.earRight.rotation.x += (perkBoost + twitchR - this.earRight.rotation.x) * 0.14;
      this.tailGroup.rotation.x = Math.sin(elapsed * 4.8) * 0.05;
    }

    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      this.chooseNextAction(this.state === "perked");
    }
  }
}
