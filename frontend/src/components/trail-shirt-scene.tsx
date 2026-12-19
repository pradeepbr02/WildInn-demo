"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Anchor = { x: number; y: number };
export type ShirtAnchors = [Anchor, Anchor, Anchor, Anchor];

interface TrailShirtSceneProps {
  angle: number;
  onAnchors?: (anchors: ShirtAnchors) => void;
  onReady?: () => void;
  onUnavailable?: () => void;
  className?: string;
}

const photoWidth = 591;
const photoHeight = 740;
const fabricColor = "#c69b53";
const sleeveOutline = [[120, 47], [77, 70], [50, 100], [24, 178], [2, 274]] as const;
const sleeveSeam = [[226, 91], [199, 129], [165, 186], [140, 241], [113, 300]] as const;
const collarWidth = 0.44;

function point(x: number, y: number, z: number) {
  return new THREE.Vector3((x - photoWidth / 2) / 245, (368 - y) / 245, z);
}

function torso(length: number, angle: number) {
  const side = Math.sin(angle);
  const facing = Math.cos(angle);
  const width = 172 + 8 * Math.sin(length * Math.PI / 2) ** 4 - 9 * length ** 16 - 4 * Math.sin(length * Math.PI);
  const shoulder = 1 + 45 * Math.max(0, (Math.abs(side) - collarWidth) / (1 - collarWidth)) ** 0.85;
  const neckline = (facing >= 0 ? 70 : 9) * Math.max(0, 1 - (side / collarWidth) ** 2) ** 0.8;
  const collar = shoulder + neckline;
  const hem = 739 - 16 * Math.pow(Math.abs(side), 4);
  const depth = 0.17 + 0.228 * (1 - Math.exp(-5 * length));
  const fall = Math.sin(length * Math.PI * 0.9);
  const fold = (
    Math.sin(side * 10 + length * 4) * 0.015 +
    Math.sin(side * 21 - length * 27) * 0.004 +
    Math.sin(angle * 5 - length * 13) * 0.008
  ) * fall;

  return point(
    photoWidth / 2 + side * width,
    THREE.MathUtils.lerp(collar, hem, length),
    facing * (depth + fold),
  );
}

function sleeve(length: number, angle: number, side: number) {
  const across = (1 + Math.sin(angle)) / 2;
  const facing = Math.cos(angle);

  // Follow the outer edge and inner seam of the product cutout over the sleeve volume.
  const station = length * (sleeveOutline.length - 1);
  const segment = Math.min(Math.floor(station), sleeveOutline.length - 2);
  const progress = station - segment;
  const inside = sleeveSeam[segment];
  const nextInside = sleeveSeam[segment + 1];
  const outside = sleeveOutline[segment];
  const nextOutside = sleeveOutline[segment + 1];
  const x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(inside[0], nextInside[0], progress), THREE.MathUtils.lerp(outside[0], nextOutside[0], progress), across);
  const y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(inside[1], nextInside[1], progress), THREE.MathUtils.lerp(outside[1], nextOutside[1], progress), across);
  const inset = 1 - 0.55 * THREE.MathUtils.smoothstep(x, 122, 169);

  return point(
    photoWidth / 2 + side * (photoWidth / 2 - x),
    y,
    inset * facing * (0.250 - 0.06 * length + 0.012 * Math.sin(across * 9 + length * 15)),
  );
}

function surface(sample: (vertical: number, horizontal: number) => THREE.Vector3, rows: number, columns: number, wraps = false) {
  const positions: number[] = [];
  const coordinates: number[] = [];
  const directions: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const { x, y, z } = sample(row / rows, column / columns);
      positions.push(x, y, z);
      coordinates.push((x * 245 + photoWidth / 2) / photoWidth, 1 - (368 - y * 245) / photoHeight);
      if (wraps) {
        const angle = (column / columns * 2 - 1) * Math.PI;
        directions.push(Math.cos(angle), Math.sin(angle));
      }

      if (row < rows && column < columns) {
        const index = row * (columns + 1) + column;
        const below = index + columns + 1;
        indices.push(index, below, index + 1, index + 1, below, below + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(coordinates, 2));
  if (wraps) geometry.setAttribute("clothDirection", new THREE.Float32BufferAttribute(directions, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  if (wraps) {
    const normals = geometry.getAttribute("normal");
    const seam = new THREE.Vector3();
    for (let row = 0; row <= rows; row++) {
      const first = row * (columns + 1);
      const last = first + columns;
      seam.set(normals.getX(first) + normals.getX(last), normals.getY(first) + normals.getY(last), normals.getZ(first) + normals.getZ(last)).normalize();
      normals.setXYZ(first, seam.x, seam.y, seam.z);
      normals.setXYZ(last, seam.x, seam.y, seam.z);
    }
  }
  return geometry;
}

interface GarmentMaterials {
  body: THREE.Material;
  markedSleeve: THREE.Material;
  plainSleeve: THREE.Material;
  reverse: THREE.Material;
  binding: THREE.Material;
  lining: THREE.Material;
}

function buildShirt(group: THREE.Group, materials: GarmentMaterials) {
  function add(geometry: THREE.BufferGeometry, material: THREE.Material) {
    group.add(new THREE.Mesh(geometry, material));
  }

  function garment(sample: (length: number, angle: number) => THREE.Vector3, material: THREE.Material, turnIn: number) {
    add(surface((length, width) => sample(length, (width * 2 - 1) * Math.PI), 50, 72, true), material);

    // Roll the edge inward and extend the facing into the opening to give the fabric thickness.
    add(surface((length, width) => {
      const angle = width * Math.PI * 2;
      const station = 1 - length * turnIn;
      const edge = sample(station, angle);
      const center = sample(station, angle + Math.PI).add(edge).multiplyScalar(0.5);
      return edge.lerp(center, Math.sin(length * Math.PI / 2) * 0.07);
    }, 8, 72), materials.lining);

    add(surface((length, width) => {
      const angle = width * Math.PI * 2;
      const station = 1 - turnIn * (0.17 + length * 0.11);
      const edge = sample(station, angle);
      const center = sample(station, angle + Math.PI).add(edge).multiplyScalar(0.5);
      return edge.lerp(center, -0.005);
    }, 2, 72), materials.binding);
  }

  garment(torso, materials.body, 0.05);
  garment((length, angle) => sleeve(length, angle, -1), materials.markedSleeve, 0.22);
  garment((length, angle) => sleeve(length, angle, 1), materials.plainSleeve, 0.22);

  // Bridge the shoulders on either side of the neck opening.
  const neckAngle = Math.asin(collarWidth);
  for (const side of [-1, 1]) {
    add(surface((depth, width) => {
      const angle = side * THREE.MathUtils.lerp(neckAngle, Math.PI / 2, width);
      const shoulder = torso(0, angle).lerp(torso(0, Math.PI - angle), depth);
      shoulder.y -= 0.038 * Math.sin(depth * Math.PI);
      return shoulder;
    }, 8, 18), materials.reverse);
  }

  // The neckline binding has a raised seam on the reverse and turns in around the open collar.
  add(surface((length, width) => {
    const local = width * 2 - 1;
    const inside = torso((0.003 + length * 0.012) * Math.sqrt(1 - local ** 2), Math.PI + local * neckAngle);
    inside.z -= 0.0035 * Math.sin(length * Math.PI);
    return inside;
  }, 4, 32), materials.binding);

  for (const facing of [0, Math.PI]) {
    add(surface((length, width) => {
      const angle = facing + (width * 2 - 1) * neckAngle;
      const inside = torso(length * 0.04, angle);
      inside.z *= 1 - Math.sin(length * Math.PI / 2) * 0.11;
      return inside;
    }, 6, 32), materials.lining);
  }
}

function frontTexture(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = photoWidth;
  canvas.height = photoHeight;
  const context = canvas.getContext("2d");

  if (!context) return null;

  context.fillStyle = fabricColor;
  context.fillRect(0, 0, photoWidth, photoHeight);
  context.drawImage(image, 0, 0, photoWidth, photoHeight);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function fabricTexture(profile: HTMLImageElement | null) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return null;

  context.fillStyle = fabricColor;
  context.fillRect(0, 0, canvas.width, canvas.height);

  // Mirror a clean patch of the actual garment so the cloth grain tiles without a hard edge.
  if (profile) {
    context.globalAlpha = 0.16;
    for (const x of [0, 1]) {
      for (const y of [0, 1]) {
        context.save();
        context.translate(x * canvas.width, y * canvas.height);
        context.scale(x ? -1 : 1, y ? -1 : 1);
        context.drawImage(profile, 344, 567, 48, 102, 0, 0, canvas.width / 2, canvas.height / 2);
        context.restore();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function clothMaterial(front: THREE.Texture, fabric: THREE.Texture, profile: THREE.Texture | null, region: 0 | 1 | 2) {
  const material = new THREE.MeshStandardMaterial({ map: front, roughness: 1, side: THREE.DoubleSide });
  // Project the existing front and profile photographs onto the mesh, blending over its curved sides.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clothFabric = { value: fabric };
    shader.uniforms.clothProfile = { value: profile || front };
    shader.uniforms.clothRegion = { value: profile ? region : 0 };

    shader.vertexShader = `
      attribute vec2 clothDirection;
      varying vec2 vClothDirection;
      varying vec3 vClothPoint;
      ${shader.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        vClothDirection = clothDirection;
        vClothPoint = position;
      `)}
    `;

    shader.fragmentShader = `
      uniform sampler2D clothFabric;
      uniform sampler2D clothProfile;
      uniform float clothRegion;
      varying vec2 vClothDirection;
      varying vec3 vClothPoint;
      ${shader.fragmentShader.replace("#include <map_fragment>", `
        vec3 baseCloth = texture2D(clothFabric, vec2(
          (vClothPoint.x + vClothPoint.z) * 0.52,
          vClothPoint.y * 0.54
        )).rgb;
        float profileX = 394.0 + vClothPoint.z * 246.0;
        float profileY = 124.0 + (368.0 - vClothPoint.y * 245.0) * 0.903;
        vec4 sideCloth = texture2D(clothProfile, vec2(profileX / 800.0, 1.0 - profileY / 800.0));
        float bodySide = step(0.5, clothRegion) * (1.0 - step(1.5, clothRegion))
          * smoothstep(0.52, 0.96, -vClothDirection.y) * smoothstep(389.0, 438.0, profileY);
        float sleeveSide = step(1.5, clothRegion) * smoothstep(0.20, 0.73, vClothDirection.y)
          * smoothstep(160.0, 213.0, profileY) * (1.0 - smoothstep(381.0, 400.0, profileY));
        float sideWeight = (bodySide + sleeveSide) * smoothstep(0.24, 0.94, sideCloth.a);
        vec3 turnedCloth = mix(baseCloth, sideCloth.rgb, sideWeight);
        vec3 frontCloth = texture2D(map, vMapUv).rgb;
        float sleevePatch = step(1.5, clothRegion) * smoothstep(0.41, 0.70, vClothDirection.y)
          * smoothstep(285.0, 324.0, profileY);
        float frontWeight = smoothstep(0.05, 0.65, vClothDirection.x) * (1.0 - sleevePatch);
        diffuseColor.rgb *= mix(turnedCloth, frontCloth, frontWeight);
      `)}
    `;
  };

  return material;
}

const anchorSurfaces = [
  { length: 0.32, side: -1 },
  { length: 0.12, side: 1 },
  { length: 0.59, side: -1 },
  { length: 0.85, side: 1 },
] as const;

function projectAnchor(shirt: THREE.Group, camera: THREE.Camera, length: number, side: number) {
  const rim = Array.from({ length: 48 }, (_, index) => (
    shirt.localToWorld(torso(length, index * Math.PI / 24)).project(camera)
  ));
  const left = Math.min(...rim.map(point => point.x));
  const right = Math.max(...rim.map(point => point.x));
  const target = (left + right + side * (right - left) * 0.63) / 2;

  // Intersect the projected ring at the target x and use the intersection closest to the viewer.
  let visible: THREE.Vector3 | undefined;
  rim.forEach((point, index) => {
    const next = rim[(index + 1) % rim.length];
    if ((point.x - target) * (next.x - target) > 0 || point.x === next.x) return;
    const intersection = point.clone().lerp(next, (target - point.x) / (next.x - point.x));
    if (!visible || intersection.z < visible.z) visible = intersection;
  });
  const anchor = visible || rim[0];

  return { x: (1 + anchor.x) * 50, y: (1 - anchor.y) * 50 };
}

export function TrailShirtScene({ angle, onAnchors, onReady, onUnavailable, className }: TrailShirtSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<((angle: number) => void) | null>(null);
  const stateRef = useRef({ angle, onAnchors, onReady, onUnavailable });

  useEffect(() => {
    stateRef.current = { angle, onAnchors, onReady, onUnavailable };
    drawRef.current?.(angle);
  }, [angle, onAnchors, onReady, onUnavailable]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      stateRef.current.onUnavailable?.();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera();
    camera.position.z = 7;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const daylight = new THREE.DirectionalLight("#fff2de", 1.72);
    daylight.position.set(-3, 5, 5);
    const bounce = new THREE.DirectionalLight("#e4eaf2", 1.08);
    bounce.position.set(2, 2, -3);
    scene.add(new THREE.HemisphereLight("#ffffff", "#776b56", 1.4), daylight, bounce);

    const shirt = new THREE.Group();
    scene.add(shirt);

    const textures: THREE.Texture[] = [];
    let materials: GarmentMaterials | undefined;
    let disposed = false;
    let unavailable = false;
    let ready = false;
    let width = 0;
    let height = 0;
    let lastAngle: number | undefined;

    function fail() {
      if (disposed || unavailable) return;
      unavailable = true;
      drawRef.current = null;
      stateRef.current.onUnavailable?.();
    }

    function contextLost(event: Event) {
      event.preventDefault();
      fail();
    }

    function draw(rotation: number) {
      if (unavailable || !textures.length || !width || !height || rotation === lastAngle) return;

      shirt.rotation.y = rotation;
      renderer.render(scene, camera);
      lastAngle = rotation;

      const anchors = anchorSurfaces.map(({ length, side }) => projectAnchor(shirt, camera, length, side)) as ShirtAnchors;

      stateRef.current.onAnchors?.(anchors);
      if (!ready) {
        ready = true;
        stateRef.current.onReady?.();
      }
    }

    function resize() {
      const nextWidth = canvas!.clientWidth;
      const nextHeight = canvas!.clientHeight;
      if (unavailable || !nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;

      width = nextWidth;
      height = nextHeight;
      const aspect = width / height;
      const extent = Math.max(1.71, 1.37 / aspect);
      camera.left = -extent * aspect;
      camera.right = extent * aspect;
      camera.top = extent;
      camera.bottom = -extent;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      lastAngle = undefined;
      draw(stateRef.current.angle);
    }

    drawRef.current = draw;
    canvas.addEventListener("webglcontextlost", contextLost);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const image = new Image();
    const profile = new Image();
    function createShirt() {
      if (disposed || unavailable || textures.length || !image.naturalWidth || !profile.complete) return;

      const front = frontTexture(image);
      const fabric = fabricTexture(profile.naturalWidth ? profile : null);
      if (!front || !fabric) {
        front?.dispose();
        fabric?.dispose();
        fail();
        return;
      }

      const side = profile.naturalWidth ? new THREE.Texture(profile) : null;
      if (side) {
        side.colorSpace = THREE.SRGBColorSpace;
        side.needsUpdate = true;
      }

      textures.push(front, fabric);
      if (side) textures.push(side);
      for (const texture of textures) texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      const cloth = { roughness: 1, side: THREE.DoubleSide };
      materials = {
        body: clothMaterial(front, fabric, side, 1),
        markedSleeve: clothMaterial(front, fabric, side, 2),
        plainSleeve: clothMaterial(front, fabric, side, 0),
        reverse: new THREE.MeshStandardMaterial({ ...cloth, color: fabricColor }),
        binding: new THREE.MeshStandardMaterial({ ...cloth, color: "#af8645" }),
        lining: new THREE.MeshStandardMaterial({ ...cloth, color: "#92733e" }),
      };
      buildShirt(shirt, materials);
      draw(stateRef.current.angle);
    }

    image.onload = createShirt;
    image.onerror = fail;
    profile.onload = createShirt;
    profile.onerror = createShirt;
    profile.src = "/field-rack/tiger-trails-wild-inn-side.webp";
    image.src = "/store-hero/tiger-trails-tee.webp";

    return () => {
      disposed = true;
      drawRef.current = null;
      image.onload = null;
      image.onerror = null;
      profile.onload = null;
      profile.onerror = null;
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      shirt.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      if (materials) Object.values(materials).forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      aria-hidden="true"
      className={className}
      ref={canvasRef}
      style={{ display: "block", width: "100%", height: "100%", pointerEvents: "none" }}
    />
  );
}
