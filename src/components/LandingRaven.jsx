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

export default function LandingRaven({ language }) {
  const hostRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    let renderer;
    let resizeObserver;
    let scene;
    let camera;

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

        const centeredModel = new THREE.Group();
        centeredModel.position.copy(center).multiplyScalar(-1);
        centeredModel.add(model);
        centeredModel.scale.setScalar(scale);
        centeredModel.rotation.y = -Math.PI * 0.75;
        scene.add(centeredModel);
        const framedSize = new THREE.Box3()
          .setFromObject(centeredModel)
          .getSize(new THREE.Vector3());

        const fitCamera = () => {
          const { width, height } = hostRef.current.getBoundingClientRect();
          if (!width || !height) return;
          camera.aspect = width / height;
          const verticalFov = THREE.MathUtils.degToRad(camera.fov);
          const verticalDistance = framedSize.y / (2 * Math.tan(verticalFov / 2));
          const horizontalDistance = framedSize.x
            / (2 * Math.tan(verticalFov / 2) * camera.aspect);
          camera.position.set(0, 0, Math.max(verticalDistance, horizontalDistance) * 1.78);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
          renderer.render(scene, camera);
        };

        resizeObserver = new ResizeObserver(fitCamera);
        resizeObserver.observe(hostRef.current);
        fitCamera();

        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        console.error('Unable to load the Argus raven model.', error);
        setStatus('error');
      }
    };

    initialize();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      renderer?.dispose();
      canvasHostRef.current?.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="landing-raven-scene"
      data-raven-status={status}
      role="img"
      aria-label={language === 'ar'
        ? 'نموذج غراب ثلاثي الأبعاد.'
        : 'A three-dimensional raven model.'}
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
