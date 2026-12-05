"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CITIES, INBOUND_REGIONS, KOCHI_AIRPORT } from "@/lib/content";

const EARTH_RADIUS = 1;
const FLIGHT_SECONDS = 11;
const VIEW_LATITUDE = 17;
const VIEW_LONGITUDE = 55;
const MAP = "/assets/globe/earth-map.webp";
const MAP_COLOR = "/assets/globe/earth-map-color.webp"; // natural colours, used on the treatment pages

function geographicPoint(latitude: number, longitude: number) {
  const lat = THREE.MathUtils.degToRad(latitude);
  const lon = THREE.MathUtils.degToRad(longitude);
  return new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
}

class FlightPath extends THREE.Curve<THREE.Vector3> {
  private readonly angle: number;
  private readonly altitude: number;

  constructor(private readonly origin: THREE.Vector3, private readonly destination: THREE.Vector3) {
    super();
    this.angle = origin.angleTo(destination);
    this.altitude = 0.075 + this.angle * 0.17;
  }

  getPoint(t: number, target = new THREE.Vector3()) {
    const divisor = Math.sin(this.angle);
    const originWeight = Math.sin((1 - t) * this.angle) / divisor;
    const destinationWeight = Math.sin(t * this.angle) / divisor;
    const radius = EARTH_RADIUS + 0.005 + this.altitude * Math.sin(t * Math.PI);
    return target.copy(this.origin).multiplyScalar(originWeight)
      .addScaledVector(this.destination, destinationWeight).multiplyScalar(radius);
  }
}

function buildPlane() {
  const plane = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xf8f5f0, roughness: 0.63 });
  const wingMaterial = new THREE.MeshStandardMaterial({ color: 0xe3ded8, roughness: 0.72 });
  const engineMaterial = new THREE.MeshStandardMaterial({ color: 0x6a6765, roughness: 0.56 });

  const fuselage = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, -0.86), new THREE.Vector2(0.052, -0.79), new THREE.Vector2(0.104, -0.47),
    new THREE.Vector2(0.125, -0.20), new THREE.Vector2(0.125, 0.58), new THREE.Vector2(0.106, 0.72),
    new THREE.Vector2(0.068, 0.84), new THREE.Vector2(0, 0.91),
  ], 14), bodyMaterial);
  fuselage.rotation.x = Math.PI / 2;
  plane.add(fuselage);

  const wings = [
    [-0.09, 0.26], [-0.9, -0.25], [-0.91, -0.42], [-0.19, -0.24],
    [0.19, -0.24], [0.91, -0.42], [0.9, -0.25], [0.09, 0.26],
  ];
  const tail = [[-0.04, -0.49], [-0.37, -0.74], [-0.37, -0.83], [0.37, -0.83], [0.37, -0.74], [0.04, -0.49]];
  for (const outline of [wings, tail]) {
    const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    const surface = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false }), wingMaterial);
    surface.rotation.x = Math.PI / 2;
    plane.add(surface);
  }

  const fin = new THREE.Shape([
    new THREE.Vector2(0, -0.45), new THREE.Vector2(-0.32, -0.71),
    new THREE.Vector2(-0.31, -0.83), new THREE.Vector2(0, -0.82),
  ]);
  const stabilizer = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.032, bevelEnabled: false }), bodyMaterial);
  stabilizer.setRotationFromMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0),
  ));
  plane.add(stabilizer);

  const engineGeometry = new THREE.CylinderGeometry(0.069, 0.059, 0.25, 10);
  for (const side of [-1, 1]) {
    const engine = new THREE.Mesh(engineGeometry, engineMaterial);
    engine.rotation.x = Math.PI / 2;
    engine.position.set(side * 0.33, -0.089, 0.02);
    plane.add(engine);
  }
  return plane;
}

export default function GlobeScene({
  active,
  ready,
  onReadyChange,
  originName,
  destinationName = "Kochi · COK",
  regionNames,
  ariaLabel = "Interactive globe with flight routes to Kochi. Drag or use the arrow keys to rotate. Press Home to reset.",
}: {
  active: number;
  ready: boolean;
  onReadyChange: (ready: boolean) => void;
  originName?: string;
  destinationName?: string;
  regionNames?: Record<(typeof INBOUND_REGIONS)[number]["id"], string>;
  ariaLabel?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const originLabel = useRef<HTMLSpanElement>(null);
  const destinationLabel = useRef<HTMLSpanElement>(null);
  const regionLabels = useRef<(HTMLSpanElement | null)[]>([]);
  const activeRoute = useRef(active);

  useEffect(() => { activeRoute.current = active; }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    const origin = originLabel.current;
    const destination = destinationLabel.current;
    if (!host || !origin || !destination) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    const keyLight = new THREE.DirectionalLight(0xfff8f3, 2.5);
    const rimLight = new THREE.DirectionalLight(0xfff8f3, 0.48);
    scene.add(keyLight, rimLight, new THREE.AmbientLight(0xffffff, host.closest(".tr") ? 1.5 : 0.7));

    // The Natural Earth map is equirectangular, with its seam at 180°.
    const globeGeometry = new THREE.SphereGeometry(EARTH_RADIUS, 96, 64);
    const globeMaterial = new THREE.MeshStandardMaterial({ roughness: 0.96 });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    if (host.closest(".tr")) {
      // soft teal atmosphere hugging the limb, so the earth sits in the page's green theme
      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(EARTH_RADIUS * 1.12, 64, 48),
        new THREE.ShaderMaterial({
          transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
          vertexShader: "varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
          fragmentShader: "varying vec3 n; varying vec3 v; void main(){ float f = pow(clamp(-dot(n, v) * 1.9, 0.0, 1.0), 2.5); gl_FragColor = vec4(0.30, 0.82, 0.76, 1.0) * f * 0.7; }",
        }),
      );
      scene.add(atmosphere);
    }

    const kochi = geographicPoint(KOCHI_AIRPORT.latitude, KOCHI_AIRPORT.longitude);
    const originPoints = CITIES.map(({ latitude, longitude }) => geographicPoint(latitude, longitude));
    const paths = originPoints.map((point) => new FlightPath(point, kochi));
    const routeMeshes = paths.map((path) => {
      const geometry = new THREE.TubeGeometry(path, 60, 0.0016, 5, false);
      const material = new THREE.MeshBasicMaterial({ color: 0xebe7e3, transparent: true, depthWrite: false });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      return mesh;
    });

    const markerGeometry = new THREE.SphereGeometry(0.0058, 12, 8);
    const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const markers = [...originPoints, kochi].map((point) => {
      const marker = new THREE.Mesh(markerGeometry, markerMaterial);
      marker.position.copy(point).multiplyScalar(1.006);
      scene.add(marker);
      return marker;
    });
    markers[markers.length - 1].scale.setScalar(1.75);

    // Treatment pages show the earth without Gulf routes or regions (see orbit mode below).
    const regions = host.closest(".tr") ? [] : INBOUND_REGIONS;
    const regionPoints = regions.map(({ latitude, longitude }) => geographicPoint(latitude, longitude));
    const regionPaths = regionPoints.map((point) => new FlightPath(point, kochi));
    regionPaths.forEach((path, index) => {
      scene.add(new THREE.Mesh(
        new THREE.TubeGeometry(path, 90, 0.0011, 5, false),
        new THREE.MeshBasicMaterial({ color: 0xebe7e3, transparent: true, opacity: 0.26, depthWrite: false }),
      ));
      const marker = new THREE.Mesh(markerGeometry, markerMaterial);
      marker.position.copy(regionPoints[index]).multiplyScalar(1.006);
      marker.scale.setScalar(0.75);
      scene.add(marker);
    });

    // One plane from the chosen Gulf city and one from each further region.
    const planes = Array.from({ length: 1 + regions.length }, buildPlane);
    scene.add(...planes);

    // Treatment pages: no A→B routes — a fleet of planes circles the whole earth on tilted orbits
    const orbitMode = !!host.closest(".tr");
    type Orbit = { u: THREE.Vector3; v: THREE.Vector3; speed: number; phase: number; r: number; plane: THREE.Group };
    const orbits: Orbit[] = [];
    if (orbitMode) {
      planes.forEach((p) => (p.visible = false));
      routeMeshes.forEach((m) => (m.visible = false));
      markers.forEach((m) => (m.visible = false));
      const defs = [
        // inclination°, node°, deg/s (sign = direction), altitude, phase
        [62, 10, 9, 0.09, 0], [-48, 120, -7, 0.075, 1.4], [20, 250, 11, 0.105, 3.1],
        [78, 200, -6, 0.085, 4.4], [-25, 60, 8, 0.095, 2.2], [48, 310, -10, 0.07, 5.3],
      ];
      for (const [incl, node, speed, alt, phase] of defs.slice(0, 0)) { // treatment pages show the bare earth — no planes or rings
        const n = new THREE.Vector3(0, 1, 0)
          .applyAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(incl))
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(node));
        const u = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0.3, 0.9, 0.2)).normalize();
        const v = new THREE.Vector3().crossVectors(n, u).normalize();
        const r = EARTH_RADIUS + alt;
        const ring = new THREE.CatmullRomCurve3(
          Array.from({ length: 96 }, (_, k) => {
            const a = (k / 96) * Math.PI * 2;
            return u.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r);
          }),
          true,
        );
        const ringMesh = new THREE.Mesh(
          new THREE.TubeGeometry(ring, 160, 0.0012, 4, true),
          new THREE.MeshBasicMaterial({ color: 0xebe7e3, transparent: true, opacity: 0.2, depthWrite: false }),
        );
        scene.add(ringMesh);
        const plane = buildPlane();
        scene.add(plane);
        orbits.push({ u, v, speed: THREE.MathUtils.degToRad(speed), phase, r, plane });
      }
    }

    let width = 1;
    let height = 1;
    let latitude = VIEW_LATITUDE;
    let longitude = VIEW_LONGITUDE;
    let targetLatitude = latitude;
    let targetLongitude = longitude;
    let visible = false;
    let loaded = false;
    let disposed = false;
    let lostContext = false;
    let frame = 0;
    let previousTime = 0;
    let elapsed = 0;
    let selectedSince = 0;
    let selected = activeRoute.current;
    let drag: { id: number; x: number; y: number } | undefined;

    const screenPoint = new THREE.Vector3();
    const cameraDirection = new THREE.Vector3();
    const right = new THREE.Vector3();
    const lightUp = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const radialUp = new THREE.Vector3();
    const planeRight = new THREE.Vector3();
    const planeUp = new THREE.Vector3();
    const orientation = new THREE.Matrix4();

    function positionLabel(element: HTMLElement, point: THREE.Vector3) {
      const hidden = point.dot(cameraDirection) <= 0.3;
      if (element.hidden !== hidden) element.hidden = hidden;
      if (hidden) return;
      screenPoint.copy(point).project(camera);
      element.style.left = `${(screenPoint.x + 1) * width / 2}px`;
      element.style.top = `${(1 - screenPoint.y) * height / 2}px`;
    }

    function draw(delta: number) {
      elapsed += delta;
      const easing = delta ? 1 - Math.exp(-18 * delta) : 1;
      latitude = THREE.MathUtils.lerp(latitude, targetLatitude, easing);
      longitude = THREE.MathUtils.lerp(longitude, targetLongitude, easing);
      cameraDirection.copy(geographicPoint(latitude, longitude));
      camera.position.copy(cameraDirection).multiplyScalar(3.88);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      right.setFromMatrixColumn(camera.matrixWorld, 0);
      lightUp.setFromMatrixColumn(camera.matrixWorld, 1);
      keyLight.position.copy(cameraDirection).addScaledVector(right, 1.1).addScaledVector(lightUp, 1.7);
      rimLight.position.copy(cameraDirection).multiplyScalar(-0.45).addScaledVector(right, 1.3).addScaledVector(lightUp, 0.25);

      if (activeRoute.current !== selected) {
        selected = activeRoute.current;
        selectedSince = elapsed;
      }

      if (orbitMode) {
        if (!drag) targetLongitude -= delta * 5;
        orbits.forEach((o) => {
          const a = o.phase + o.speed * elapsed;
          const dir = Math.sign(o.speed);
          o.plane.position.copy(o.u).multiplyScalar(Math.cos(a) * o.r).addScaledVector(o.v, Math.sin(a) * o.r);
          forward.copy(o.u).multiplyScalar(-Math.sin(a)).addScaledVector(o.v, Math.cos(a)).multiplyScalar(dir).normalize();
          radialUp.copy(o.plane.position).normalize();
          planeRight.crossVectors(radialUp, forward).normalize();
          planeUp.crossVectors(forward, planeRight);
          o.plane.quaternion.setFromRotationMatrix(orientation.makeBasis(planeRight, planeUp, forward));
          o.plane.scale.setScalar(0.045 * (width < 480 ? 1.25 : 1));
        });
        origin!.hidden = true;
        destination!.hidden = true;
        renderer.render(scene, camera);
        return;
      }

      // Only the chosen city's route is drawn; the other Gulf cities stay as small dots.
      const fade = delta ? 1 - Math.exp(-7 * delta) : 1;
      routeMeshes.forEach((mesh, index) => {
        mesh.material.opacity = THREE.MathUtils.lerp(mesh.material.opacity, index === selected ? 0.85 : 0, fade);
        mesh.visible = mesh.material.opacity > 0.01;
        markers[index].scale.setScalar(index === selected ? 1.4 : 0.62);
      });

      planes.forEach((plane, index) => {
        const path = index ? regionPaths[index - 1] : paths[selected];
        const start = index ? regions[index - 1].phase : 0.4;
        const t = ((elapsed - (index ? 0 : selectedSince)) / FLIGHT_SECONDS + start) % 1;
        path.getPoint(t, plane.position);
        path.getTangent(t, forward);
        radialUp.copy(plane.position).normalize();
        planeRight.crossVectors(radialUp, forward).normalize();
        planeUp.crossVectors(forward, planeRight);
        plane.quaternion.setFromRotationMatrix(orientation.makeBasis(planeRight, planeUp, forward));
        const tailOff = Math.min(1, t * 8, (1 - t) * 8);
        const mobileScale = width < 480 ? 1.25 : 1;
        plane.scale.setScalar((index ? 0.029 : 0.035) * tailOff * mobileScale);
      });

      regionPoints.forEach((point, index) => {
        const label = regionLabels.current[index];
        if (label) positionLabel(label, point);
      });
      positionLabel(origin!, originPoints[selected]);
      positionLabel(destination!, kochi);
      renderer.render(scene, camera);
    }

    function render(time: number) {
      frame = 0;
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      draw(delta);
      updateLoop();
    }

    function updateLoop() {
      if (loaded && visible && !document.hidden && !lostContext) {
        if (!frame) frame = window.requestAnimationFrame(render);
      } else {
        window.cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
      }
    }

    function resize() {
      width = Math.max(1, host!.clientWidth);
      height = Math.max(1, host!.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (loaded && !lostContext) draw(0);
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateLoop();
    });
    visibilityObserver.observe(host);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    document.addEventListener("visibilitychange", updateLoop);

    function handleContextLost(event: Event) {
      event.preventDefault();
      lostContext = true;
      updateLoop();
      onReadyChange(false);
    }

    function handleContextRestored() {
      lostContext = false;
      if (!loaded) return;
      resize();
      onReadyChange(true);
      updateLoop();
    }

    function beginDrag(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      host!.setPointerCapture(event.pointerId);
    }

    function moveDrag(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      const degreesPerPixel = 180 / width;
      targetLongitude -= (event.clientX - drag.x) * degreesPerPixel;
      if (event.pointerType !== "touch") {
        targetLatitude = THREE.MathUtils.clamp(targetLatitude + (event.clientY - drag.y) * degreesPerPixel, -70, 70);
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
    }

    function endDrag(event: PointerEvent) {
      if (drag?.id === event.pointerId) drag = undefined;
    }

    function onKeyDown(event: KeyboardEvent) {
      switch (event.key) {
        case "ArrowLeft": targetLongitude -= 12; break;
        case "ArrowRight": targetLongitude += 12; break;
        case "ArrowUp": targetLatitude = Math.min(70, targetLatitude + 12); break;
        case "ArrowDown": targetLatitude = Math.max(-70, targetLatitude - 12); break;
        case "Home":
          targetLongitude += THREE.MathUtils.euclideanModulo(VIEW_LONGITUDE - targetLongitude + 180, 360) - 180;
          targetLatitude = VIEW_LATITUDE;
          break;
        default: return;
      }
      event.preventDefault();
    }

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);
    host.addEventListener("pointerdown", beginDrag);
    host.addEventListener("pointermove", moveDrag);
    host.addEventListener("lostpointercapture", endDrag);
    host.addEventListener("keydown", onKeyDown);

    const texture = new THREE.TextureLoader().load(host.closest(".tr") ? MAP_COLOR : MAP, () => {
      if (disposed) return;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      globeMaterial.map = texture;
      if (host.closest(".tr")) globeMaterial.color.setScalar(1.3); // lift the photo to daylight
      globeMaterial.needsUpdate = true;
      loaded = true;
      if (lostContext) return;
      resize();
      onReadyChange(true);
      updateLoop();
    }, undefined, () => {
      if (!disposed) onReadyChange(false);
    });

    return () => {
      disposed = true;
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", updateLoop);
      host.removeEventListener("pointerdown", beginDrag);
      host.removeEventListener("pointermove", moveDrag);
      host.removeEventListener("lostpointercapture", endDrag);
      host.removeEventListener("keydown", onKeyDown);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          materials.add(object.material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onReadyChange]);

  return (
    <div
      className="globe__scene"
      dir="ltr"
      ref={hostRef}
      style={{ visibility: ready ? "visible" : "hidden" }}
      role="group"
      tabIndex={ready ? 0 : -1}
      aria-label={ariaLabel}
    >
      <span className="globe__label globe__label--origin" ref={originLabel} aria-hidden="true" hidden>{originName ?? CITIES[active].name}</span>
      <span className="globe__label globe__label--destination" ref={destinationLabel} aria-hidden="true" hidden>{destinationName}</span>
      {regionNames && INBOUND_REGIONS.map((region, index) => (
        <span
          key={region.id}
          className={`globe__label globe__label--region globe__label--${region.side}`}
          ref={(element) => { regionLabels.current[index] = element; }}
          aria-hidden="true"
          hidden
        >
          {regionNames[region.id]}
        </span>
      ))}
    </div>
  );
}
