import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Activity, AlertTriangle, Archive, BadgeCheck, BarChart3, Bot, Check, Clipboard, ClipboardCheck, Database, Eye, ExternalLink, Fingerprint, KeyRound, Link2, LockKeyhole, MessageSquareWarning, Radio, Settings2, Shield, ShieldAlert, ShieldCheck, Siren, Terminal, UserPlus, UserRound } from 'lucide-react';
import { publicPagesCopy } from '../publicPagesCopy.js';
import ArgusMark from './ArgusMark.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const featureIcons = {
  shield: ShieldAlert,
  pulse: Activity,
  user: UserRound,
  link: Link2,
  word: MessageSquareWarning,
  bot: Bot,
  verify: ShieldCheck,
  backup: Archive,
  analytics: BarChart3,
  permissions: LockKeyhole
};

const privacyIcons = {
  scan: Eye,
  external: ExternalLink,
  member: Fingerprint,
  database: Database
};

const setupIcons = {
  invite: UserPlus,
  permissions: KeyRound,
  configure: Settings2,
  verify: BadgeCheck,
  health: Activity
};

function OrbitingShield({ className = '', variant = 'features' }) {
  const CoreIcon = variant === 'privacy'
    ? <Fingerprint size={44} strokeWidth={1.5} />
    : variant === 'setup'
      ? <Terminal size={42} strokeWidth={1.6} />
      : <ArgusMark size={44} />;

  return (
    <div className={`public-orbit-shield ${className}`} aria-hidden="true">
      <div className="public-orbit-shield-ring public-orbit-shield-ring-one" />
      <div className="public-orbit-shield-ring public-orbit-shield-ring-two" />
      <span className={`public-orbit-shield-core is-${variant}`}>
        <span className="public-orbit-hex-shell">
          <span className="public-orbit-hex-inner">{CoreIcon}</span>
        </span>
      </span>
      <span className="public-orbit public-orbit-one"><span><Eye size={17} /></span></span>
      <span className="public-orbit public-orbit-two"><span><Database size={17} /></span></span>
      <span className="public-orbit public-orbit-three"><span><LockKeyhole size={16} /></span></span>
      <span className="public-orbit public-orbit-four"><span><Siren size={16} /></span></span>
      <span className="public-orbit public-orbit-five"><span><Radio size={16} /></span></span>
    </div>
  );
}

function PublicHeader({ language, copy, authenticated, onLanguageToggle, onLogin }) {
  const accountButton = authenticated ? copy.dashboardButton : copy.login;
  return (
    <header className="landing-header">
      <a className="landing-brand" href="/" aria-label="Argus home">
        <span className="landing-brand-mark"><ArgusMark size={22} /></span>
        <span>Argus<span className="landing-brand-period">.</span></span>
      </a>
      <nav className="landing-nav" aria-label={copy.navigation}>
        <a className={copy.currentPage === 'features' ? 'is-current' : ''} href="/features">{copy.featuresLink}</a>
        <a className={copy.currentPage === 'privacy' ? 'is-current' : ''} href="/privacy">{copy.privacyLink}</a>
        <a className={copy.currentPage === 'setup' ? 'is-current' : ''} href="/setup">{copy.setupLink}</a>
      </nav>
      <div className="landing-header-actions">
        <LanguageToggle language={language} onChange={onLanguageToggle} ariaLabel={copy.language} variant="landing" />
        <ThemeToggle language={language} />
        <button className="landing-login-link" type="button" onClick={onLogin}>{accountButton}</button>
      </div>
    </header>
  );
}

function PageFooter({ copy, language, authenticated, onLogin }) {
  const accountButton = authenticated ? copy.dashboardButton : copy.login;
  const DirectionArrow = language === 'ar' ? ArrowUpLeft : ArrowUpRight;
  return (
    <footer className="landing-footer">
      <div className="landing-footer-main">
        <a className="landing-footer-brand" href="/">
          <span className="landing-footer-mark"><ArgusMark size={17} /></span>
          Argus<span className="landing-brand-period">.</span>
        </a>
        <p>{copy.footer}</p>
        <nav className="landing-footer-nav" aria-label={copy.navigation}>
          <a href="/features">{copy.featuresLink}</a>
          <a href="/privacy">{copy.privacyLink}</a>
          <a href="/setup">{copy.setupLink}</a>
        </nav>
        <button className="landing-footer-link" type="button" onClick={onLogin}>{accountButton}<DirectionArrow size={14} aria-hidden="true" /></button>
      </div>
    </footer>
  );
}

function FeaturesPage({ copy, onNavigate }) {
  const page = copy.features;
  const DirectionArrow = copy.isArabic ? ArrowLeft : ArrowRight;
  const BackArrow = copy.isArabic ? ArrowRight : ArrowLeft;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSection = page.sections[activeIndex] || page.sections[0];
  const ActiveIcon = featureIcons[activeSection.icon] || Shield;
  const padNum = (n) => String(n).padStart(2, '0');
  const goFeature = (event, slug) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(`/features/${slug}`);
  };

  return (
    <main className="public-info-main public-features-main">
      <section className="public-info-hero">
        <div className="public-info-hero-copy">
          <a className="public-info-breadcrumb" href="/"><BackArrow size={14} aria-hidden="true" />{copy.home}<span>/</span>{copy.featuresLink}</a>
          <p className="landing-eyebrow"><span />{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="public-info-intro">{page.intro}</p>
          <a className="public-info-hero-link" href="/privacy">{copy.privacyLink}<DirectionArrow size={15} aria-hidden="true" /></a>
        </div>
        <div className="public-info-hero-art" aria-hidden="true">
          <OrbitingShield variant="features" />
        </div>
      </section>

      <section className="public-info-section public-features-showcase-section" aria-labelledby="public-feature-list-title">
        <div className="public-info-section-heading">
          <p className="landing-eyebrow"><span />{page.label}</p>
          <span className="public-info-section-count">{padNum(page.sections.length)}</span>
        </div>
        <h2 className="public-info-visually-hidden" id="public-feature-list-title">{page.label}</h2>

        <div className="public-features-showcase">
          <div className="public-features-rail" role="tablist" aria-label={page.label}>
            {page.sections.map((section, index) => {
              const Icon = featureIcons[section.icon] || Shield;
              const isActive = activeIndex === index;
              return (
                <button
                  key={section.slug || section.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="public-feature-stage-panel"
                  id={`public-feature-tab-${index}`}
                  className={`public-features-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveIndex(index)}
                >
                  <span className="public-features-tab-num">{padNum(index + 1)}</span>
                  <span className="public-features-tab-icon"><Icon size={17} strokeWidth={1.7} aria-hidden="true" /></span>
                  <span className="public-features-tab-text">
                    <strong>{section.title}</strong>
                    <small>{section.tag}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <article
            key={activeSection.slug || activeSection.title}
            id="public-feature-stage-panel"
            role="tabpanel"
            aria-labelledby={`public-feature-tab-${activeIndex}`}
            className="public-features-stage"
          >
            <div className="public-features-stage-top">
              <div className="public-features-stage-badge">
                <span className="public-features-stage-icon"><ActiveIcon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="public-features-stage-num">{`${padNum(activeIndex + 1)} / ${padNum(page.sections.length)}`}</span>
              </div>
              <span className="public-features-stage-tag">{activeSection.tag}</span>
            </div>

            <h3 className="public-features-stage-title">{activeSection.title}</h3>
            <p className="public-features-stage-desc">{activeSection.description}</p>

            <ul className="public-features-stage-points">
              {activeSection.points.map((point) => (
                <li key={point}>
                  <Check size={16} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="public-features-stage-actions">
              <a
                className="public-feature-guide-cta"
                href={`/features/${activeSection.slug}`}
                onClick={(event) => goFeature(event, activeSection.slug)}
              >
                <span>{page.readFullGuide || (copy.isArabic ? 'الشرح الكامل وكيفية التفعيل' : 'Full guide & how to enable')}</span>
                <DirectionArrow size={15} aria-hidden="true" />
              </a>
            </div>

            <div className="public-features-stage-nav">
              <button
                type="button"
                className="public-features-nav-btn"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              >
                <BackArrow size={14} aria-hidden="true" />
                {copy.isArabic ? 'السابق' : 'Previous'}
              </button>
              <button
                type="button"
                className="public-features-nav-btn"
                disabled={activeIndex === page.sections.length - 1}
                onClick={() => setActiveIndex((prev) => Math.min(page.sections.length - 1, prev + 1))}
              >
                {copy.isArabic ? 'التالي' : 'Next'}
                <DirectionArrow size={14} aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        <aside className="public-info-notice">
          <span className="public-info-notice-icon"><AlertTriangle size={19} aria-hidden="true" /></span>
          <div><h3>{page.noteTitle}</h3><p>{page.note}</p></div>
        </aside>
      </section>
    </main>
  );
}

function FeatureDetailPage({ copy, featureSlug, onNavigate, onLogin }) {
  const page = copy.features;
  const DirectionArrow = copy.isArabic ? ArrowLeft : ArrowRight;
  const BackArrow = copy.isArabic ? ArrowRight : ArrowLeft;
  const index = Math.max(0, page.sections.findIndex((item) => item.slug === featureSlug));
  const feature = page.sections[index] || page.sections[0];
  const Icon = featureIcons[feature.icon] || Shield;
  const prevFeature = index > 0 ? page.sections[index - 1] : null;
  const nextFeature = index < page.sections.length - 1 ? page.sections[index + 1] : null;
  const detail = feature.detail || {};

  const goTo = (event, path) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="public-info-main public-feature-detail-main">
      <section className="public-feature-detail-hero">
        <a className="public-info-breadcrumb" href="/features" onClick={(event) => goTo(event, '/features')}>
          <BackArrow size={14} aria-hidden="true" />
          {page.backToFeatures || copy.featuresLink}
          <span>/</span>
          <strong>{feature.title}</strong>
        </a>

        <div className="public-feature-detail-head">
          <span className="public-feature-detail-icon"><Icon size={26} strokeWidth={1.7} aria-hidden="true" /></span>
          <div className="public-feature-detail-meta">
            <span className="public-features-stage-tag">{feature.tag}</span>
            <h1>{feature.title}</h1>
            <p className="public-info-intro">{feature.description}</p>
          </div>
        </div>

        <div className="public-feature-detail-hero-actions">
          <button type="button" className="landing-primary-button" onClick={onLogin}>
            <span>{page.openDashboard || copy.dashboardButton}</span>
            <DirectionArrow size={15} aria-hidden="true" />
          </button>
          <a className="landing-secondary-button" href="/features" onClick={(event) => goTo(event, '/features')}>
            <BackArrow size={15} aria-hidden="true" />
            <span>{page.backToFeatures || copy.featuresLink}</span>
          </a>
        </div>
      </section>

      <section className="public-feature-detail-grid" aria-label={feature.title}>
        <article className="public-feature-detail-card is-wide">
          <div className="public-feature-detail-card-head">
            <span className="public-feature-detail-step">01</span>
            <h2>{page.whatIsItTitle || (copy.isArabic ? 'ما هي هذه الميزة؟' : 'What is this feature?')}</h2>
          </div>
          <p className="public-feature-detail-prose">{detail.whatIsIt || feature.description}</p>
          <ul className="public-features-stage-points">
            {feature.points.map((point) => (
              <li key={point}>
                <Check size={16} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="public-feature-detail-card">
          <div className="public-feature-detail-card-head">
            <span className="public-feature-detail-step">02</span>
            <h2>{page.howInDiscordTitle || (copy.isArabic ? 'كيف تعمل داخل ديسكورد؟' : 'How does it work in Discord?')}</h2>
          </div>
          <ol className="public-feature-detail-steps">
            {(detail.howInDiscord || []).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </article>

        <article className="public-feature-detail-card">
          <div className="public-feature-detail-card-head">
            <span className="public-feature-detail-step">03</span>
            <h2>{page.howToEnableTitle || (copy.isArabic ? 'كيفية التفعيل ومن أين؟' : 'How to enable & where from')}</h2>
          </div>
          <ol className="public-feature-detail-steps">
            {(detail.howToEnable || []).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <div className="public-feature-detail-where">
            {detail.dashboardPath && (
              <div className="public-feature-where-box">
                <small>{page.dashboardLocationLabel || (copy.isArabic ? 'المسار في لوحة التحكم' : 'Dashboard path')}</small>
                <strong>{detail.dashboardPath}</strong>
              </div>
            )}
            {Array.isArray(detail.commands) && detail.commands.length > 0 && (
              <div className="public-feature-where-box">
                <small>{page.discordCommandsLabel || (copy.isArabic ? 'أوامر ديسكورد' : 'Discord commands')}</small>
                <div className="public-feature-commands">
                  {detail.commands.map((cmd) => (
                    <code key={cmd}>{cmd}</code>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </section>

      <nav className="public-feature-detail-pager" aria-label={page.label}>
        {prevFeature ? (
          <a className="public-feature-pager-link" href={`/features/${prevFeature.slug}`} onClick={(event) => goTo(event, `/features/${prevFeature.slug}`)}>
            <BackArrow size={15} aria-hidden="true" />
            <span>
              <small>{copy.isArabic ? 'الميزة السابقة' : 'Previous feature'}</small>
              <strong>{prevFeature.title}</strong>
            </span>
          </a>
        ) : <span />}
        {nextFeature ? (
          <a className="public-feature-pager-link is-next" href={`/features/${nextFeature.slug}`} onClick={(event) => goTo(event, `/features/${nextFeature.slug}`)}>
            <span>
              <small>{copy.isArabic ? 'الميزة التالية' : 'Next feature'}</small>
              <strong>{nextFeature.title}</strong>
            </span>
            <DirectionArrow size={15} aria-hidden="true" />
          </a>
        ) : <span />}
      </nav>
    </main>
  );
}

function PrivacyPage({ copy }) {
  const page = copy.privacy;
  const DirectionArrow = copy.isArabic ? ArrowLeft : ArrowRight;
  const BackArrow = copy.isArabic ? ArrowRight : ArrowLeft;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const sections = page.cards.map((_, idx) => document.getElementById(`privacy-sec-${idx}`)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const idx = Number(visible[0].target.dataset.index);
          if (Number.isInteger(idx)) setActiveIndex(idx);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: 0.05 }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page.cards]);

  const jumpTo = (index) => {
    setActiveIndex(index);
    const el = document.getElementById(`privacy-sec-${index}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="public-info-main public-privacy-main">
      <section className="public-info-hero public-privacy-hero">
        <div className="public-info-hero-copy">
          <a className="public-info-breadcrumb" href="/"><BackArrow size={14} aria-hidden="true" />{copy.home}<span>/</span>{copy.privacyLink}</a>
          <p className="landing-eyebrow"><span />{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="public-info-intro">{page.intro}</p>
          <div className="public-privacy-promise"><ShieldCheck size={18} aria-hidden="true" /><span>{page.promise}</span></div>
        </div>
        <div className="public-privacy-hero-visual" aria-hidden="true">
          <OrbitingShield className="public-orbit-shield-privacy" variant="privacy" />
        </div>
      </section>

      <section className="public-info-section public-privacy-spec" aria-label={page.eyebrow}>
        <aside className="public-privacy-toc">
          <div className="public-privacy-toc-head">
            <p className="landing-eyebrow"><span />{page.eyebrow}</p>
            <span className="public-info-section-count">0{page.cards.length}</span>
          </div>
          <nav className="public-privacy-toc-nav" aria-label={page.eyebrow}>
            {page.cards.map((card, index) => (
              <button
                key={card.title}
                type="button"
                className={activeIndex === index ? 'is-active' : ''}
                onClick={() => jumpTo(index)}
              >
                <span className="public-privacy-toc-num">0{index + 1}</span>
                <span>{card.title}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="public-privacy-editorial">
          <div className="public-privacy-rows">
            {page.cards.map((card, index) => {
              const Icon = privacyIcons[card.icon] || Database;
              return (
                <article
                  id={`privacy-sec-${index}`}
                  data-index={index}
                  className={`public-privacy-row${activeIndex === index ? ' is-active' : ''}`}
                  key={card.title}
                >
                  <div className="public-privacy-row-meta">
                    <div className="public-privacy-row-num-wrap">
                      <span className="public-privacy-row-num">0{index + 1}</span>
                      <span className="public-privacy-row-icon"><Icon size={18} strokeWidth={1.7} aria-hidden="true" /></span>
                    </div>
                    <h2>{card.title}</h2>
                  </div>
                  <div className="public-privacy-row-body">
                    <p className="public-privacy-row-desc">{card.description}</p>
                    <ul className="public-privacy-points">
                      {card.points.map((point) => <li key={point}><Check size={15} aria-hidden="true" /><span>{point}</span></li>)}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="public-info-notice public-privacy-notice">
            <span className="public-info-notice-icon"><LockKeyhole size={19} aria-hidden="true" /></span>
            <div><h3>{page.noteTitle}</h3><p>{page.note}</p></div>
            <a href="/features">{copy.featuresLink}<DirectionArrow size={14} aria-hidden="true" /></a>
          </aside>
        </div>
      </section>
    </main>
  );
}

function SetupPage({ copy }) {
  const page = copy.setup;
  const BackArrow = copy.isArabic ? ArrowRight : ArrowLeft;
  const [doneSteps, setDoneSteps] = useState(new Set());
  const [copyFeedback, setCopyFeedback] = useState(null);

  const toggleDone = (index) =>
    setDoneSteps((prev) => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });

  const copyCommand = async (command) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopyFeedback({ command, status: 'copied' });
      setTimeout(() => setCopyFeedback(null), 2000);
    } catch {
      setCopyFeedback({ command, status: 'error' });
    }
  };

  const donePct = Math.round((doneSteps.size / page.steps.length) * 100);

  return (
    <main className="public-info-main public-setup-main">
      <section className="public-info-hero public-setup-hero">
        <div className="public-info-hero-copy">
          <a className="public-info-breadcrumb" href="/"><BackArrow size={14} aria-hidden="true" />{copy.home}<span>/</span>{copy.setupLink}</a>
          <p className="landing-eyebrow"><span />{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="public-info-intro">{page.intro}</p>
          <a
            className="public-info-hero-link public-setup-invite"
            href="https://discord.com/oauth2/authorize?client_id=1562067365305253950"
            target="_blank"
            rel="noreferrer"
          >
            {copy.isArabic ? 'أضف Argus إلى Discord' : 'Add Argus to Discord'}
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
        <div className="public-info-hero-art" aria-hidden="true"><OrbitingShield variant="setup" /></div>
      </section>

      <section className="public-info-section public-setup-tl-section" aria-label={page.eyebrow}>

        {/* ── Progress bar ── */}
        <div className="public-setup-progress-wrap" role="progressbar" aria-valuenow={doneSteps.size} aria-valuemax={page.steps.length}>
          <span className="public-setup-progress-label">
            {copy.isArabic
              ? `${doneSteps.size} / ${page.steps.length} خطوات مكتملة`
              : `${doneSteps.size} / ${page.steps.length} steps completed`}
          </span>
          <div className="public-setup-progress-track">
            <div className="public-setup-progress-fill" style={{ width: `${donePct}%` }} />
          </div>
        </div>

        {/* ── Vertical Timeline ── */}
        <ol className="public-setup-timeline" aria-label={page.stepsLabel}>
          {page.steps.map((step, index) => {
            const Icon = setupIcons[step.icon] || Shield;
            const done = doneSteps.has(index);
            const isLast = index === page.steps.length - 1;
            const isCopied = copyFeedback?.command === step.command && copyFeedback?.status === 'copied';
            return (
              <li key={step.title} className={`public-setup-tl-item${done ? ' is-done' : ''}`}>
                {/* Node column */}
                <div className="public-setup-tl-node" aria-hidden="true">
                  <span className="public-setup-tl-dot">
                    {done ? <Check size={14} /> : <span>{`0${index + 1}`}</span>}
                  </span>
                  {!isLast && <span className="public-setup-tl-line" />}
                </div>

                {/* Body column */}
                <div className="public-setup-tl-body">
                  <div className="public-setup-tl-header">
                    <span className="public-setup-tl-icon"><Icon size={17} strokeWidth={1.7} aria-hidden="true" /></span>
                    <h2 className="public-setup-tl-title">{step.title}</h2>
                    <button
                      className={`public-setup-tl-done-btn${done ? ' is-done' : ''}`}
                      type="button"
                      onClick={() => toggleDone(index)}
                    >
                      {done
                        ? (copy.isArabic ? '↩ تراجع' : '↩ Undo')
                        : (copy.isArabic ? '✓ تم' : '✓ Mark done')}
                    </button>
                  </div>

                  <p className="public-setup-tl-desc">{step.description}</p>
                  {step.detail && <p className="public-setup-tl-detail">{step.detail}</p>}

                  {step.command && (
                    <div className="public-setup-tl-command">
                      <code>{step.command}</code>
                      <button type="button" className="public-setup-tl-copy-btn" onClick={() => void copyCommand(step.command)}>
                        {isCopied
                          ? <><ClipboardCheck size={15} aria-hidden="true" />{page.copied}</>
                          : <><Clipboard size={15} aria-hidden="true" />{page.copyCommand}</>}
                      </button>
                    </div>
                  )}

                  {step.images?.length > 0 && (
                    <div className="public-setup-tl-images">
                      {step.images.map((image) => (
                        <figure className="public-setup-tl-image" key={image.src}>
                          <a href={image.src} target="_blank" rel="noreferrer" aria-label={`${page.openImage}: ${image.caption}`}>
                            <img src={image.src} alt={image.alt} loading="lazy" />
                            <span><ExternalLink size={13} aria-hidden="true" />{page.openImage}</span>
                          </a>
                          <figcaption>{image.caption}</figcaption>
                        </figure>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {/* ── Asides ── */}
        <div className="public-setup-tl-asides">
          <aside className="public-setup-needs">
            <div className="public-info-notice-icon"><Check size={19} aria-hidden="true" /></div>
            <div>
              <h2>{page.needsTitle}</h2>
              <ul>
                {page.needs.map((item) => <li key={item}><Check size={15} aria-hidden="true" /><span>{item}</span></li>)}
              </ul>
            </div>
          </aside>
          <aside className="public-info-notice public-setup-warning">
            <span className="public-info-notice-icon"><AlertTriangle size={19} aria-hidden="true" /></span>
            <div><h2>{page.warningTitle}</h2><p>{page.warning}</p></div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default function PublicInfoPage({ page, featureSlug = null, language, authenticated, onLanguageToggle, onNavigate, onLogin }) {
  const translated = publicPagesCopy[language] || publicPagesCopy.en;
  const copy = { ...translated, isArabic: language === 'ar', currentPage: page, language };
  return (
    <div className={`landing-page public-info-page public-info-page-${page}`} lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <PublicHeader language={language} copy={copy} authenticated={authenticated} onLanguageToggle={onLanguageToggle} onLogin={onLogin} />
      {page === 'privacy'
        ? <PrivacyPage copy={copy} />
        : page === 'setup'
          ? <SetupPage copy={copy} />
          : featureSlug
            ? <FeatureDetailPage copy={copy} featureSlug={featureSlug} onNavigate={onNavigate} onLogin={onLogin} />
            : <FeaturesPage copy={copy} onNavigate={onNavigate} />}
      <PageFooter copy={copy} language={language} authenticated={authenticated} onLogin={onLogin} />
    </div>
  );
}
