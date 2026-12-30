import { useState } from 'react';
import { ArrowLeft, ArrowRight, LogOut, ShieldAlert } from 'lucide-react';
import ArgusMark from './ArgusMark.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import UserProfileBadge from './UserProfileBadge.jsx';
import { showRavenToast } from './RavenToast.jsx';

export default function ProfileComingSoonPage({ t, language, user, authBusy, onNavigate, onSignOut, onLanguageToggle }) {
  const ar = language === 'ar';
  const BackIcon = ar ? ArrowRight : ArrowLeft;
  const [canceled, setCanceled] = useState(() => {
    try {
      return window.localStorage.getItem('argus-plan-cancel-requested') === 'true';
    } catch {
      return false;
    }
  });

  const handleCancelPlan = () => {
    try {
      window.localStorage.setItem('argus-plan-cancel-requested', 'true');
    } catch {
      // Ignore storage errors.
    }
    setCanceled(true);
    showRavenToast(
      ar
        ? 'تم تسجيل طلب إلغاء التجديد التلقائي. ستبقى خطتك فعّالة حتى نهاية الفترة المدفوعة.'
        : 'Cancellation requested. Your plan stays active through the end of the current period.',
      { type: 'info' }
    );
  };

  return (
    <main className={`guild-selection-page account-coming-soon-page${ar ? ' rtl' : ''}`}>
      <header className="route-header guild-selection-header">
        <a className="route-brand" href="/" aria-label={t.dashboardLabel} onClick={(event) => { event.preventDefault(); onNavigate('/'); }}>
          <span><ArgusMark size={21} /></span>Argus<span className="route-brand-period">.</span>
        </a>
        <nav className="guild-selection-actions" aria-label={t.mainNavigation}>
          <UserProfileBadge user={user} ariaLabel={t.account} onNavigate={onNavigate} />
          <ThemeToggle language={language} />
          <button type="button" className="route-home-link" onClick={() => onNavigate('/guilds')}><BackIcon size={14} aria-hidden="true" />{t.backToServers}</button>
          <LanguageToggle language={language} onChange={onLanguageToggle} ariaLabel={t.language} />
          <button type="button" className="route-home-link" onClick={onSignOut} disabled={authBusy}><LogOut size={14} aria-hidden="true" />{authBusy ? t.signingOut : t.signOut}</button>
        </nav>
      </header>
      <section className="account-coming-soon-content" aria-labelledby="account-coming-soon-title">
        <div className="account-coming-soon-card">
          <p className="landing-eyebrow"><span />{t.profilePageLabel}</p>
          <h1 id="account-coming-soon-title">{t.profileComingSoon}</h1>
          <p>{t.profileComingSoonDescription}</p>

          <div className="panel" style={{ marginTop: '18px', padding: '16px', textAlign: 'start', display: 'grid', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={16} aria-hidden="true" />
              <strong>{ar ? 'إدارة الاشتراك والإلغاء' : 'Subscription & Cancellation'}</strong>
            </div>
            <p style={{ margin: 0, fontSize: '13px', opacity: 0.82 }}>
              {canceled
                ? (ar
                  ? 'تم تسجيل طلب إلغاء التجديد التلقائي. لطلبات الاسترجاع خلال 14 يوماً، راسلنا على hrobahmad9@gmail.com أو عبر واتساب الدعم.'
                  : 'Cancellation requested. For 14-day refunds, contact hrobahmad9@gmail.com or WhatsApp support.')
                : (ar
                  ? 'يمكنك إلغاء تجديد خطتك في أي وقت؛ تبقى الميزات مفعّلة حتى نهاية الفترة المدفوعة، ويمكن طلب الاسترجاع خلال 14 يوماً.'
                  : 'You can cancel your plan renewal anytime. Access stays active until the end of your billing period, with a 14-day refund window.')}
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {!canceled && (
                <button type="button" className="tracking-reset-button is-danger" onClick={handleCancelPlan}>
                  {ar ? 'إلغاء الخطة / التجديد التلقائي' : 'Cancel Plan / Auto-Renewal'}
                </button>
              )}
              <a className="route-home-link" href="/privacy/refunds" onClick={(e) => { e.preventDefault(); onNavigate('/privacy/refunds'); }}>
                {ar ? 'سياسة الاسترجاع (14 يوماً)' : 'Refund Policy (14 days)'}
              </a>
              <a className="route-home-link" href="mailto:hrobahmad9@gmail.com">
                hrobahmad9@gmail.com
              </a>
            </div>
          </div>

          <button type="button" className="route-home-link" style={{ marginTop: '14px' }} onClick={() => onNavigate('/guilds')}><BackIcon size={14} aria-hidden="true" />{t.backToServers}</button>
        </div>
      </section>
    </main>
  );
}
