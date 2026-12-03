import { useEffect, useRef, useState } from 'react';
import { Bird } from 'lucide-react';
import ravenAssetUrl from '../../crow.glb?url';

let ravenModelPromise;

function loadRavenModel(GLTFLoader) {
  if (!ravenModelPromise) {
    ravenModelPromise = new GLTFLoader().loadAsync(ravenAssetUrl).catch((error) => {
      ravenModelPromise = undefined;
      throw error;
    });
  }
  return ravenModelPromise;
}

function addHeadMotion(material, motion) {
  const originalCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    originalCompile.call(material, shader, renderer);
    shader.uniforms.uArgusHeadRotation = { value: motion.rotation };
    shader.uniforms.uArgusHeadPivot = { value: motion.pivot };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec2 uArgusHeadRotation;
        uniform vec3 uArgusHeadPivot;
        float argusHeadWeight(vec3 point) {
          float horizontalWeight = 1.0 - smoothstep(-0.08, 0.08, point.x);
          float verticalWeight = smoothstep(-0.14, 0.12, point.y);
          return horizontalWeight * verticalWeight;
        }
        vec3 argusRotateHeadVector(vec3 value) {
          float yawSine = sin(uArgusHeadRotation.x);
          float yawCosine = cos(uArgusHeadRotation.x);
          value.xz = mat2(yawCosine, -yawSine, yawSine, yawCosine) * value.xz;
          float pitchSine = sin(uArgusHeadRotation.y);
          float pitchCosine = cos(uArgusHeadRotation.y);
          value.xy = mat2(pitchCosine, -pitchSine, pitchSine, pitchCosine) * value.xy;
          return value;
        }
        vec3 argusRotateHeadPoint(vec3 point) {
          return uArgusHeadPivot + argusRotateHeadVector(point - uArgusHeadPivot);
        }`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        float argusNormalWeight = argusHeadWeight(position);
        vec3 argusHeadNormal = argusRotateHeadVector(objectNormal);
        objectNormal = normalize(mix(objectNormal, argusHeadNormal, argusNormalWeight));`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float argusPositionWeight = argusHeadWeight(position);
        vec3 argusHeadPosition = argusRotateHeadPoint(position);
        transformed = mix(transformed, argusHeadPosition, argusPositionWeight);`
      );
  };
  material.customProgramCacheKey = () => 'argus-raven-local-head-motion-v1';
}

export default function LandingRaven({ language, prefersReducedMotion }) {
  const hostRef = useRef(null);
  const canvasHostRef = useRef(null);
  const pointerRef = useRef({ active: false, x: 0, y: 0 });
  const reducedMotionRef = useRef(prefersReducedMotion);
  const requestFrameRef = useRef(null);
  const [status, setStatus] = useState('loading');
  reducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
    if (prefersReducedMotion) pointerRef.current.active = false;
    requestFrameRef.current?.();
  }, [prefersReducedMotion]);

  useEffect(() => {
    let cancelled = false;
    let renderer;
    let frame = 0;
    let lastFrame = 0;
    let visible = true;
    let resizeObserver;
    let intersectionObserver;
    let scene;
    let camera;
    let THREE;
    let headMotion;
    let animationStart = 0;
    let nextGlanceAt = 3;
    let glanceStart = 0;
    let glanceSide = 1;
    let glanceActive = false;
    let wasTracking = false;
    const modelMaterials = new Set();
    const draw = () => {
      if (!cancelled && renderer && scene && camera) renderer.render(scene, camera);
    };

    const renderFrame = (timestamp) => {
      frame = 0;
      if (cancelled || !renderer || !headMotion) return;
      if (reducedMotionRef.current) {
        draw();
        return;
      }

      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 1 / 30;
      if (timestamp - lastFrame >= 1000 / 30) {
        lastFrame = timestamp;
        const elapsed = (timestamp - animationStart) / 1000;
        const pointer = pointerRef.current;
        let targetYaw = 0;
        let targetPitch = 0;

        if (pointer.active) {
          if (!wasTracking) {
            glanceActive = false;
            nextGlanceAt = elapsed + 3;
          }
          wasTracking = true;
          targetYaw = pointer.x * 0.25;
          targetPitch = pointer.y * 0.17;
        } else {
          if (wasTracking) {
            wasTracking = false;
            glanceActive = false;
            nextGlanceAt = elapsed + 3;
          }
          if (!glanceActive && elapsed >= nextGlanceAt) {
            glanceActive = true;
            glanceStart = elapsed;
            glanceSide *= -1;
            nextGlanceAt = elapsed + 3;
          }
          if (glanceActive) {
            const phase = elapsed - glanceStart;
            if (phase < 0.22) {
              const progress = phase / 0.22;
              targetYaw = glanceSide * 0.13 * progress * progress * (3 - 2 * progress);
            } else if (phase < 0.48) {
              const progress = (phase - 0.22) / 0.26;
              const eased = progress * progress * (3 - 2 * progress);
              targetYaw = glanceSide * 0.13 * (1 - eased);
            } else {
              glanceActive = false;
            }
          }
        }

        headMotion.rotation.x = THREE.MathUtils.damp(
          headMotion.rotation.x,
          targetYaw,
          9,
          delta
        );
        headMotion.rotation.y = THREE.MathUtils.damp(
          headMotion.rotation.y,
          targetPitch,
          9,
          delta
        );
        draw();
      }

      if (visible) frame = window.requestAnimationFrame(renderFrame);
    };

    const requestFrame = () => {
      if (cancelled || !visible) return;
      if (reducedMotionRef.current) {
        draw();
      } else if (!frame) {
        frame = window.requestAnimationFrame(renderFrame);
      }
    };

    requestFrameRef.current = requestFrame;

    const initialize = async () => {
      try {
        const [threeModule, { GLTFLoader }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js')
        ]);
        THREE = threeModule;
        if (cancelled || !hostRef.current || !canvasHostRef.current) return;

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: 'low-power'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.domElement.className = 'landing-raven-canvas';
        renderer.domElement.setAttribute('aria-hidden', 'true');
        canvasHostRef.current.replaceChildren(renderer.domElement);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
        scene.add(new THREE.HemisphereLight(0xdff4e7, 0x141b17, 1.45));

        const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.1);
        keyLight.position.set(-2.2, 3.2, 4);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xd4f2e0, 0.85);
        fillLight.position.set(2.5, 0.8, 2.7);
        scene.add(fillLight);

        const rimLight = new THREE.PointLight(0x65c995, 4.5, 7, 2);
        rimLight.position.set(-1.6, 1.2, -1.2);
        scene.add(rimLight);

        const gltf = await loadRavenModel(GLTFLoader);
        if (cancelled) {
          renderer.dispose();
          return;
        }

        const model = gltf.scene.clone(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const largestDimension = Math.max(size.x, size.y, size.z);
        const scale = 1.9 / largestDimension;

        const centeredModel = new THREE.Group();
        centeredModel.position.copy(center).multiplyScalar(-1);
        centeredModel.add(model);
        centeredModel.scale.setScalar(scale);
        scene.add(centeredModel);

        headMotion = {
          rotation: new THREE.Vector2(),
          pivot: new THREE.Vector3(
            bounds.min.x + size.x * 0.30,
            bounds.min.y + size.y * 0.64,
            center.z
          )
        };
        model.traverse((object) => {
          if (!object.isMesh) return;
          const sourceMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          const clonedMaterials = sourceMaterials.map((sourceMaterial) => {
            const material = sourceMaterial.clone();
            if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
              addHeadMotion(material, headMotion);
            }
            modelMaterials.add(material);
            return material;
          });
          object.material = Array.isArray(object.material)
            ? clonedMaterials
            : clonedMaterials[0];
        });

        const fitCamera = () => {
          const { width, height } = hostRef.current.getBoundingClientRect();
          if (!width || !height) return;
          camera.aspect = width / height;
          const verticalFov = THREE.MathUtils.degToRad(camera.fov);
          const verticalDistance = size.y * scale / (2 * Math.tan(verticalFov / 2));
          const horizontalDistance = size.x * scale
            / (2 * Math.tan(verticalFov / 2) * camera.aspect);
          camera.position.set(0, 0, Math.max(verticalDistance, horizontalDistance) * 1.78);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
          requestFrame();
        };

        resizeObserver = new ResizeObserver(fitCamera);
        resizeObserver.observe(hostRef.current);
        fitCamera();

        animationStart = performance.now();
        if ('IntersectionObserver' in window) {
          intersectionObserver = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) requestFrame();
            else if (frame) {
              window.cancelAnimationFrame(frame);
              frame = 0;
            }
          }, { threshold: 0.01 });
          intersectionObserver.observe(hostRef.current);
        }

        setStatus('ready');
        requestFrame();
      } catch (error) {
        if (cancelled) return;
        console.error('Unable to load the Argus raven model.', error);
        setStatus('error');
      }
    };

    initialize();

    return () => {
      cancelled = true;
      if (requestFrameRef.current === requestFrame) requestFrameRef.current = null;
      if (frame) window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      modelMaterials.forEach((material) => material.dispose());
      renderer?.dispose();
      canvasHostRef.current?.replaceChildren();
    };
  }, []);

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const headArea = { left: 0.16, right: 0.46, top: 0.07, bottom: 0.36 };
    if (x < headArea.left || x > headArea.right || y < headArea.top || y > headArea.bottom) {
      pointerRef.current.active = false;
      return;
    }

    pointerRef.current = {
      active: true,
      x: Math.max(-1, Math.min(1, ((x - headArea.left) / (headArea.right - headArea.left) - 0.5) * 2)),
      y: Math.max(-1, Math.min(1, ((y - headArea.top) / (headArea.bottom - headArea.top) - 0.5) * 2))
    };
  };

  const resetPointer = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={hostRef}
      className="landing-raven-scene"
      data-raven-status={status}
      role="img"
      aria-label={language === 'ar'
        ? 'نموذج غراب ثلاثي الأبعاد.'
        : 'A three-dimensional raven model.'}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
    >
      <div ref={canvasHostRef} className="landing-raven-canvas-host" />
      {status !== 'ready' && (
        <div className="landing-raven-fallback" aria-hidden="true">
          <Bird size={76} strokeWidth={1.1} />
        </div>
      )}
    </div>
  );
}
