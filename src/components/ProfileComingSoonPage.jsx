import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  LogOut,
  Mail,
  MessageCircle,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserRound
} from 'lucide-react';
import ArgusMark from './ArgusMark.jsx';
import DiscordUserAvatar from './DiscordUserAvatar.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import UserProfileBadge from './UserProfileBadge.jsx';
import { showRavenToast } from './RavenToast.jsx';

export default function ProfileComingSoonPage({ t, language, user, authBusy, onNavigate, onSignOut, onLanguageToggle }) {
  const ar = language === 'ar';
  const BackIcon = ar ? ArrowRight : ArrowLeft;
  const displayName = user?.globalName?.trim() || user?.username?.trim() || (ar ? 'حساب Discord' : 'Discord Account');
  const [copiedId, setCopiedId] = useState(false);
  const [canceled, setCanceled] = useState(() => {
    try {
      return window.localStorage.getItem('argus-plan-cancel-requested') === 'true';
    } catch {
      return false;
    }
  });

  const handleCopyId = async () => {
    if (!user?.id) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Ignore clipboard errors.
    }
  };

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
        : 'Cancellation requested. Your plan stays active through the end of the current billing period.',
      { type: 'info' }
    );
  };

  const upcomingItems = ar
    ? [
        { icon: FileText, title: 'تصدير بياناتي', desc: 'تنزيل نسخة من إعداداتك وسجلات حسابك بصيغة JSON.' },
        { icon: Trash2, title: 'حذف بيانات المستخدم', desc: 'طلب حذف بيانات حسابك المرتبطة بلوحة التحكم نهائياً.' },
        { icon: Sparkles, title: 'تنبيهات الاشتراك', desc: 'إشعارات قبل موعد التجديد التلقائي أو انتهاء المدة.' }
      ]
    : [
        { icon: FileText, title: 'Export My Data', desc: 'Download a JSON copy of your account preferences and records.' },
        { icon: Trash2, title: 'Delete User Data', desc: 'Request permanent removal of your dashboard account data.' },
        { icon: Sparkles, title: 'Billing Alerts', desc: 'Reminders before automatic renewal or plan expiration.' }
      ];

  return (
    <main className={`guild-selection-page profile-page${ar ? ' rtl' : ''}`}>
      <header className="route-header guild-selection-header">
        <a className="route-brand" href="/" aria-label={t.dashboardLabel} onClick={(event) => { event.preventDefault(); onNavigate('/'); }}>
          <span><ArgusMark size={21} /></span>Argus<span className="route-brand-period">.</span>
        </a>
        <nav className="guild-selection-actions" aria-label={t.mainNavigation}>
          <UserProfileBadge user={user} ariaLabel={t.account} onNavigate={onNavigate} />
          <ThemeToggle language={language} />
          <button type="button" className="route-home-link" onClick={() => onNavigate('/guilds')}>
            <BackIcon size={14} aria-hidden="true" />
            <span>{t.backToServers}</span>
          </button>
          <LanguageToggle language={language} onChange={onLanguageToggle} ariaLabel={t.language} />
          <button type="button" className="route-home-link" onClick={onSignOut} disabled={authBusy}>
            <LogOut size={14} aria-hidden="true" />
            <span>{authBusy ? t.signingOut : t.signOut}</span>
          </button>
        </nav>
      </header>

      <section className="profile-shell" aria-labelledby="profile-page-title">
        <header className="panel profile-hero-card">
          <div className="profile-identity">
            <div className="profile-avatar-wrap">
              <DiscordUserAvatar user={user} className="profile-avatar" />
            </div>
            <div className="profile-identity-copy">
              <p className="landing-eyebrow"><span />{ar ? 'إدارة الحساب والاشتراك' : 'ACCOUNT & SUBSCRIPTION'}</p>
              <h1 id="profile-page-title">{displayName}</h1>
              <div className="profile-meta-row">
                {user?.username && <span className="profile-handle" dir="ltr">@{user.username}</span>}
                {user?.id && (
                  <button type="button" className="profile-id-pill" onClick={handleCopyId} title={ar ? 'نسخ معرّف الحساب' : 'Copy user ID'}>
                    <code dir="ltr">{user.id}</code>
                    {copiedId ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="profile-hero-actions">
            <button type="button" className="landing-secondary-button" onClick={() => onNavigate('/plans')}>
              <CreditCard size={15} aria-hidden="true" />
              <span>{ar ? 'استعراض الخطط' : 'View plans'}</span>
            </button>
          </div>
        </header>

        <div className="profile-grid">
          <section className="panel profile-card profile-subscription-card" aria-labelledby="profile-sub-title">
            <div className="profile-card-head">
              <div className="profile-card-title-row">
                <span className="profile-card-icon"><ShieldAlert size={18} aria-hidden="true" /></span>
                <div>
                  <h2 id="profile-sub-title">{ar ? 'إدارة الاشتراك والإلغاء' : 'Subscription & Cancellation'}</h2>
                  <p>{ar ? 'تحكم في تجديد خطتك واطّلع على خيارات الاسترجاع والدعم.' : 'Manage your plan renewal, refund window, and billing support.'}</p>
                </div>
              </div>
              <span className={`profile-status-pill${canceled ? ' is-pending' : ' is-active'}`}>
                {canceled ? <CheckCircle2 size={13} aria-hidden="true" /> : <Shield size={13} aria-hidden="true" />}
                <span>{canceled ? (ar ? 'تم طلب الإلغاء' : 'Cancel requested') : (ar ? 'نشط' : 'Active')}</span>
              </span>
            </div>

            <div className="profile-info-box">
              {canceled ? (
                <p>
                  {ar
                    ? 'تم تسجيل طلب إلغاء التجديد التلقائي. ستبقى الميزات مفعّلة حتى نهاية الفترة المدفوعة، ولطلبات الاسترجاع خلال 14 يوماً يمكنك التواصل مع الدعم أدناه.'
                    : 'Your auto-renewal cancellation request has been recorded. Features stay active through the end of the current period. For eligible 14-day refunds, reach out below.'}
                </p>
              ) : (
                <p>
                  {ar
                    ? 'يمكنك إلغاء تجديد خطتك في أي وقت من هنا. تبقى الميزات مفعّلة حتى نهاية الفترة المدفوعة، كما يشملك ضمان استرجاع خلال 14 يوماً من تاريخ الدفع.'
                    : 'Cancel your renewal anytime right here. Access remains active until the end of your paid period, backed by our 14-day refund policy.'}
                </p>
              )}
            </div>

            <div className="profile-actions-row">
              {!canceled && (
                <button type="button" className="profile-cancel-btn" onClick={handleCancelPlan}>
                  <ShieldAlert size={15} aria-hidden="true" />
                  <span>{ar ? 'إلغاء الخطة / التجديد التلقائي' : 'Cancel Plan / Auto-Renewal'}</span>
                </button>
              )}
              <a
                className="profile-link-btn"
                href="/privacy/refunds"
                onClick={(event) => { event.preventDefault(); onNavigate('/privacy/refunds'); }}
              >
                <FileText size={14} aria-hidden="true" />
                <span>{ar ? 'سياسة الاسترجاع (14 يوماً)' : 'Refund Policy (14 days)'}</span>
              </a>
            </div>

            <div className="profile-support-row">
              <a className="profile-support-chip" href="mailto:hrobahmad9@gmail.com">
                <Mail size={14} aria-hidden="true" />
                <span dir="ltr">hrobahmad9@gmail.com</span>
              </a>
              <a className="profile-support-chip is-whatsapp" href="https://wa.me/970599110852" target="_blank" rel="noreferrer">
                <MessageCircle size={14} aria-hidden="true" />
                <span dir="ltr">+970 599 110 852</span>
              </a>
            </div>
          </section>

          <section className="panel profile-card" aria-labelledby="profile-upcoming-title">
            <div className="profile-card-head">
              <div className="profile-card-title-row">
                <span className="profile-card-icon is-muted"><UserRound size={18} aria-hidden="true" /></span>
                <div>
                  <h2 id="profile-upcoming-title">{ar ? 'إعدادات الحساب والخصوصية' : 'Account & Privacy Controls'}</h2>
                  <p>{ar ? 'أدوات إضافية يجري تجهيزها لإدارة حسابك وبياناتك بالكامل.' : 'Additional controls coming soon to manage your account and data.'}</p>
                </div>
              </div>
              <span className="profile-soon-badge">{ar ? 'قريباً' : 'Soon'}</span>
            </div>

            <div className="profile-upcoming-list">
              {upcomingItems.map(({ icon: ItemIcon, title, desc }) => (
                <article className="profile-upcoming-item" key={title}>
                  <span className="profile-upcoming-icon"><ItemIcon size={15} aria-hidden="true" /></span>
                  <div>
                    <strong>{title}</strong>
                    <small>{desc}</small>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
