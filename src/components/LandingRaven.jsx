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

function getPreenAngle(time) {
  const cycle = time % 9;
  const poses = [
    [0, 0],
    [6.8, 0],
    [7.05, 0.15],
    [7.28, 0.48],
    [7.42, 0.18],
    [7.58, 0.58],
    [7.85, 0],
    [9, 0]
  ];

  for (let index = 1; index < poses.length; index += 1) {
    const [endTime, endAngle] = poses[index];
    if (cycle > endTime) continue;
    const [startTime, startAngle] = poses[index - 1];
    const amount = (cycle - startTime) / (endTime - startTime);
    const eased = amount * amount * (3 - 2 * amount);
    return startAngle + (endAngle - startAngle) * eased;
  }

  return 0;
}

function addHeadMotion(THREE, material, headMotion) {
  const originalCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    originalCompile.call(material, shader, renderer);
    shader.uniforms.uArgusHeadNod = headMotion.angle;
    shader.uniforms.uArgusModelBounds = { value: headMotion.bounds };
    shader.uniforms.uArgusHeadPivot = { value: headMotion.pivot };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uArgusHeadNod;
        uniform vec4 uArgusModelBounds;
        uniform vec2 uArgusHeadPivot;
        vec2 argusRotate2d(vec2 value, float angle) {
          float sine = sin(angle);
          float cosine = cos(angle);
          return vec2(cosine * value.x - sine * value.y, sine * value.x + cosine * value.y);
        }`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        vec2 argusNormalizedPosition = (position.xy - uArgusModelBounds.xy) / uArgusModelBounds.zw;
        float argusHeadWeight = smoothstep(0.58, 0.84, 1.0 - argusNormalizedPosition.x)
          * smoothstep(0.48, 0.73, argusNormalizedPosition.y);
        objectNormal.xy = mix(
          objectNormal.xy,
          argusRotate2d(objectNormal.xy, uArgusHeadNod),
          argusHeadWeight
        );`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec2 argusHeadOffset = transformed.xy - uArgusHeadPivot;
        transformed.xy += (
          argusRotate2d(argusHeadOffset, uArgusHeadNod) - argusHeadOffset
        ) * argusHeadWeight;`
      );
  };
  material.customProgramCacheKey = () => 'argus-raven-head-motion-v1';
}

export default function LandingRaven({ language, prefersReducedMotion }) {
  const hostRef = useRef(null);
  const canvasHostRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const prefersReducedMotionRef = useRef(prefersReducedMotion);
  const requestFrameRef = useRef(null);
  const [status, setStatus] = useState('loading');
  prefersReducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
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
    let modelMotion;
    let headMotion;
    const materials = new Set();
    const draw = () => {
      if (!cancelled && renderer && scene && camera) renderer.render(scene, camera);
    };

    const renderFrame = (timestamp) => {
      frame = 0;
      if (cancelled || !renderer || !modelMotion || !headMotion) return;
      if (prefersReducedMotionRef.current) {
        draw();
        return;
      }

      if (timestamp - lastFrame >= 1000 / 30) {
        lastFrame = timestamp;
        const elapsed = (timestamp - animationStart) / 1000;
        const pointer = pointerRef.current;
        modelMotion.position.y = Math.sin(elapsed * 0.8) * 0.022;
        modelMotion.rotation.y += (pointer.x * 0.2 - modelMotion.rotation.y) * 0.075;
        modelMotion.rotation.x += (pointer.y * -0.09 - modelMotion.rotation.x) * 0.075;
        modelMotion.rotation.z = Math.sin(elapsed * 0.42) * 0.008;
        headMotion.angle.value = getPreenAngle(elapsed) + pointer.y * 0.08;
        draw();
      }

      if (visible) frame = window.requestAnimationFrame(renderFrame);
    };

    const requestFrame = () => {
      if (cancelled || !visible) return;
      if (prefersReducedMotionRef.current) {
        draw();
      } else if (!frame) {
        frame = window.requestAnimationFrame(renderFrame);
      }
    };

    requestFrameRef.current = requestFrame;
    let animationStart = 0;

    const initialize = async () => {
      try {
        const [THREE, { GLTFLoader }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js')
        ]);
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

        modelMotion = new THREE.Group();
        const centeredModel = new THREE.Group();
        centeredModel.position.copy(center).multiplyScalar(-1);
        centeredModel.add(model);
        centeredModel.scale.setScalar(scale);
        modelMotion.add(centeredModel);
        scene.add(modelMotion);

        headMotion = {
          angle: { value: 0 },
          bounds: new THREE.Vector4(bounds.min.x, bounds.min.y, size.x, size.y),
          pivot: new THREE.Vector2(
            bounds.min.x + size.x * 0.3,
            bounds.min.y + size.y * 0.63
          )
        };

        model.traverse((object) => {
          if (!object.isMesh) return;
          object.frustumCulled = false;
          object.castShadow = true;
          object.receiveShadow = true;
          const sourceMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          const clonedMaterials = sourceMaterials.map((sourceMaterial) => {
            const material = sourceMaterial.clone();
            if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
              addHeadMotion(THREE, material, headMotion);
            }
            materials.add(material);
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

        animationStart = performance.now();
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
      materials.forEach((material) => material.dispose());
      renderer?.dispose();
      canvasHostRef.current?.replaceChildren();
    };
  }, []);

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2)),
      y: Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2))
    };
  };

  const resetPointer = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={hostRef}
      className="landing-raven-scene"
      data-raven-status={status}
      role="img"
      aria-label={language === 'ar'
        ? 'غراب ثلاثي الأبعاد يتفاعل مع حركة المؤشر.'
        : 'An interactive three-dimensional raven that responds to pointer movement.'}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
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
