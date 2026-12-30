import { useEffect, useRef, useState } from 'react';
import { ArrowUpLeft, ArrowUpRight, Check, CheckCircle2, Copy, CreditCard, Crown, Layers, LockKeyhole, MessageCircle, Server, ShieldCheck, Sparkles, Ticket, X } from 'lucide-react';
import { DURATION_OPTIONS, PLAN_CATALOG, PLAN_COMPARISON_ROWS, PLAN_IDS, findPromoCode } from '../lib/plans.js';
import { createPaymegateCheckout, getBillingOrder, getBillingStatus, getGuilds, simulateSandboxCheckout } from '../lib/api.js';
import { publicPagesCopy } from '../publicPagesCopy.js';
import ArgusMark from './ArgusMark.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { showRavenToast } from './RavenToast.jsx';

export default function PlansPage({ language = 'en', authenticated = false, onLanguageToggle, onLogin, onNavigate }) {
  const ar = language === 'ar';
  const copy = publicPagesCopy[language] || publicPagesCopy.en;
  const DirectionArrow = ar ? ArrowUpLeft : ArrowUpRight;
  const accountButton = authenticated ? copy.dashboardButton : copy.login;
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [promoInput, setPromoInput] = useState('');
  const [promoOpen, setPromoOpen] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [checkoutBusyPlan, setCheckoutBusyPlan] = useState('');
  const [sandboxBusyPlan, setSandboxBusyPlan] = useState('');
  const [sandboxForUser, setSandboxForUser] = useState(false);
  const [guilds, setGuilds] = useState([]);
  const [selectedGuildId, setSelectedGuildId] = useState('');
  const [paymentBanner, setPaymentBanner] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const promoInputRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const orderId = params.get('order') || '';
    if (payment === 'success') {
      setPaymentBanner({ status: 'success', orderId });
    } else if (payment === 'canceled') {
      setPaymentBanner({ status: 'canceled', orderId });
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    getGuilds()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.guilds) ? res.guilds : Array.isArray(res) ? res : [];
        setGuilds(list);
      })
      .catch(() => {});
    getBillingStatus()
      .then((res) => {
        if (!active) return;
        setSandboxForUser(Boolean(res?.sandboxForUser));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [authenticated]);

  const handleSandboxSimulate = async (planId) => {
    if (!authenticated || !sandboxForUser) return;
    setSandboxBusyPlan(planId);
    try {
      const result = await simulateSandboxCheckout({
        plan: planId,
        billingCycle,
        guildId: selectedGuildId || null,
        promoCode: appliedPromo?.code || null
      });
      if (result?.orderId) {
        window.location.assign(`/plans?payment=success&order=${encodeURIComponent(result.orderId)}`);
        return;
      }
      throw new Error('SANDBOX_FAILED');
    } catch {
      showRavenToast(
        ar ? 'تعذرت محاكاة الدفع التجريبي. تأكد من رفع التحديثات على Render.' : 'Could not simulate sandbox payment.',
        { type: 'error' }
      );
    } finally {
      setSandboxBusyPlan('');
    }
  };

  useEffect(() => {
    if (!authenticated || paymentBanner?.status !== 'success' || !paymentBanner?.orderId) return;
    let active = true;
    let attempts = 0;
    const poll = async () => {
      attempts += 1;
      try {
        const res = await getBillingOrder(paymentBanner.orderId);
        if (!active) return;
        if (res?.order) {
          setOrderDetails(res.order);
          if (res.order.status === 'paid' || res.order.status === 'failed' || res.order.status === 'expired') {
            return;
          }
        }
      } catch {
        // Ignore transient errors during polling.
      }
      if (active && attempts < 6) {
        setTimeout(poll, 2500);
      }
    };
    void poll();
    return () => { active = false; };
  }, [authenticated, paymentBanner]);

  const handleCopyOrder = async (orderId) => {
    if (!orderId) return;
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 1800);
    } catch {
      // Ignore clipboard error.
    }
  };

  const handleReflectWhatsApp = (planId, planName, finalAmountStr, isYearly) => {
    const cycleLabel = isYearly
      ? (ar ? 'سنوي (خصم 40%)' : 'Yearly (-40%)')
      : (ar ? 'شهري' : 'Monthly');
    const promoPart = appliedPromo && (appliedPromo.targetPlan === 'both' || appliedPromo.targetPlan === planId)
      ? (ar ? `\nكود الخصم: ${appliedPromo.code} (-${appliedPromo.discountPercent}%)` : `\nPromo code: ${appliedPromo.code} (-${appliedPromo.discountPercent}%)`)
      : '';
    const message = ar
      ? `مرحباً، أرغب بالاشتراك في Argus عبر Reflect:\nالخطة: ${planName}\nالمدة: ${cycleLabel}\nالسعر النهائي: ${finalAmountStr}${promoPart}`
      : `Hello, I would like to subscribe to Argus via Reflect:\nPlan: ${planName}\nCycle: ${cycleLabel}\nFinal price: ${finalAmountStr}${promoPart}`;
    const url = `https://wa.me/970599110852?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePlanSelect = async (planId) => {
    if (planId === 'basic') {
      if (authenticated) onNavigate?.('/guilds');
      else onLogin?.();
      return;
    }
    if (!authenticated) {
      onLogin?.();
      return;
    }
    if (appliedPromo && appliedPromo.discountPercent === 100) {
      showRavenToast(
        ar
          ? 'هذا كود هدية 100% — فعّله مباشرة من لوحة السيرفر (نظرة عامة).'
          : 'This is a 100% gift code — redeem it directly from your server Overview page.',
        { type: 'info' }
      );
      onNavigate?.('/guilds');
      return;
    }
    setCheckoutBusyPlan(planId);
    try {
      const result = await createPaymegateCheckout({
        plan: planId,
        billingCycle,
        guildId: selectedGuildId || null,
        promoCode: appliedPromo?.code || null
      });
      const redirectUrl = result?.checkoutUrl || result?.invoiceUrl;
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
      throw new Error('CHECKOUT_FAILED');
    } catch (error) {
      const code = error?.message || '';
      if (code === 'PAYMEGATE_NOT_CONFIGURED') {
        showRavenToast(
          ar
            ? 'بوابة PayMeGate جاهزة تقنياً، لكن لم يُضف مفتاح API بعد في إعدادات السيرفر (Render).'
            : 'PayMeGate is ready, waiting for the API key in the server environment (Render).',
          { type: 'info' }
        );
      } else if (code === 'USE_FREE_REDEEM') {
        showRavenToast(
          ar
            ? 'هذا الكود مجاني 100% — فعّله مباشرة من لوحة السيرفر.'
            : 'This code is 100% free — redeem it directly from your server dashboard.',
          { type: 'info' }
        );
      } else {
        showRavenToast(
          ar
            ? 'تعذر إنشاء طلب الدفع عبر PayMeGate حالياً. تأكد من مفاتيح Render والمحاولة مجدداً.'
            : 'Could not create the PayMeGate checkout order right now. Please try again shortly.',
          { type: 'error' }
        );
      }
    } finally {
      setCheckoutBusyPlan('');
    }
  };

  const pageText = ar ? {
    eyebrow: 'خطط Argus المرنة',
    title: 'اختر مستوى الحماية المناسب لسيرفرك',
    subtitle: 'حماية أساسية قوية ومجانية للجميع، وخطة Pro حتى سيرفرين، وحزمة Max التي تغطي حتى 5 سيرفرات بنفس الاشتراك.',
    bundleTitle: 'حزمة Max تغطي حتى 5 سيرفرات (وPro لسيرفرين)',
    bundleDesc: 'مناسبة للشبكات والـ Clans: فعّل جميع ميزات Max والذكاء الاصطناعي المفتوح والنسخ المجدول على 5 سيرفرات باشتراك واحد.',
    fairTitle: 'نسخ احتياطي عادل بالمساحة',
    fairDesc: 'نحسب النسخ الاحتياطي بالمساحة الإجمالية (5 MB / 25 MB / 100 MB) وليس بعدد النسخ، حتى لا تُظلم السيرفرات الكبيرة ذات القنوات والرتب الكثيرة.',
    matrixTitle: 'مقارنة شاملة بين الخطط',
    matrixSub: 'تفاصيل كل وحدة حماية وحدود الاستخدام عبر Basic و Pro و Max.',
    featureCol: 'الميزة / الحد',
    plansLink: 'الخطط',
    billingNote: 'ملاحظة: الأسعار والحدود معروضة للمعاينة والتخطيط؛ يتم تفعيل الخطط المدفوعة حالياً من لوحة الإدارة حتى إطلاق بوابة الدفع الآلي.'
  } : {
    eyebrow: 'ARGUS FLEXIBLE PLANS',
    title: 'Choose the right protection tier for your community',
    subtitle: 'Strong free essentials for every server, Pro for up to 2 servers, and Max with a 5-server bundle.',
    bundleTitle: 'Max Bundle covers up to 5 servers (Pro covers 2)',
    bundleDesc: 'Built for networks and clans: unlock unlimited AI, scheduled backups, and 90-day retention across 5 Discord servers.',
    fairTitle: 'Fair storage-based backups',
    fairDesc: 'Backups use total storage quotas (5 MB / 25 MB / 100 MB) instead of arbitrary counts so large communities with many channels are treated fairly.',
    matrixTitle: 'Full Plan Comparison',
    matrixSub: 'Every protection module, quota, and retention limit across Basic, Pro, and Max.',
    featureCol: 'Module / Limit',
    plansLink: 'Plans',
    billingNote: 'Note: Pricing and quotas are shown for plan preview; paid tiers are currently assigned via site admin controls until automated billing launches.'
  };

  const handleNavClick = (event, href) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <div className="landing-page public-info-page public-info-page-plans" lang={language} dir={ar ? 'rtl' : 'ltr'}>
      <header className="landing-header">
        <a className="landing-brand" href="/" onClick={(e) => handleNavClick(e, '/')} aria-label="Argus home">
          <span className="landing-brand-mark"><ArgusMark size={22} /></span>
          <span>Argus<span className="landing-brand-period">.</span></span>
        </a>
        <nav className="landing-nav" aria-label={copy.navigation}>
          <a href="/features" onClick={(e) => handleNavClick(e, '/features')}>{copy.featuresLink}</a>
          <a className="is-current" href="/plans" onClick={(e) => handleNavClick(e, '/plans')}>{pageText.plansLink}</a>
          <a href="/privacy" onClick={(e) => handleNavClick(e, '/privacy')}>{copy.privacyLink}</a>
          <a href="/setup" onClick={(e) => handleNavClick(e, '/setup')}>{copy.setupLink}</a>
        </nav>
        <div className="landing-header-actions">
          <LanguageToggle language={language} onChange={onLanguageToggle} ariaLabel={copy.language} variant="landing" />
          <ThemeToggle language={language} />
          <button className="landing-login-link" type="button" onClick={onLogin}>{accountButton}</button>
        </div>
      </header>

      <main className="plans-page-main">
        {paymentBanner && (
          <section
            className={`panel plans-receipt-banner is-${paymentBanner.status}`}
            aria-live="polite"
          >
            <div className="plans-receipt-main">
              <span className="plans-receipt-icon" aria-hidden="true">
                {paymentBanner.status === 'success' ? <CheckCircle2 size={22} /> : <X size={20} />}
              </span>
              <div className="plans-receipt-copy">
                <strong>
                  {paymentBanner.status === 'success'
                    ? (orderDetails?.status === 'paid'
                        ? (ar ? 'تم تأكيد الدفع وتفعيل اشتراكك بنجاح!' : 'Payment confirmed and subscription activated!')
                        : (ar ? 'تم استلام طلبك بنجاح — جارٍ تأكيد الدفع تلقائياً' : 'Payment received — confirming your subscription automatically'))
                    : (ar ? 'تم إلغاء عملية الدفع' : 'Payment was canceled')}
                </strong>
                <p>
                  {paymentBanner.status === 'success'
                    ? (orderDetails?.guild_id
                        ? (ar ? 'تم ربط الاشتراك بسيرفرك تلقائياً. يمكنك إدارة المقاعد والفواتير من ملفك الشخصي.' : 'Your plan has been linked to your server automatically. Manage seats and invoices in your Profile.')
                        : (ar ? 'يمكنك الآن ربط خطتك بالسيرفر الذي تريده وإدارة الفواتير من صفحة الملف الشخصي.' : 'You can now assign your plan to a server and view your receipt in your Profile.'))
                    : (ar ? 'لم يتم خصم أي مبلغ. يمكنك المحاولة مجدداً في أي وقت.' : 'No charge was made. You can try again anytime.')}
                </p>
                {(paymentBanner.orderId || orderDetails) && (
                  <div className="plans-receipt-meta">
                    {paymentBanner.orderId && (
                      <button
                        type="button"
                        className="profile-id-pill"
                        onClick={() => handleCopyOrder(paymentBanner.orderId)}
                        title={ar ? 'نسخ رقم الطلب' : 'Copy Order ID'}
                      >
                        <code dir="ltr">{paymentBanner.orderId}</code>
                        {copiedOrderId ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                      </button>
                    )}
                    {orderDetails?.plan && (
                      <span className="plans-receipt-tag">{orderDetails.plan.toUpperCase()}</span>
                    )}
                    {orderDetails?.amount_usd !== undefined && orderDetails?.amount_usd !== null && (
                      <span className="plans-receipt-tag" dir="ltr">${Number(orderDetails.amount_usd).toFixed(2)}</span>
                    )}
                    {orderDetails?.status && (
                      <span className={`plans-receipt-status is-${orderDetails.status}`}>
                        {orderDetails.status === 'paid'
                          ? (ar ? 'مدفوع' : 'Paid')
                          : orderDetails.status === 'pending'
                            ? (ar ? 'قيد التأكيد' : 'Confirming')
                            : orderDetails.status}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="plans-receipt-actions">
              {paymentBanner.status === 'success' && (
                <>
                  <button
                    type="button"
                    className="landing-primary-button"
                    onClick={() => onNavigate?.('/profile')}
                  >
                    <CreditCard size={14} aria-hidden="true" />
                    <span>{ar ? 'إدارة اشتراكي والسيرفرات' : 'Manage Subscription'}</span>
                  </button>
                  <button
                    type="button"
                    className="landing-secondary-button"
                    onClick={() => onNavigate?.('/guilds')}
                  >
                    <Server size={14} aria-hidden="true" />
                    <span>{ar ? 'لوحة السيرفرات' : 'Go to Servers'}</span>
                  </button>
                </>
              )}
              <button
                type="button"
                className="plans-promo-close"
                aria-label={ar ? 'إغلاق' : 'Dismiss'}
                onClick={() => {
                  setPaymentBanner(null);
                  setOrderDetails(null);
                  window.history.replaceState({}, '', '/plans');
                }}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        <section className="plans-hero">
          <p className="landing-eyebrow"><span />{pageText.eyebrow}</p>
          <h1>{pageText.title}</h1>
          <p className="plans-hero-sub">{pageText.subtitle}</p>
          <div className="plans-billing-switch" role="tablist" aria-label={ar ? 'دورة الفوترة' : 'Billing cycle'}>
            <button
              type="button"
              role="tab"
              aria-selected={billingCycle === 'monthly'}
              className={`plans-billing-btn${billingCycle === 'monthly' ? ' is-active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              <span>{ar ? 'اشتراك شهري' : 'Monthly'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billingCycle === 'yearly'}
              className={`plans-billing-btn${billingCycle === 'yearly' ? ' is-active' : ''}`}
              onClick={() => setBillingCycle('yearly')}
            >
              <span>{ar ? 'اشتراك سنوي' : 'Yearly'}</span>
              <span className="plans-billing-save-pill">{ar ? 'وفر 40%' : 'Save 40%'}</span>
            </button>
          </div>
          <div className="plans-promo-wrap">
            {appliedPromo ? (
              <div className="plans-promo-chip" role="status">
                <Ticket size={14} aria-hidden="true" />
                <span className="plans-promo-chip-code" dir="ltr">{appliedPromo.code}</span>
                <span className="plans-discount-chip" dir="ltr">-{appliedPromo.discountPercent}%</span>
                <button
                  type="button"
                  className="plans-promo-close"
                  aria-label={ar ? 'إزالة الكود' : 'Remove code'}
                  onClick={() => {
                    setAppliedPromo(null);
                    setPromoInput('');
                    setPromoError('');
                    setPromoOpen(false);
                  }}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            ) : !promoOpen ? (
              <button
                type="button"
                className="plans-promo-toggle"
                onClick={() => {
                  setPromoOpen(true);
                  setTimeout(() => promoInputRef.current?.focus(), 60);
                }}
              >
                <Ticket size={14} aria-hidden="true" />
                <span>{ar ? 'لديك كود خصم؟' : 'Have a promo code?'}</span>
              </button>
            ) : (
              <form
                className="plans-promo-bar is-open panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  const found = findPromoCode(promoInput);
                  if (!found || !found.active || (found.maxUses && found.usedCount >= found.maxUses)) {
                    setAppliedPromo(null);
                    setPromoError(ar ? 'الكود غير صالح أو منتهي الصلاحية.' : 'Promo code is invalid or expired.');
                    return;
                  }
                  setAppliedPromo(found);
                  setPromoError('');
                }}
              >
                <Ticket size={15} className="plans-promo-icon" aria-hidden="true" />
                <input
                  ref={promoInputRef}
                  dir={ar ? 'rtl' : 'ltr'}
                  type="text"
                  value={promoInput}
                  onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); if (promoError) setPromoError(''); }}
                  placeholder={ar ? 'أدخل كود الخصم أو الهدية' : 'Enter promo or gift code'}
                />
                <button type="submit" className="plans-promo-apply">
                  {ar ? 'تطبيق' : 'Apply'}
                </button>
                <button
                  type="button"
                  className="plans-promo-close"
                  aria-label={ar ? 'إغلاق' : 'Close'}
                  onClick={() => {
                    setPromoOpen(false);
                    setPromoError('');
                  }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </form>
            )}
            {promoError && <p className="settings-validation" role="alert">{promoError}</p>}
          </div>

          {authenticated && guilds.length > 0 && (
            <div className="plans-guild-picker">
              <Server size={14} aria-hidden="true" />
              <label htmlFor="plans-target-guild">
                {ar ? 'تفعيل تلقائي على:' : 'Auto-activate on:'}
              </label>
              <select
                id="plans-target-guild"
                value={selectedGuildId}
                onChange={(e) => setSelectedGuildId(e.target.value)}
              >
                <option value="">{ar ? 'اختر السيرفر لاحقاً من الملف الشخصي' : 'Assign server later in Profile'}</option>
                {guilds.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
          )}
        </section>

        <section className="plans-cards-grid" aria-label={pageText.eyebrow}>
          {PLAN_IDS.map((id) => {
            const plan = PLAN_CATALOG[id];
            const planCopy = plan.copy[ar ? 'ar' : 'en'];
            const Icon = id === 'max' ? Crown : id === 'pro' ? Sparkles : Layers;
            const promoApplies = appliedPromo && id !== 'basic' && (appliedPromo.targetPlan === 'both' || appliedPromo.targetPlan === id);
            const isYearly = billingCycle === 'yearly' && id !== 'basic';
            const baseAmount = isYearly ? plan.yearlyPriceNumber : plan.priceNumber;
            const basePriceStr = isYearly ? plan.yearlyPriceUsd : plan.priceUsd;
            const numericFinalAmount = promoApplies
              ? Number((baseAmount * (1 - appliedPromo.discountPercent / 100)).toFixed(2))
              : baseAmount;
            const finalAmount = promoApplies
              ? `$${numericFinalAmount.toFixed(2)}`
              : basePriceStr;
            const cryptoLocked = false;
            const promoDur = promoApplies ? DURATION_OPTIONS.find((d) => d.id === appliedPromo.durationId) : null;
            const periodLabel = promoDur
              ? (ar ? promoDur.ar : promoDur.en)
              : isYearly
                ? (ar ? `سنوياً · ${plan.yearlyMonthlyEquivalent}/شهر` : `yr · ${plan.yearlyMonthlyEquivalent}/mo`)
                : planCopy.period;
            return (
              <article key={id} className={`panel plans-tier-card is-${id}${plan.popular ? ' is-popular' : ''}`}>
                <div className="plans-tier-head">
                  <div className="plans-tier-title-row">
                    <span className={`plans-tier-icon is-${id}`}><Icon size={17} aria-hidden="true" /></span>
                    <h2>{planCopy.name}</h2>
                  </div>
                  <span className={`plans-tier-badge is-${id}`}>{planCopy.badge}</span>
                </div>

                <div className="plans-tier-price">
                  {promoApplies ? (
                    <>
                      <strong dir="ltr">{finalAmount}</strong>
                      <del dir="ltr">{basePriceStr}</del>
                      <span className="plans-discount-chip" dir="ltr">-{appliedPromo.discountPercent}%</span>
                    </>
                  ) : isYearly ? (
                    <>
                      <strong dir="ltr">{basePriceStr}</strong>
                      <del dir="ltr">{plan.yearlyFullPriceUsd}</del>
                      <span className="plans-discount-chip" dir="ltr">-40%</span>
                    </>
                  ) : (
                    <strong dir="ltr">{basePriceStr}</strong>
                  )}
                  <span>{periodLabel}</span>
                </div>

                <p className="plans-tier-tagline">{planCopy.tagline}</p>

                <ul className="plans-tier-list">
                  {planCopy.highlights.map((item) => (
                    <li key={item}>
                      <Check size={15} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {id !== 'basic' && (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title={ar ? 'الدفع بالبطاقة / PayPal غير متاح حالياً' : 'Card / PayPal checkout is currently unavailable'}
                    className="landing-secondary-button plans-tier-cta plans-card-btn-locked"
                  >
                    <LockKeyhole size={14} aria-hidden="true" />
                    <CreditCard size={15} aria-hidden="true" />
                    <span>{ar ? 'البطاقة / PayPal · قريباً' : 'Card / PayPal · Soon'}</span>
                  </button>
                )}

                <div className={`plans-tier-actions is-split${cryptoLocked ? ' is-crypto-locked' : ''}`}>
                  <button
                    type="button"
                    disabled={checkoutBusyPlan === id || cryptoLocked}
                    title={cryptoLocked ? (ar ? 'الحد الأدنى للدفع بـ USDT هو $10 — استخدم Reflect أو الباقة السنوية' : 'Minimum for USDT is $10 — use Reflect or switch to Yearly') : undefined}
                    className={id === 'basic' ? 'landing-secondary-button plans-tier-cta' : `landing-primary-button plans-tier-cta plans-crypto-btn${cryptoLocked ? ' is-locked' : ''}`}
                    onClick={() => { if (!cryptoLocked) void handlePlanSelect(id); }}
                  >
                    {cryptoLocked && <LockKeyhole size={14} aria-hidden="true" />}
                    <span>
                      {checkoutBusyPlan === id
                        ? (ar ? 'جارٍ التجهيز…' : 'Preparing…')
                        : id === 'basic'
                          ? planCopy.cta
                          : (ar ? `${planCopy.cta} · PayMeGate` : `${planCopy.cta} · PayMeGate`)}
                    </span>
                    {!cryptoLocked && <DirectionArrow size={15} aria-hidden="true" />}
                  </button>
                  {id !== 'basic' && (
                    <>
                      <span className="plans-actions-divider" aria-hidden="true" />
                      <button
                        type="button"
                        className={`landing-secondary-button plans-tier-cta plans-reflect-btn${cryptoLocked ? ' is-primary-choice' : ''}`}
                        aria-label={ar ? 'الدفع عبر Reflect (واتساب)' : 'Pay via Reflect (WhatsApp)'}
                        title={ar ? 'الدفع عبر Reflect (واتساب)' : 'Pay via Reflect (WhatsApp)'}
                        onClick={() => handleReflectWhatsApp(id, planCopy.name, finalAmount, isYearly)}
                      >
                        <MessageCircle size={15} aria-hidden="true" />
                        <span className="plans-reflect-label">{ar ? 'واتساب' : 'WhatsApp'}</span>
                        <span className="plans-reflect-label-full">{ar ? 'Reflect (واتساب)' : 'Reflect (WhatsApp)'}</span>
                      </button>
                    </>
                  )}
                </div>
                {cryptoLocked && (
                  <small className="plans-crypto-min-note">
                    {ar
                      ? <>الحد الأدنى لـ USDT هو <span dir="ltr">$10</span> — ادفع عبر Reflect أو اختر الباقة السنوية.</>
                      : 'USDT requires a $10 minimum — pay via Reflect or switch to Yearly.'}
                  </small>
                )}
                {id !== 'basic' && sandboxForUser && (
                  <button
                    type="button"
                    disabled={sandboxBusyPlan === id}
                    className="landing-secondary-button plans-tier-cta plans-sandbox-btn"
                    onClick={() => void handleSandboxSimulate(id)}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    <span>
                      {sandboxBusyPlan === id
                        ? (ar ? 'جارٍ تفعيل التجربة…' : 'Activating test…')
                        : (ar ? 'اختبار دفع فوري (Sandbox)' : 'Instant Test Pay (Sandbox)')}
                    </span>
                  </button>
                )}
              </article>
            );
          })}
        </section>

        <section className="plans-highlights-strip">
          <article className="panel plans-highlight-box">
            <Server size={20} aria-hidden="true" />
            <div>
              <strong>{pageText.bundleTitle}</strong>
              <p>{pageText.bundleDesc}</p>
            </div>
          </article>
          <article className="panel plans-highlight-box">
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <strong>{pageText.fairTitle}</strong>
              <p>{pageText.fairDesc}</p>
            </div>
          </article>
        </section>

        <section className="panel plans-matrix-section" aria-labelledby="plans-matrix-title">
          <div className="plans-matrix-head">
            <h2 id="plans-matrix-title">{pageText.matrixTitle}</h2>
            <p>{pageText.matrixSub}</p>
          </div>
          <div className="plans-matrix-table-wrap">
            <table className="plans-matrix-table">
              <thead>
                <tr>
                  <th>{pageText.featureCol}</th>
                  <th>Basic</th>
                  <th className="is-pro-col">Pro</th>
                  <th className="is-max-col">Max</th>
                </tr>
              </thead>
              <tbody>
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row.key}>
                    <td className="plans-matrix-feature">{ar ? row.ar : row.en}</td>
                    <td>{ar ? row.values.basic.ar : row.values.basic.en}</td>
                    <td className="is-pro-col">{ar ? row.values.pro.ar : row.values.pro.en}</td>
                    <td className="is-max-col">{ar ? row.values.max.ar : row.values.max.en}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="plans-billing-note">
            {ar
              ? '⚠️ تنبيه مهم: المدفوعات بالعملات الرقمية (NOWPayments / USDT) غير قابلة للاسترجاع بعد تأكيدها على الشبكة (إلا في حال عدم تفعيل الخدمة بسبب خطأ من طرفنا). '
              : '⚠️ Notice: Cryptocurrency payments (NOWPayments / USDT) are non-refundable once confirmed on-chain (unless activation fails due to our error). '}
            <a href="/privacy/refunds" onClick={(e) => handleNavClick(e, '/privacy/refunds')}>
              {ar ? 'اقرأ سياسة الاسترجاع الكاملة (14 يوماً)' : 'Read our 14-day Refund Policy'}
            </a>
          </p>
          <p className="plans-billing-note">{pageText.billingNote}</p>
        </section>
      </main>
    </div>
  );
}
