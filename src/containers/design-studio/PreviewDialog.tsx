"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Modal } from "@/components/ui/modal";
import type { DesignEditor } from "@/lib/design-editor";
import { downloadBlob } from "@/lib/design-files";
import { materials } from "@/containers/produk/data";

type Model = "jar" | "bottle" | "can" | "pouch" | "serum" | "supplement";
const MODELS: { id: Model; name: string }[] = [
    { id: "jar", name: "Jar" },
    { id: "bottle", name: "Botol" },
    { id: "can", name: "Kaleng" },
    { id: "pouch", name: "Pouch makanan" },
    { id: "serum", name: "Botol serum / pipet" },
    { id: "supplement", name: "Botol suplemen" },
];

export default function PreviewDialog({ editor, onClose }: { editor: DesignEditor; onClose: () => void }) {
    const host = useRef<HTMLDivElement>(null);
    const [model, setModel] = useState<Model>("jar");
    const [background, setBackground] = useState<"studio" | "shelf">("studio");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const capture = useRef<(() => void) | null>(null);
    const reset = useRef<(() => void) | null>(null);
    const spec = editor.doc.spec;

    useEffect(() => {
        const container = host.current;
        if (!container) return;
        let cancelled = false;
        let cleanup = () => {};

        async function init() {
            try {
                const artwork = await editor.preview(150);
                if (cancelled || !container) return;
                const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                renderer.outputColorSpace = THREE.SRGBColorSpace;
                container.appendChild(renderer.domElement);
                const scene = new THREE.Scene();
                const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
                camera.position.set(0, 0.7, 8.5);
                const controls = new OrbitControls(camera, renderer.domElement);
                controls.enableDamping = true;
                controls.minDistance = 4;
                controls.maxDistance = 14;
                controls.maxPolarAngle = Math.PI * 0.65;
                controls.target.set(0, 0, 0);

                scene.add(new THREE.HemisphereLight(0xffffff, 0x8b8175, 2.4));
                const light = new THREE.DirectionalLight(0xffffff, 2.5);
                light.position.set(3, 5, 5);
                scene.add(light);
                const fill = new THREE.DirectionalLight(0xffffff, 1.2);
                fill.position.set(-4, 2, 3);
                scene.add(fill);

                const product = new THREE.Group();
                scene.add(product);
                const roughness = spec.lam === "gloss" ? 0.25 : spec.lam === "matte" ? 0.8 : 0.5;
                const body = (color: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
                const cylinder = (top: number, bottom: number, height: number, y: number, material: THREE.Material) => {
                    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 96), material);
                    mesh.position.y = y;
                    product.add(mesh);
                    return mesh;
                };

                let radius = 1.25;
                let centerY = 0;
                let availableHeight = 1.5;
                let bottom = -1;
                if (model === "jar") {
                    cylinder(1.25, 1.18, 2, -0.15, body(0x8d6748));
                    cylinder(1.3, 1.3, 0.38, 1.03, body(0x292929));
                    bottom = -1.15;
                } else if (model === "bottle") {
                    radius = 0.78;
                    cylinder(radius, radius, 2.65, -0.65, body(0x527b65));
                    cylinder(0.32, radius, 0.8, 1.075, body(0x527b65));
                    cylinder(0.32, 0.32, 0.55, 1.75, body(0x527b65));
                    cylinder(0.36, 0.36, 0.3, 2.12, body(0x222222));
                    centerY = -0.65;
                    availableHeight = 2.2;
                    bottom = -1.975;
                } else if (model === "can") {
                    radius = 0.9;
                    cylinder(radius, radius, 2.8, 0, body(0xb8bdc2, 0.65));
                    cylinder(0.82, radius, 0.12, 1.46, body(0xd8dadd, 0.8));
                    cylinder(radius, 0.82, 0.12, -1.46, body(0xd8dadd, 0.8));
                    availableHeight = 2.5;
                    bottom = -1.52;
                } else if (model === "serum") {
                    radius = 0.72;
                    cylinder(radius, radius, 1.8, -0.65, body(0x6e3e20));
                    cylinder(0.3, radius, 0.4, 0.45, body(0x6e3e20));
                    cylinder(0.38, 0.38, 0.35, 0.8, body(0x222222));
                    const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 8, 24), body(0x222222));
                    bulb.position.y = 1.35;
                    product.add(bulb);
                    centerY = -0.65;
                    availableHeight = 1.55;
                    bottom = -1.55;
                } else if (model === "supplement") {
                    radius = 0.95;
                    cylinder(radius, radius, 2.5, -0.2, body(0xf0eee8));
                    cylinder(1, 1, 0.55, 1.3, body(0x303030));
                    centerY = -0.2;
                    availableHeight = 2.2;
                    bottom = -1.45;
                } else {
                    const geometry = new THREE.BoxGeometry(2.5, 3.4, 0.65, 32, 32, 8);
                    const positions = geometry.attributes.position;
                    for (let i = 0; i < positions.count; i++) {
                        const x = positions.getX(i);
                        const y = positions.getY(i);
                        const z = positions.getZ(i);
                        const bulge = Math.cos((x / 1.25) * Math.PI / 2) * Math.cos((y / 1.7) * Math.PI / 2);
                        positions.setZ(i, z * (0.35 + 1.1 * bulge));
                    }
                    geometry.computeVertexNormals();
                    product.add(new THREE.Mesh(geometry, body(0xd8c7a7)));
                    availableHeight = 2.6;
                    bottom = -1.7;
                }

                const texture = new THREE.CanvasTexture(artwork);
                texture.colorSpace = THREE.SRGBColorSpace;
                texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
                const labelMaterial = new THREE.MeshStandardMaterial({
                    map: texture, transparent: true, roughness,
                    metalness: spec.material === "film_silver" ? 0.35 : 0,
                    depthWrite: false, side: THREE.DoubleSide,
                    polygonOffset: true, polygonOffsetFactor: -1,
                });
                const ratio = spec.w / spec.h;
                let labelHeight = Math.min(availableHeight, 1.8);
                let labelWidth = labelHeight * ratio;
                const maxWidth = model === "pouch" ? 2.1 : radius * Math.PI * 0.85;
                if (labelWidth > maxWidth) {
                    labelWidth = maxWidth;
                    labelHeight = labelWidth / ratio;
                }
                let labelGeometry: THREE.BufferGeometry;
                if (model === "pouch") {
                    labelGeometry = new THREE.PlaneGeometry(labelWidth, labelHeight, 32, 32);
                    const p = labelGeometry.attributes.position;
                    for (let i = 0; i < p.count; i++) {
                        const x = p.getX(i);
                        const y = p.getY(i);
                        const bulge = Math.cos((x / 1.25) * Math.PI / 2) * Math.cos((y / 1.7) * Math.PI / 2);
                        p.setZ(i, 0.325 * (0.35 + 1.1 * bulge) + 0.015);
                    }
                    labelGeometry.computeVertexNormals();
                } else {
                    const theta = labelWidth / radius;
                    labelGeometry = new THREE.CylinderGeometry(radius + 0.012, radius + 0.012, labelHeight, 96, 1, true, -theta / 2, theta);
                }
                const label = new THREE.Mesh(labelGeometry, labelMaterial);
                label.position.y = centerY;
                product.add(label);

                const floor = new THREE.Mesh(new THREE.CircleGeometry(3.5, 64), new THREE.ShadowMaterial({ opacity: 0.15 }));
                floor.rotation.x = -Math.PI / 2;
                floor.position.y = bottom - 0.01;
                floor.receiveShadow = true;
                scene.add(floor);
                light.castShadow = true;
                renderer.shadowMap.enabled = true;
                product.traverse((child) => { if (child instanceof THREE.Mesh) child.castShadow = true; });

                if (background === "shelf") {
                    const shelfMaterial = body(0xb58b60);
                    const shelf = new THREE.Mesh(new THREE.BoxGeometry(12, 0.15, 5), shelfMaterial);
                    shelf.position.y = bottom - 0.09;
                    scene.add(shelf);
                    const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), body(0xe8dcc8));
                    back.position.set(0, 1, -2);
                    scene.add(back);
                    const upper = new THREE.Mesh(new THREE.BoxGeometry(12, 0.12, 1.2), shelfMaterial);
                    upper.position.set(0, 2.6, -1.5);
                    scene.add(upper);
                }

                const resize = () => {
                    const w = Math.max(1, container.clientWidth);
                    const h = Math.max(1, container.clientHeight);
                    renderer.setSize(w, h);
                    camera.aspect = w / h;
                    camera.updateProjectionMatrix();
                };
                const observer = new ResizeObserver(resize);
                observer.observe(container);
                resize();
                let frame = 0;
                const animate = () => {
                    controls.update();
                    renderer.render(scene, camera);
                    frame = requestAnimationFrame(animate);
                };
                animate();
                reset.current = () => {
                    camera.position.set(0, 0.7, 8.5);
                    controls.target.set(0, 0, 0);
                    controls.update();
                };
                capture.current = () => {
                    renderer.render(scene, camera);
                    const out = document.createElement("canvas");
                    out.width = renderer.domElement.width;
                    out.height = renderer.domElement.height;
                    const ctx = out.getContext("2d");
                    if (!ctx) return;
                    ctx.fillStyle = background === "shelf" ? "#e8dcc8" : "#f3f1ed";
                    ctx.fillRect(0, 0, out.width, out.height);
                    ctx.drawImage(renderer.domElement, 0, 0);
                    out.toBlob((blob) => { if (blob) downloadBlob(blob, "image/png", "kitalabel-preview.png"); });
                };
                setLoading(false);
                cleanup = () => {
                    cancelAnimationFrame(frame);
                    observer.disconnect();
                    controls.dispose();
                    const geometries = new Set<THREE.BufferGeometry>();
                    const mats = new Set<THREE.Material>();
                    scene.traverse((child) => {
                        if (child instanceof THREE.Mesh) {
                            geometries.add(child.geometry);
                            const list = Array.isArray(child.material) ? child.material : [child.material];
                            list.forEach((m) => mats.add(m));
                        }
                    });
                    geometries.forEach((g) => g.dispose());
                    mats.forEach((m) => m.dispose());
                    texture.dispose();
                    renderer.dispose();
                    renderer.domElement.remove();
                    capture.current = null;
                    reset.current = null;
                };
            } catch (e) {
                if (!cancelled) {
                    setError(e instanceof Error ? `Preview 3D tidak dapat dibuka: ${e.message}` : "Preview 3D tidak dapat dibuka.");
                    setLoading(false);
                }
            }
        }
        void init();
        return () => {
            cancelled = true;
            cleanup();
        };
    }, [editor, model, background, spec]);

    return (
        <Modal title="Preview kemasan" description={`${editor.variant.name} · ${materials[spec.material].name} · ${spec.lam === "none" ? "Tanpa finishing" : spec.lam}`} onClose={onClose} className="max-w-5xl">
            <div className="grid min-h-0 overflow-y-auto md:grid-cols-[1fr_230px]">
                <div className="relative h-[55dvh] min-h-80 bg-[#f3f1ed] md:h-[68dvh]">
                    <div ref={host} className="absolute inset-0" />
                    {loading && <div className="absolute inset-0 flex items-center justify-center text-sm text-neutral-500">Menyiapkan model dan desain…</div>}
                    {error && <div role="alert" className="absolute inset-0 flex items-center justify-center p-6 text-sm text-red-600">{error}</div>}
                    <p className="pointer-events-none absolute bottom-3 left-0 w-full text-center text-xs text-neutral-600">Seret untuk putar · Gulir untuk zoom</p>
                </div>
                <div className="space-y-5 p-5">
                    <label className="ds-field">Model kemasan
                        <select aria-label="Model kemasan" value={model} onChange={(e) => setModel(e.target.value as Model)}>
                            {MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </label>
                    <fieldset>
                        <legend className="ds-label">Latar preview</legend>
                        <div className="grid grid-cols-2 gap-2">
                            <button type="button" className="ds-choice" aria-pressed={background === "studio"} onClick={() => setBackground("studio")}>Studio</button>
                            <button type="button" className="ds-choice" aria-pressed={background === "shelf"} onClick={() => setBackground("shelf")}>Rak supermarket</button>
                        </div>
                    </fieldset>
                    <p className="text-xs leading-5 text-neutral-500">Simulasi tampilan; warna cetak dapat berbeda.</p>
                    <button type="button" className="ds-button w-full" onClick={() => reset.current?.()}><RotateCcw className="size-4" /> Reset tampilan</button>
                    <button type="button" className="ds-button ds-primary w-full" disabled={loading || !!error} onClick={() => capture.current?.()}><Download className="size-4" /> Unduh PNG</button>
                </div>
            </div>
        </Modal>
    );
}
