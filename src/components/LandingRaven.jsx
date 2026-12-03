export default function LandingRaven({ language, prefersReducedMotion }) {
  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    const scene = event.currentTarget.style;
    scene.setProperty('--raven-shift-x', `${(x * 11).toFixed(2)}px`);
    scene.setProperty('--raven-shift-y', `${(y * 8).toFixed(2)}px`);
    scene.setProperty('--raven-tilt-x', `${(y * -3).toFixed(2)}deg`);
    scene.setProperty('--raven-tilt-y', `${(x * 4).toFixed(2)}deg`);
    scene.setProperty('--raven-counter-shift-x', `${(x * -14).toFixed(2)}px`);
    scene.setProperty('--raven-counter-shift-y', `${(y * -10).toFixed(2)}px`);
  };

  const resetPointer = (event) => {
    const scene = event.currentTarget.style;
    scene.setProperty('--raven-shift-x', '0px');
    scene.setProperty('--raven-shift-y', '0px');
    scene.setProperty('--raven-tilt-x', '0deg');
    scene.setProperty('--raven-tilt-y', '0deg');
    scene.setProperty('--raven-counter-shift-x', '0px');
    scene.setProperty('--raven-counter-shift-y', '0px');
  };

  return (
    <div
      className="landing-raven-scene"
      role="img"
      aria-label={language === 'ar'
        ? 'غراب هندسي بألوان أرغوس، يتحرك مع المؤشر وينظف ريشه بمنقاره.'
        : 'An Argus-colored geometric raven that follows the pointer and preens its feathers.'}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <svg className="landing-raven-art" viewBox="0 0 620 480" aria-hidden="true">
        <defs>
          <radialGradient id="raven-aura">
            <stop offset="0" stopColor="var(--raven-glow)" stopOpacity=".34" />
            <stop offset=".58" stopColor="var(--raven-glow)" stopOpacity=".12" />
            <stop offset="1" stopColor="var(--raven-glow)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="raven-body-gradient" x1=".15" y1=".1" x2=".86" y2=".95">
            <stop stopColor="var(--raven-highlight)" />
            <stop offset=".42" stopColor="var(--raven-mid)" />
            <stop offset="1" stopColor="var(--raven-deep)" />
          </linearGradient>
          <linearGradient id="raven-wing-gradient" x1=".08" y1=".05" x2=".9" y2=".9">
            <stop stopColor="var(--raven-wing-light)" />
            <stop offset=".54" stopColor="var(--raven-mid)" />
            <stop offset="1" stopColor="var(--raven-deep)" />
          </linearGradient>
          <linearGradient id="raven-feather-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--raven-feather-light)" />
            <stop offset="1" stopColor="var(--raven-deep)" />
          </linearGradient>
          <linearGradient id="raven-beak-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--raven-beak-light)" />
            <stop offset="1" stopColor="var(--raven-deep)" />
          </linearGradient>
          <filter id="raven-shadow" x="-.3" y="-.3" width="1.6" height="1.8">
            <feDropShadow dx="0" dy="18" stdDeviation="13" floodColor="var(--raven-shadow)" floodOpacity=".42" />
          </filter>
          <filter id="raven-eye-glow" x="-300%" y="-300%" width="700%" height="700%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="314" cy="228" rx="217" ry="197" fill="url(#raven-aura)" />
        <g className="landing-raven-orbits">
          <ellipse cx="314" cy="228" rx="196" ry="151" transform="rotate(-24 314 228)" />
          <ellipse cx="314" cy="228" rx="164" ry="180" transform="rotate(32 314 228)" />
          <path d="M108 246a206 206 0 0 1 36-92M487 158a206 206 0 0 1 31 76" />
        </g>
        <g className="landing-raven-stars">
          <circle cx="139" cy="204" r="2.5" />
          <circle cx="489" cy="260" r="2" />
          <circle cx="418" cy="88" r="2.5" />
          <circle cx="197" cy="115" r="1.8" />
          <path d="M475 119v12m-6-6h12M132 295v10m-5-5h10" />
        </g>

        <ellipse className="landing-raven-ground-shadow" cx="320" cy="397" rx="142" ry="17" />
        <path className="landing-raven-perch" d="M201 385h233l-19 13H219z" />
        <path className="landing-raven-perch-edge" d="M219 398h215" />

        <g className="landing-raven-parallax">
          <g className="landing-raven-bird" filter="url(#raven-shadow)">
            <g className="landing-raven-legs">
              <path d="M303 280l9 80-19 23h21l19-20-4-86z" />
              <path d="M344 277l5 81-13 22h19l16-20-3-88z" />
              <path d="M289 381l-17 8h55l8-5-10-5h-36zm58 0-17 8h67l-7-8-12-3-9 4z" />
            </g>

            <path className="landing-raven-tail" d="M282 230l-68 91-50 26 52-84 39-48z" />
            <path className="landing-raven-tail-feather" d="M275 242l-50 80-35 22 47-82z" />
            <path className="landing-raven-tail-feather landing-raven-tail-feather-two" d="M292 246l-43 74-31 22 42-79z" />

            <path className="landing-raven-torso" d="M269 199c12-29 39-47 72-48 38-1 67 22 75 54l-17 65-48 40-65-17-48 28 24-62z" />
            <path className="landing-raven-wing" d="M278 180c25-25 62-34 95-20l44 38-32 44-48 39-72-19-40 20 24-51z" />
            <path className="landing-raven-feather feather-one" d="M275 184l37-21-26 57-46 43-26 3z" />
            <path className="landing-raven-feather feather-two" d="M309 165l34-12-28 62-43 46-31 4z" />
            <path className="landing-raven-feather feather-three" d="M340 157l32 5-28 56-39 40-31 7z" />
            <path className="landing-raven-feather feather-four" d="M369 166l29 29-34 42-42 30-22 4z" />
            <path className="landing-raven-wing-shine" d="M286 194c21-21 45-31 70-32" />
            <path className="landing-raven-preen-mark" d="M374 211l11-8 9 10-10 9z" />

            <g className="landing-raven-head">
              <path className="landing-raven-neck" d="M306 185c-8-23-8-58 10-82 14-19 38-27 61-19 17 6 27 19 34 31l34 11-35 13c-10 8-14 23-10 43l-23 27-44-5z" />
              <path className="landing-raven-crown" d="M316 108c16-28 48-38 73-21l18 16-43 7z" />
              <path className="landing-raven-beak" d="M397 112l65 12-61 13-16-9z" />
              <path className="landing-raven-beak-shine" d="M403 114l43 9-40 2z" />
              <circle className="landing-raven-eye-halo" cx="380" cy="105" r="10" filter="url(#raven-eye-glow)" />
              <circle className="landing-raven-eye" cx="380" cy="105" r="4.3" />
              <circle className="landing-raven-eye-glint" cx="381.5" cy="103.5" r="1.2" />
            </g>
          </g>
          <g className="landing-raven-foreground">
            <path className="landing-raven-feather-float" d="M448 324c17-17 23-33 20-47 12 20 5 38-20 47z" />
            <path className="landing-raven-feather-trail" d="M449 326c8-8 13-16 17-26" />
          </g>
        </g>
      </svg>
    </div>
  );
}
