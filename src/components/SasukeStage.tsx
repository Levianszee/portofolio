"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Icon } from "@/components/Icon";

type StanceMode = "chidori" | "calm";

const MODEL_PATH = "/models/sasuke.glb";

class StageErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

type BoneCache = {
  bone: THREE.Object3D;
  restLocal: THREE.Quaternion;
  parentWorld: THREE.Quaternion;
  parentWorldInv: THREE.Quaternion;
};

const WORLD_X = new THREE.Vector3(1, 0, 0);
const WORLD_Y = new THREE.Vector3(0, 1, 0);
const WORLD_Z = new THREE.Vector3(0, 0, 1);
const LOCAL_X = new THREE.Vector3(1, 0, 0);
const LOCAL_Z = new THREE.Vector3(0, 0, 1);

const _qYaw = new THREE.Quaternion();
const _qPitch = new THREE.Quaternion();
const _qRoll = new THREE.Quaternion();
const _qDelta = new THREE.Quaternion();
const _qResult = new THREE.Quaternion();
const _qLocal = new THREE.Quaternion();
const _vScale = new THREE.Vector3(1, 1, 1);
const _vWrist = new THREE.Vector3();
const _vIndex = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vPinky = new THREE.Vector3();
const _vEdgeA = new THREE.Vector3();
const _vEdgeB = new THREE.Vector3();
const _vNormal = new THREE.Vector3();
const _vPalm = new THREE.Vector3();

function setBoneWorldEuler(cache: BoneCache | undefined, pitchX: number, yawY: number, rollZ: number, lerpAlpha = 1) {
  if (!cache) return;
  _qYaw.setFromAxisAngle(WORLD_Y, yawY);
  _qPitch.setFromAxisAngle(WORLD_X, pitchX);
  _qRoll.setFromAxisAngle(WORLD_Z, rollZ);
  _qDelta.copy(_qYaw).multiply(_qPitch).multiply(_qRoll);
  _qResult.copy(cache.parentWorldInv).multiply(_qDelta).multiply(cache.parentWorld).multiply(cache.restLocal);
  if (lerpAlpha >= 1) {
    cache.bone.quaternion.copy(_qResult);
  } else {
    cache.bone.quaternion.slerp(_qResult, lerpAlpha);
  }
}

function setBoneLocalAxis(cache: BoneCache | undefined, axis: THREE.Vector3, angle: number, lerpAlpha = 1) {
  if (!cache) return;
  _qLocal.setFromAxisAngle(axis, angle);
  _qResult.copy(cache.restLocal).multiply(_qLocal);
  if (lerpAlpha >= 1) {
    cache.bone.quaternion.copy(_qResult);
  } else {
    cache.bone.quaternion.slerp(_qResult, lerpAlpha);
  }
}

function hashSigned(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function createRadialGlowTexture(inner: string, mid: string, outer: string) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.22, mid);
    grad.addColorStop(0.55, outer);
    grad.addColorStop(1, "rgba(2, 132, 199, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const RADIAL_BOLTS = 10;
const ARC_BOLTS = 4;
const BOLT_SEGMENTS = 9;

type BoltData = {
  kind: "radial" | "arc";
  geometry: THREE.BufferGeometry;
  material: THREE.MeshBasicMaterial;
  mesh: THREE.Mesh;
  dir: THREE.Vector3;
  sideA: THREE.Vector3;
  sideB: THREE.Vector3;
  points: THREE.Vector3[];
};

function writeRibbonGeometry(bolt: BoltData, baseWidth: number) {
  const pos = bolt.geometry.getAttribute("position") as THREE.BufferAttribute;
  const pts = bolt.points;
  let v = 0;
  for (let s = 0; s < BOLT_SEGMENTS - 1; s++) {
    const p0 = pts[s];
    const p1 = pts[s + 1];
    const t0 = s / (BOLT_SEGMENTS - 1);
    const t1 = (s + 1) / (BOLT_SEGMENTS - 1);
    const taper0 = bolt.kind === "arc" ? Math.sin(t0 * Math.PI) * 0.85 + 0.15 : 1 - t0 * 0.78;
    const taper1 = bolt.kind === "arc" ? Math.sin(t1 * Math.PI) * 0.85 + 0.15 : 1 - t1 * 0.78;
    const w0 = baseWidth * taper0;
    const w1 = baseWidth * taper1;

    const sides = [bolt.sideA, bolt.sideB];
    for (let k = 0; k < 2; k++) {
      const side = sides[k];
      const ax0 = p0.x - side.x * w0, ay0 = p0.y - side.y * w0, az0 = p0.z - side.z * w0;
      const bx0 = p0.x + side.x * w0, by0 = p0.y + side.y * w0, bz0 = p0.z + side.z * w0;
      const ax1 = p1.x - side.x * w1, ay1 = p1.y - side.y * w1, az1 = p1.z - side.z * w1;
      const bx1 = p1.x + side.x * w1, by1 = p1.y + side.y * w1, bz1 = p1.z + side.z * w1;

      pos.setXYZ(v++, ax0, ay0, az0);
      pos.setXYZ(v++, bx0, by0, bz0);
      pos.setXYZ(v++, bx1, by1, bz1);

      pos.setXYZ(v++, ax0, ay0, az0);
      pos.setXYZ(v++, bx1, by1, bz1);
      pos.setXYZ(v++, ax1, ay1, az1);
    }
  }
  pos.needsUpdate = true;
}

function updateBoltZigzag(bolt: BoltData, index: number, stepTick: number) {
  if (bolt.kind === "arc") {
    const radius = 0.08 + (index % 2) * 0.032;
    const baseAngle = stepTick * 1.3 + index * 1.57;
    const span = Math.PI * 1.15;
    for (let seg = 0; seg < BOLT_SEGMENTS; seg++) {
      const frac = seg / (BOLT_SEGMENTS - 1);
      const a = baseAngle + frac * span;
      const kink = seg === 0 || seg === BOLT_SEGMENTS - 1 ? 0 : hashSigned(stepTick * 37 + index * 19 + seg * 7) * 0.032;
      const lift = hashSigned(stepTick * 29 + index * 13 + seg * 11) * 0.034;
      const r = radius + kink;
      bolt.points[seg].set(
        (bolt.dir.x * Math.cos(a) + bolt.sideA.x * Math.sin(a)) * r + bolt.sideB.x * lift,
        (bolt.dir.y * Math.cos(a) + bolt.sideA.y * Math.sin(a)) * r + bolt.sideB.y * lift,
        (bolt.dir.z * Math.cos(a) + bolt.sideA.z * Math.sin(a)) * r + bolt.sideB.z * lift,
      );
    }
    writeRibbonGeometry(bolt, 0.0055);
    return;
  }

  // Sharp jagged lightning bolt with true alternating kinks (not straight star rays)
  const reach = 0.16 + ((index * 13 + stepTick * 7) % 8) * 0.024;
  let offA = 0;
  let offB = 0;
  for (let seg = 0; seg < BOLT_SEGMENTS; seg++) {
    const frac = seg / (BOLT_SEGMENTS - 1);
    if (seg === 0) {
      offA = 0;
      offB = 0;
    } else {
      const env = Math.sin(frac * Math.PI) * 0.8 + 0.35;
      const hA = hashSigned(stepTick * 53 + index * 23 + seg * 11);
      const hB = hashSigned(stepTick * 71 + index * 31 + seg * 17);
      // Alternating kink + drift produces sharp Z-shaped electrical fractures
      offA = offA * 0.45 + (seg % 2 === 0 ? 1 : -1) * (0.028 + Math.abs(hA) * 0.042) * env;
      offB = offB * 0.45 + hB * 0.058 * env;
    }
    bolt.points[seg].set(
      bolt.dir.x * reach * frac + bolt.sideA.x * offA + bolt.sideB.x * offB,
      bolt.dir.y * reach * frac + bolt.sideA.y * offA + bolt.sideB.y * offB,
      bolt.dir.z * reach * frac + bolt.sideA.z * offA + bolt.sideB.z * offB,
    );
  }
  writeRibbonGeometry(bolt, index % 3 === 0 ? 0.007 : 0.0048);
}

function ChidoriVfx({ active, animate, palmRef }: { active: boolean; animate: boolean; palmRef: React.RefObject<THREE.Vector3> }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreSpriteRef = useRef<THREE.Sprite>(null);
  const haloSpriteRef = useRef<THREE.Sprite>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const timerRef = useRef(0);
  const tickRef = useRef(1);

  const textures = useMemo(() => {
    const core = createRadialGlowTexture("rgba(255,255,255,1)", "rgba(186,230,253,0.92)", "rgba(56,189,248,0.28)");
    const halo = createRadialGlowTexture("rgba(125,211,252,0.52)", "rgba(56,189,248,0.22)", "rgba(14,165,233,0.05)");
    const spark = createRadialGlowTexture("rgba(255,255,255,1)", "rgba(186,230,253,0.8)", "rgba(56,189,248,0.15)");
    return { core, halo, spark };
  }, []);

  const bolts = useMemo<BoltData[]>(() => {
    const items: BoltData[] = [];
    const upRef = new THREE.Vector3(0, 1, 0);
    const altRef = new THREE.Vector3(1, 0, 0);
    const vertsPerBolt = (BOLT_SEGMENTS - 1) * 2 * 6;
    const total = RADIAL_BOLTS + ARC_BOLTS;

    for (let i = 0; i < total; i++) {
      const kind: "radial" | "arc" = i < RADIAL_BOLTS ? "radial" : "arc";
      const theta = (i / total) * Math.PI * 2 + (i % 2) * 0.35;
      const phi = ((i % 5) - 2) * 0.45;
      const dir = new THREE.Vector3(Math.cos(theta) * Math.cos(phi), Math.sin(phi), Math.sin(theta) * Math.cos(phi)).normalize();
      const refAxis = Math.abs(dir.y) > 0.85 ? altRef : upRef;
      const sideA = new THREE.Vector3().crossVectors(dir, refAxis).normalize();
      const sideB = new THREE.Vector3().crossVectors(dir, sideA).normalize();

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(vertsPerBolt * 3), 3));

      const material = new THREE.MeshBasicMaterial({
        color: kind === "arc" ? "#7dd3fc" : i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#bae6fd" : "#38bdf8",
        transparent: true,
        opacity: i % 3 === 0 ? 0.96 : 0.84,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });

      const points = Array.from({ length: BOLT_SEGMENTS }, () => new THREE.Vector3());
      const bolt: BoltData = { kind, geometry, material, mesh: new THREE.Mesh(geometry, material), dir, sideA, sideB, points };
      updateBoltZigzag(bolt, i, 1);
      items.push(bolt);
    }
    return items;
  }, []);

  const sparkGeometry = useMemo(() => {
    const count = 38;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      const radius = 0.065 + (i % 7) * 0.032;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = ((i % 9) - 4) * 0.034;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useEffect(() => {
    return () => {
      textures.core.dispose();
      textures.halo.dispose();
      textures.spark.dispose();
      bolts.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      sparkGeometry.dispose();
    };
  }, [textures, bolts, sparkGeometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    group.position.copy(palmRef.current);
    const s = active ? 1 : 0.001;
    _vScale.set(s, s, s);
    group.scale.lerp(_vScale, Math.min(1, delta * 9));
    group.visible = group.scale.x > 0.02;
    if (!group.visible) return;

    const t = state.clock.getElapsedTime();
    if (coreSpriteRef.current) {
      const pulse = animate ? 0.16 + Math.sin(t * 28) * 0.026 : 0.16;
      coreSpriteRef.current.scale.set(pulse, pulse, 1);
    }
    if (haloSpriteRef.current) {
      const hPulse = animate ? 0.42 + Math.cos(t * 19) * 0.045 : 0.42;
      haloSpriteRef.current.scale.set(hPulse, hPulse, 1);
    }
    if (lightRef.current) {
      lightRef.current.intensity = animate ? 2.4 + Math.sin(t * 33) * 0.7 + Math.cos(t * 21) * 0.35 : 2.2;
    }
    if (sparksRef.current && animate) {
      sparksRef.current.rotation.y += delta * 2.2;
      sparksRef.current.rotation.z -= delta * 1.4;
    }

    timerRef.current += delta;
    if (animate && timerRef.current > 0.055) {
      timerRef.current = 0;
      tickRef.current += 1;
      const tick = tickRef.current;
      bolts.forEach((bolt, index) => updateBoltZigzag(bolt, index, tick));
    }
  });

  return (
    <group ref={groupRef}>
      <sprite ref={haloSpriteRef} scale={[0.42, 0.42, 1]}>
        <spriteMaterial map={textures.halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite ref={coreSpriteRef} scale={[0.16, 0.16, 1]}>
        <spriteMaterial map={textures.core} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {bolts.map((bolt, index) => (
        <primitive key={index} object={bolt.mesh} />
      ))}
      <points ref={sparksRef} geometry={sparkGeometry}>
        <pointsMaterial map={textures.spark} size={0.036} transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <pointLight ref={lightRef} color="#38bdf8" intensity={2.4} distance={2.5} decay={2} />
    </group>
  );
}

const TARGET_BONES = [
  "bone_Hips_01",
  "bone_Spine_011",
  "bone_Spine1_012",
  "bone_Neck_030",
  "bone_Head_031",
  "bone_LeftClav_015",
  "bone_LeftArm_016",
  "bone_LeftForeArm_017",
  "bone_LeftHand_018",
  "bone_RightClav_033",
  "bone_RightArm_034",
  "bone_RightForeArm_035",
  "bone_RightHand_036",
  "bone_Right_Finger01_037",
  "bone_Right_Finger02_038",
  "bone_Right_Finger11_039",
  "bone_Right_Finger12_040",
  "bone_Right_Finger21_041",
  "bone_Right_Finger22_042",
  "bone_Right_Finger31_043",
  "bone_Right_Finger32_00",
  "bone_Right_Finger41_044",
  "bone_Right_Finger42_045",
  "Hemline_NB_Black_Cos_Bone001_048",
  "Hemline_NB_Black_Cos_Bone002_049",
  "Hemline_NB_Black_Cos_Bone003_050",
  "Hemline_NB_Black_Cos_Bone004_051",
  "Hemline_NB_Black_Cos_Bone005_052",
  "Hemline_NB_Black_Cos_Bone006_053",
  "Hemline_NB_Black_Cos_Bone007_054",
  "Hemline_NB_Black_Cos_Bone008_055",
] as const;

function SasukeGlbModel({ mode, animate, pointer }: { mode: StanceMode; animate: boolean; pointer: { x: number; y: number } }) {
  const { scene } = useGLTF(MODEL_PATH);
  const stageRootRef = useRef<THREE.Group>(null);
  const modelHolderRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const bonesRef = useRef<Record<string, BoneCache>>({});
  const palmLocalPos = useRef(new THREE.Vector3(-0.35, 1.15, 0.3));

  const isChidori = mode === "chidori";

  useEffect(() => {
    if (modelHolderRef.current) {
      modelHolderRef.current.scale.set(1, 1, 1);
      modelHolderRef.current.position.set(0, 0, 0);
    }
    stageRootRef.current?.updateMatrixWorld(true);
    scene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(scene);
    const localMin = stageRootRef.current ? stageRootRef.current.worldToLocal(box.min.clone()) : box.min.clone();
    const localMax = stageRootRef.current ? stageRootRef.current.worldToLocal(box.max.clone()) : box.max.clone();
    const height = localMax.y - localMin.y;
    const cx = (localMin.x + localMax.x) * 0.5;
    const cz = (localMin.z + localMax.z) * 0.5;

    const targetHeight = 2.15;
    const scale = height > 0.001 ? targetHeight / height : 2.15;

    if (modelHolderRef.current) {
      modelHolderRef.current.scale.setScalar(scale);
      modelHolderRef.current.position.set(-cx * scale, -localMin.y * scale, -cz * scale);
      modelHolderRef.current.updateMatrixWorld(true);
    }

    const cache: Record<string, BoneCache> = {};
    const wanted = new Set<string>(TARGET_BONES);

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
      }
      if (wanted.has(obj.name) && obj.parent) {
        const parentWorld = new THREE.Quaternion();
        obj.parent.getWorldQuaternion(parentWorld);
        cache[obj.name] = {
          bone: obj,
          restLocal: obj.quaternion.clone(),
          parentWorld,
          parentWorldInv: parentWorld.clone().invert(),
        };
      }
    });

    bonesRef.current = cache;

    return () => {
      Object.values(cache).forEach(({ bone, restLocal }) => {
        bone.quaternion.copy(restLocal);
      });
    };
  }, [scene]);

  useFrame((state, delta) => {
    const bones = bonesRef.current;
    const t = state.clock.getElapsedTime();
    const smooth = Math.min(1, delta * 7);

    const breathe = animate ? Math.sin(t * 2.1) : 0;
    const sway = animate ? Math.cos(t * 1.15) : 0;

    // Spine subtle breathing & heroic stance turn
    const torsoYaw = isChidori ? 0.24 : 0.08;
    setBoneWorldEuler(bones.bone_Spine_011, breathe * 0.025, torsoYaw * 0.45, sway * 0.018, smooth);
    setBoneWorldEuler(bones.bone_Spine1_012, breathe * 0.032, torsoYaw * 0.55, sway * 0.015, smooth);

    // Head & neck track cursor smoothly
    const headYaw = pointer.x * 0.38 - torsoYaw * 0.65;
    const headPitch = pointer.y * 0.16 + breathe * 0.015;
    setBoneWorldEuler(bones.bone_Neck_030, headPitch * 0.35, headYaw * 0.38, 0, smooth);
    setBoneWorldEuler(bones.bone_Head_031, headPitch * 0.65, headYaw * 0.62, sway * -0.02, smooth);

    // Left arm relaxed natural stance
    setBoneWorldEuler(bones.bone_LeftArm_016, 0.06 + breathe * 0.02, -0.08, -0.44 + sway * 0.02, smooth);
    setBoneWorldEuler(bones.bone_LeftForeArm_017, -0.22, -0.08, -0.08, smooth);

    // Right arm & palm-up supination for Chidori vs relaxed idle stance
    if (isChidori) {
      const tremor = animate ? Math.sin(t * 14) * 0.01 : 0;
      setBoneWorldEuler(bones.bone_RightArm_034, -0.74 + tremor, 0.22, 0.26 + breathe * 0.02, smooth);
      setBoneWorldEuler(bones.bone_RightForeArm_035, -0.48 - tremor, 0.28, 0.08, smooth);
      // Supinate wrist around its local +X forearm axis so the palm turns upward to cradle Chidori
      setBoneLocalAxis(bones.bone_RightHand_036, LOCAL_X, 1.18, smooth);
    } else {
      setBoneWorldEuler(bones.bone_RightArm_034, 0.06 - breathe * 0.02, 0.08, 0.44 - sway * 0.02, smooth);
      setBoneWorldEuler(bones.bone_RightForeArm_035, -0.2, 0.08, 0.08, smooth);
      setBoneLocalAxis(bones.bone_RightHand_036, LOCAL_X, 0, smooth);
    }

    // Curl fingers naturally inward toward the palm around each finger's local +Z knuckle axis
    const fingerCurl = isChidori ? 0.58 : 0.12;
    [
      bones.bone_Right_Finger11_039,
      bones.bone_Right_Finger21_041,
      bones.bone_Right_Finger31_043,
      bones.bone_Right_Finger41_044,
    ].forEach((b) => setBoneLocalAxis(b, LOCAL_Z, fingerCurl * 0.72, smooth));
    [
      bones.bone_Right_Finger12_040,
      bones.bone_Right_Finger22_042,
      bones.bone_Right_Finger32_00,
      bones.bone_Right_Finger42_045,
    ].forEach((b) => setBoneLocalAxis(b, LOCAL_Z, fingerCurl, smooth));

    // Flowing wind cloth animation on coat/apron hemline bone chains
    const chainA = [
      bones.Hemline_NB_Black_Cos_Bone001_048,
      bones.Hemline_NB_Black_Cos_Bone002_049,
      bones.Hemline_NB_Black_Cos_Bone003_050,
      bones.Hemline_NB_Black_Cos_Bone004_051,
    ];
    const chainB = [
      bones.Hemline_NB_Black_Cos_Bone005_052,
      bones.Hemline_NB_Black_Cos_Bone006_053,
      bones.Hemline_NB_Black_Cos_Bone007_054,
      bones.Hemline_NB_Black_Cos_Bone008_055,
    ];
    if (animate) {
      const windBoost = isChidori ? 1.45 : 1;
      chainA.forEach((b, i) => {
        const wave = Math.sin(t * 2.8 * windBoost - i * 0.65) * (0.045 + i * 0.02) * windBoost;
        setBoneWorldEuler(b, wave, 0, wave * 0.45, smooth);
      });
      chainB.forEach((b, i) => {
        const wave = Math.sin(t * 2.6 * windBoost - i * 0.7 + 1.1) * (0.045 + i * 0.02) * windBoost;
        setBoneWorldEuler(b, wave, 0, -wave * 0.45, smooth);
      });
    }

    // Compute exact palm center & outward palm normal from real wrist/index/middle/pinky bones
    const rightWrist = bones.bone_RightHand_036?.bone;
    const rightIndex = bones.bone_Right_Finger11_039?.bone;
    const rightMid = bones.bone_Right_Finger21_041?.bone;
    const rightPinky = bones.bone_Right_Finger41_044?.bone;
    if (rightWrist && stageRootRef.current) {
      stageRootRef.current.updateMatrixWorld(true);
      rightWrist.getWorldPosition(_vWrist);
      if (rightIndex && rightMid && rightPinky) {
        rightIndex.getWorldPosition(_vIndex);
        rightMid.getWorldPosition(_vMid);
        rightPinky.getWorldPosition(_vPinky);
        // Center of the palm meat (75% from wrist to middle-finger knuckle)
        _vPalm.copy(_vWrist).lerp(_vMid, 0.75);
        // True outward palm normal via cross(index - wrist, pinky - wrist)
        _vEdgeA.subVectors(_vIndex, _vWrist);
        _vEdgeB.subVectors(_vPinky, _vWrist);
        _vNormal.crossVectors(_vEdgeA, _vEdgeB).normalize();
        // Offset 5.5cm strictly along the palm normal so Chidori sits right in his cupped palm from every angle
        _vPalm.addScaledVector(_vNormal, 0.055);
      } else {
        _vPalm.copy(_vWrist);
      }
      stageRootRef.current.worldToLocal(_vPalm);
      palmLocalPos.current.copy(_vPalm);
    }

    if (ringRef.current && animate) {
      ringRef.current.rotation.z += delta * (isChidori ? 0.55 : 0.25);
    }
  });

  return (
    <group ref={stageRootRef} position={[0, -0.96, 0]}>
      {/* Dark octagonal architectural pedestal matching levian.dev */}
      <group position={[0, -0.07, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.92, 0.98, 0.14, 8]} />
          <meshStandardMaterial color="#111922" roughness={0.68} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0.072, 0]} receiveShadow>
          <cylinderGeometry args={[0.78, 0.82, 0.02, 32]} />
          <meshStandardMaterial color="#16202b" roughness={0.52} metalness={0.38} />
        </mesh>
        <mesh ref={ringRef} position={[0, 0.078, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.84, 0.88, 48]} />
          <meshBasicMaterial color="#a3e635" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.008, 8, 48]} />
          <meshBasicMaterial color={isChidori ? "#38bdf8" : "#4d7c0f"} transparent opacity={0.45} />
        </mesh>
      </group>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={2.4} blur={1.8} far={1.8} color="#05080b" />

      {/* Real GLB Sasuke */}
      <group ref={modelHolderRef}>
        <primitive object={scene} />
      </group>

      {/* Volumetric zigzag Chidori lightning locked directly to Sasuke's palm normal */}
      <ChidoriVfx active={isChidori} animate={animate} palmRef={palmLocalPos} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);

export function SasukeStage() {
  const [mode, setMode] = useState<StanceMode>("chidori");
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const animate = playing && !reduced;

  const resetView = () => {
    controlsRef.current?.reset();
  };

  return (
    <div
      className="identity-graph-wrap sasuke-stage-wrap"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPointer({
          x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
        });
      }}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
    >
      <span className="graph-corner graph-corner-tl" aria-hidden="true" />
      <span className="graph-corner graph-corner-tr" aria-hidden="true" />
      <span className="graph-corner graph-corner-bl" aria-hidden="true" />
      <span className="graph-corner graph-corner-br" aria-hidden="true" />

      <div className="graph-caption">
        <span className="graph-caption-title">
          <span className="status-pip" aria-hidden="true" />
          SASUKE / 3D STAGE
        </span>
        <span>{mode === "chidori" ? "CHIDORI · ACTIVE" : "IDLE · CALM STANCE"}</span>
      </div>

      <div className="sasuke-canvas-stage" aria-label="Interactive 3D animated Sasuke model. Drag to rotate.">
        <StageErrorBoundary
          fallback={
            <div className="sasuke-fallback">
              <span>WEBGL UNAVAILABLE</span>
              <p>3D preview requires WebGL in this browser.</p>
            </div>
          }
        >
          <Canvas
            shadows
            dpr={[1, 1.75]}
            camera={{ position: [0.18, 0.22, 3.75], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
          >
            <fog attach="fog" args={["#0d141c", 4.8, 9.5]} />
            <hemisphereLight args={["#dbeafe", "#111922", 1.1]} />
            <directionalLight position={[2.4, 3.8, 3.4]} intensity={1.75} color="#f8fafc" castShadow />
            <directionalLight position={[-2.6, 2.2, -2.2]} intensity={1.4} color="#a3e635" />
            <directionalLight position={[2.2, 1.1, -2.4]} intensity={1.0} color="#38bdf8" />
            <Suspense fallback={null}>
              <SasukeGlbModel mode={mode} animate={animate} pointer={pointer} />
            </Suspense>
            <OrbitControls
              ref={controlsRef}
              target={[0, -0.02, 0]}
              enablePan={false}
              enableZoom={false}
              enableDamping
              dampingFactor={0.07}
              minPolarAngle={Math.PI * 0.25}
              maxPolarAngle={Math.PI * 0.62}
            />
          </Canvas>
        </StageErrorBoundary>
        <span className="sasuke-drag-hint" aria-hidden="true">DRAG TO ROTATE 360°</span>
      </div>

      <div className="graph-detail sasuke-footer">
        <div className="graph-detail-head">
          <span className="graph-detail-index">MODEL / UCHIHA SASUKE</span>
          <span className="graph-detail-meta">GLB · RIGGED 3D</span>
        </div>
        <div className="sasuke-controls">
          <button
            type="button"
            className={mode === "chidori" ? "is-active" : ""}
            aria-pressed={mode === "chidori"}
            onClick={() => setMode((current) => (current === "chidori" ? "calm" : "chidori"))}
          >
            {mode === "chidori" ? "Chidori: ON" : "Chidori: OFF"}
          </button>
          <button
            type="button"
            aria-pressed={!playing}
            onClick={() => setPlaying((value) => !value)}
          >
            <Icon name={playing ? "pause" : "play"} />
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={resetView}>
            Reset view
            <Icon name="reset" />
          </button>
        </div>
      </div>
    </div>
  );
}
