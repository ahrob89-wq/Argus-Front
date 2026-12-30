import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  Gift,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  ReceiptText,
  Server,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserRound,
  X
} from 'lucide-react';
import {
  assignSubscriptionGuild,
  cancelSubscription,
  createSeatGift,
  getGuilds,
  getMyBillingOrders,
  getMySubscriptions,
  removeSubscriptionGuild
} from '../lib/api.js';
import ArgusMark from './ArgusMark.jsx';
import DiscordUserAvatar from './DiscordUserAvatar.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import UserProfileBadge from './UserProfileBadge.jsx';
import { showRavenToast } from './RavenToast.jsx';

function formatDate(iso, ar) {
  if (!iso) return ar ? 'غير محدد' : 'Lifetime';
  try {
    return new Intl.DateTimeFormat(ar ? 'ar' : 'en', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(iso));
  } catch {
    return String(iso).slice(0, 10);
  }
}

function getDaysRemaining(iso) {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export default function ProfileComingSoonPage({ t, language, user, authBusy, onNavigate, onSignOut, onLanguageToggle }) {
  const ar = language === 'ar';
  const BackIcon = ar ? ArrowRight : ArrowLeft;
  const displayName = user?.globalName?.trim() || user?.username?.trim() || (ar ? 'حساب Discord' : 'Discord Account');

  const [copiedKey, setCopiedKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [guilds, setGuilds] = useState([]);
  const [busyKey, setBusyKey] = useState('');
  const [assignChoice, setAssignChoice] = useState({});
  const [generatedGift, setGeneratedGift] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [subRes, orderRes, guildRes] = await Promise.all([
        getMySubscriptions().catch(() => ({ subscriptions: [] })),
        getMyBillingOrders().catch(() => ({ orders: [] })),
        getGuilds().catch(() => ({ guilds: [] }))
      ]);
      setSubscriptions(Array.isArray(subRes?.subscriptions) ? subRes.subscriptions : []);
      setOrders(Array.isArray(orderRes?.orders) ? orderRes.orders : []);
      setGuilds(Array.isArray(guildRes?.guilds) ? guildRes.guilds : Array.isArray(guildRes) ? guildRes : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const guildMap = useMemo(() => {
    const map = new Map();
    for (const g of guilds) {
      map.set(g.id, g.name);
    }
    return map;
  }, [guilds]);

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => s.status === 'active'),
    [subscriptions]
  );

  const totalSeatsUsed = useMemo(() => {
    return activeSubs.reduce((sum, s) => {
      const seats = Array.isArray(s.argus_subscription_guilds) ? s.argus_subscription_guilds : [];
      return sum + seats.filter((seat) => seat.gift_status === 'active' || seat.gift_status === 'pending_claim').length;
    }, 0);
  }, [activeSubs]);

  const totalSeatsMax = useMemo(
    () => activeSubs.reduce((sum, s) => sum + (Number(s.max_servers) || 0), 0),
    [activeSubs]
  );

  const primaryPlanLabel = useMemo(() => {
    if (activeSubs.some((s) => s.plan === 'max')) return 'Max';
    if (activeSubs.some((s) => s.plan === 'pro')) return 'Pro';
    return 'Basic';
  }, [activeSubs]);

  const copyValue = async (key, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 1800);
    } catch {
      // Ignore clipboard errors.
    }
  };

  const handleAssignGuild = async (subId) => {
    const guildId = assignChoice[subId];
    if (!guildId) return;
    setBusyKey(`assign:${subId}`);
    try {
      const res = await assignSubscriptionGuild({ subscriptionId: subId, guildId });
      if (res?.ok === false) {
        throw new Error(res.error || 'ASSIGN_FAILED');
      }
      showRavenToast(ar ? 'تم ربط السيرفر بالاشتراك بنجاح.' : 'Server assigned to subscription.', { type: 'success' });
      setAssignChoice((prev) => ({ ...prev, [subId]: '' }));
      await loadData();
    } catch {
      showRavenToast(ar ? 'تعذر ربط السيرفر. تأكد من توفر مقعد شاغر.' : 'Could not assign server. Check available seats.', { type: 'error' });
    } finally {
      setBusyKey('');
    }
  };

  const handleRemoveSeat = async (subId, seatId) => {
    setBusyKey(`remove:${seatId}`);
    try {
      const res = await removeSubscriptionGuild({ subscriptionId: subId, seatId });
      if (res?.ok === false) throw new Error(res.error || 'REMOVE_FAILED');
      showRavenToast(ar ? 'تم تحرير المقعد بنجاح.' : 'Seat released successfully.', { type: 'info' });
      await loadData();
    } catch {
      showRavenToast(ar ? 'تعذر إزالة السيرفر من المقعد.' : 'Could not release this seat.', { type: 'error' });
    } finally {
      setBusyKey('');
    }
  };

  const handleCreateGift = async (subId) => {
    setBusyKey(`gift:${subId}`);
    try {
      const res = await createSeatGift({ subscriptionId: subId });
      if (!res?.giftToken) throw new Error(res?.error || 'GIFT_FAILED');
      setGeneratedGift({ subId, token: res.giftToken });
      showRavenToast(ar ? 'تم إنشاء رابط/كود هدية للمقعد بنجاح.' : 'Gift seat token created.', { type: 'success' });
      await loadData();
    } catch {
      showRavenToast(ar ? 'تعذر إنشاء هدية المقعد. تأكد من توفر مقعد شاغر.' : 'Could not create a gift seat.', { type: 'error' });
    } finally {
      setBusyKey('');
    }
  };

  const handleCancelSub = async (subId) => {
    setBusyKey(`cancel:${subId}`);
    try {
      const res = await cancelSubscription(subId);
      if (!res?.ok) throw new Error('CANCEL_FAILED');
      showRavenToast(
        ar
          ? 'تم تسجيل إلغاء الاشتراك. تبقى الميزات فعّالة حتى نهاية الفترة المدفوعة.'
          : 'Subscription canceled. Access stays active through the end of the paid period.',
        { type: 'info' }
      );
      await loadData();
    } catch {
      showRavenToast(ar ? 'تعذر إلغاء الاشتراك حالياً.' : 'Could not cancel subscription right now.', { type: 'error' });
    } finally {
      setBusyKey('');
    }
  };

  const statusText = (status) => {
    if (status === 'paid') return ar ? 'مدفوع' : 'Paid';
    if (status === 'pending' || status === 'confirming') return ar ? 'قيد التأكيد' : 'Confirming';
    if (status === 'expired') return ar ? 'منتهي' : 'Expired';
    if (status === 'failed') return ar ? 'فشل' : 'Failed';
    if (status === 'active') return ar ? 'نشط' : 'Active';
    if (status === 'canceled') return ar ? 'ملغى' : 'Canceled';
    return status;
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
                  <button type="button" className="profile-id-pill" onClick={() => copyValue('uid', user.id)} title={ar ? 'نسخ معرّف الحساب' : 'Copy user ID'}>
                    <code dir="ltr">{user.id}</code>
                    {copiedKey === 'uid' ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="profile-hero-actions">
            <button type="button" className="landing-primary-button" onClick={() => onNavigate('/plans')}>
              <CreditCard size={15} aria-hidden="true" />
              <span>{ar ? 'ترقية أو تجديد الخطة' : 'Upgrade / View Plans'}</span>
            </button>
          </div>
        </header>

        <div className="profile-stats-strip">
          <article className="panel profile-stat-card">
            <span className="profile-stat-label">{ar ? 'الخطة الحالية' : 'Current Plan'}</span>
            <strong className={`profile-stat-value is-${primaryPlanLabel.toLowerCase()}`}>{primaryPlanLabel}</strong>
          </article>
          <article className="panel profile-stat-card">
            <span className="profile-stat-label">{ar ? 'مقاعد السيرفرات المستخدمة' : 'Server Seats Used'}</span>
            <strong className="profile-stat-value" dir="ltr">
              {totalSeatsMax > 0 ? `${totalSeatsUsed} / ${totalSeatsMax}` : '0'}
            </strong>
          </article>
          <article className="panel profile-stat-card">
            <span className="profile-stat-label">{ar ? 'إجمالي الطلبات' : 'Total Orders'}</span>
            <strong className="profile-stat-value" dir="ltr">{orders.length}</strong>
          </article>
        </div>

        <section className="panel profile-card" aria-labelledby="profile-sub-title">
          <div className="profile-card-head">
            <div className="profile-card-title-row">
              <span className="profile-card-icon"><Shield size={18} aria-hidden="true" /></span>
              <div>
                <h2 id="profile-sub-title">{ar ? 'اشتراكاتي ومقاعد السيرفرات' : 'My Subscriptions & Server Seats'}</h2>
                <p>{ar ? 'اربط سيرفراتك، أو أهدِ مقعداً لصديق، أو ألغِ الاشتراك في أي وقت.' : 'Assign your servers, gift spare seats to friends, or cancel anytime.'}</p>
              </div>
            </div>
            <button type="button" className="profile-link-btn" onClick={() => void loadData()} disabled={loading}>
              <span>{loading ? (ar ? 'جارٍ التحديث…' : 'Loading…') : (ar ? 'تحديث' : 'Refresh')}</span>
            </button>
          </div>

          {loading ? (
            <p className="profile-empty-note">{ar ? 'جارٍ تحميل بيانات الاشتراك…' : 'Loading subscription data…'}</p>
          ) : subscriptions.length === 0 ? (
            <div className="profile-empty-state">
              <CreditCard size={24} aria-hidden="true" />
              <strong>{ar ? 'لا يوجد اشتراك مدفوع نشط حالياً' : 'No active paid subscription yet'}</strong>
              <p>{ar ? 'أنت على الخطة المجانية (Basic). اختر خطة Pro أو Max للاستفادة من الذكاء الاصطناعي والنسخ التلقائي وحماية عدة سيرفرات.' : 'You are currently on the free Basic plan. Upgrade to Pro or Max to unlock AI defense, auto-backups, and multi-server seats.'}</p>
              <button type="button" className="landing-primary-button" onClick={() => onNavigate('/plans')}>
                <span>{ar ? 'استعرض الخطط' : 'Browse Plans'}</span>
              </button>
            </div>
          ) : (
            <div className="profile-sub-list">
              {subscriptions.map((sub) => {
                const seats = Array.isArray(sub.argus_subscription_guilds)
                  ? sub.argus_subscription_guilds.filter((seat) => seat.gift_status === 'active' || seat.gift_status === 'pending_claim')
                  : [];
                const maxSeats = Number(sub.max_servers) || 1;
                const freeSeats = Math.max(0, maxSeats - seats.length);
                const daysLeft = getDaysRemaining(sub.expires_at);
                const expiringSoon = sub.status === 'active' && daysLeft !== null && daysLeft <= 7;
                const assignedIds = new Set(seats.map((seat) => seat.guild_id).filter(Boolean));
                const availableGuilds = guilds.filter((g) => !assignedIds.has(g.id));

                return (
                  <article className={`profile-sub-item is-${sub.plan}`} key={sub.id}>
                    <div className="profile-sub-item-head">
                      <div className="profile-sub-item-title">
                        <span className={`plans-tier-badge is-${sub.plan}`}>{sub.plan.toUpperCase()}</span>
                        <span className={`profile-status-pill is-${sub.status === 'active' ? 'active' : 'pending'}`}>
                          {sub.status === 'active' ? <CheckCircle2 size={12} aria-hidden="true" /> : <ShieldAlert size={12} aria-hidden="true" />}
                          <span>{statusText(sub.status)}</span>
                        </span>
                        <span className="profile-sub-cycle">
                          {sub.billing_cycle === 'yearly' ? (ar ? 'سنوي' : 'Yearly')
                            : sub.billing_cycle === 'monthly' ? (ar ? 'شهري' : 'Monthly')
                              : sub.billing_cycle}
                        </span>
                      </div>
                      <div className="profile-sub-expiry">
                        <CalendarClock size={14} aria-hidden="true" />
                        <span>
                          {sub.expires_at
                            ? (ar ? `ينتهي ${formatDate(sub.expires_at, ar)} (${daysLeft} يوم)` : `Expires ${formatDate(sub.expires_at, ar)} (${daysLeft}d left)`)
                            : (ar ? 'بدون تاريخ انتهاء' : 'No expiration')}
                        </span>
                      </div>
                    </div>

                    {expiringSoon && (
                      <div className="profile-expiring-alert">
                        <ShieldAlert size={14} aria-hidden="true" />
                        <span>{ar ? 'اشتراكك قارب على الانتهاء — جدده الآن حتى لا تتوقف الميزات المدفوعة.' : 'Your subscription expires soon — renew now to keep paid features active.'}</span>
                      </div>
                    )}

                    <div className="profile-seats-box">
                      <div className="profile-seats-head">
                        <strong>
                          <Server size={14} aria-hidden="true" />
                          <span>{ar ? `مقاعد السيرفرات (${seats.length}/${maxSeats})` : `Server Seats (${seats.length}/${maxSeats})`}</span>
                        </strong>
                        {sub.status === 'active' && freeSeats > 0 && (
                          <button
                            type="button"
                            className="profile-gift-btn"
                            disabled={busyKey === `gift:${sub.id}`}
                            onClick={() => void handleCreateGift(sub.id)}
                          >
                            <Gift size={13} aria-hidden="true" />
                            <span>{busyKey === `gift:${sub.id}` ? (ar ? 'جارٍ الإنشاء…' : 'Creating…') : (ar ? 'إهداء مقعد لصديق' : 'Gift Spare Seat')}</span>
                          </button>
                        )}
                      </div>

                      {generatedGift?.subId === sub.id && (
                        <div className="profile-gift-token-box">
                          <span>{ar ? 'كود هدية المقعد (صالح 24 ساعة · استخدام واحد):' : 'Gift seat token (valid 24h · single use):'}</span>
                          <code dir="ltr">{generatedGift.token}</code>
                          <button type="button" className="profile-id-pill" onClick={() => copyValue('gift', generatedGift.token)}>
                            {copiedKey === 'gift' ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                            <span>{copiedKey === 'gift' ? (ar ? 'تم النسخ' : 'Copied') : (ar ? 'نسخ' : 'Copy')}</span>
                          </button>
                        </div>
                      )}

                      {seats.length > 0 && (
                        <ul className="profile-seats-list">
                          {seats.map((seat) => (
                            <li key={seat.id} className="profile-seat-row">
                              <div className="profile-seat-info">
                                <span className="profile-seat-name">
                                  {seat.gift_status === 'pending_claim'
                                    ? (ar ? 'مقعد هدية (بانتظار التفعيل)' : 'Gift seat (pending claim)')
                                    : (guildMap.get(seat.guild_id) || seat.guild_id || (ar ? 'سيرفر غير معروف' : 'Unknown server'))}
                                </span>
                                {seat.guild_id && <code dir="ltr">{seat.guild_id}</code>}
                                {seat.gift_status === 'pending_claim' && seat.gift_token && (
                                  <button type="button" className="profile-id-pill" onClick={() => copyValue(`tok:${seat.id}`, seat.gift_token)}>
                                    <code dir="ltr">{seat.gift_token.slice(0, 10)}…</code>
                                    {copiedKey === `tok:${seat.id}` ? <Check size={11} /> : <Copy size={11} />}
                                  </button>
                                )}
                              </div>
                              <button
                                type="button"
                                className="profile-promo-remove"
                                disabled={busyKey === `remove:${seat.id}`}
                                onClick={() => void handleRemoveSeat(sub.id, seat.id)}
                                title={ar ? 'إزالة وتحرير المقعد' : 'Release seat'}
                              >
                                <X size={13} aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}

                      {sub.status === 'active' && freeSeats > 0 && availableGuilds.length > 0 && (
                        <div className="profile-assign-row">
                          <select
                            value={assignChoice[sub.id] || ''}
                            onChange={(e) => setAssignChoice((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                          >
                            <option value="">{ar ? 'اختر سيرفراً لربطه…' : 'Select a server to assign…'}</option>
                            {availableGuilds.map((g) => (
                              <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="landing-secondary-button"
                            disabled={!assignChoice[sub.id] || busyKey === `assign:${sub.id}`}
                            onClick={() => void handleAssignGuild(sub.id)}
                          >
                            <Plus size={14} aria-hidden="true" />
                            <span>{busyKey === `assign:${sub.id}` ? (ar ? 'جارٍ الربط…' : 'Assigning…') : (ar ? 'ربط السيرفر' : 'Assign')}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {sub.status === 'active' && (
                      <div className="profile-sub-footer">
                        <button
                          type="button"
                          className="profile-cancel-btn"
                          disabled={busyKey === `cancel:${sub.id}`}
                          onClick={() => void handleCancelSub(sub.id)}
                        >
                          <ShieldAlert size={14} aria-hidden="true" />
                          <span>{busyKey === `cancel:${sub.id}` ? (ar ? 'جارٍ الإلغاء…' : 'Canceling…') : (ar ? 'إلغاء الاشتراك' : 'Cancel Subscription')}</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="panel profile-card" aria-labelledby="profile-orders-title">
          <div className="profile-card-head">
            <div className="profile-card-title-row">
              <span className="profile-card-icon"><ReceiptText size={18} aria-hidden="true" /></span>
              <div>
                <h2 id="profile-orders-title">{ar ? 'سجل الطلبات والفواتير' : 'Order & Invoice History'}</h2>
                <p>{ar ? 'انسخ معرّف الطلب (Order ID) عند الحاجة للدعم أو طلب استرجاع خلال 14 يوماً.' : 'Copy any Order ID for billing support or a 14-day refund request.'}</p>
              </div>
            </div>
            <a
              className="profile-link-btn"
              href="/privacy/refunds"
              onClick={(event) => { event.preventDefault(); onNavigate('/privacy/refunds'); }}
            >
              <FileText size={14} aria-hidden="true" />
              <span>{ar ? 'سياسة الاسترجاع (14 يوماً)' : 'Refund Policy'}</span>
            </a>
          </div>

          {orders.length === 0 ? (
            <p className="profile-empty-note">{ar ? 'لا توجد طلبات دفع مسجّلة حتى الآن.' : 'No payment orders recorded yet.'}</p>
          ) : (
            <div className="profile-orders-table-wrap">
              <table className="profile-orders-table">
                <thead>
                  <tr>
                    <th>{ar ? 'رقم الطلب' : 'Order ID'}</th>
                    <th>{ar ? 'الخطة' : 'Plan'}</th>
                    <th>{ar ? 'المبلغ' : 'Amount'}</th>
                    <th>{ar ? 'الوسيلة' : 'Provider'}</th>
                    <th>{ar ? 'الحالة' : 'Status'}</th>
                    <th>{ar ? 'التاريخ' : 'Date'}</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <button
                          type="button"
                          className="profile-id-pill"
                          onClick={() => copyValue(`ord:${order.id}`, order.order_id)}
                          title={ar ? 'نسخ رقم الطلب' : 'Copy Order ID'}
                        >
                          <code dir="ltr">{order.order_id}</code>
                          {copiedKey === `ord:${order.id}` ? <Check size={11} /> : <Copy size={11} />}
                        </button>
                      </td>
                      <td>
                        <span className="profile-order-plan">{String(order.plan || '').toUpperCase()}</span>
                        <small> · {order.billing_cycle === 'yearly' ? (ar ? 'سنوي' : 'Yearly') : (ar ? 'شهري' : 'Monthly')}</small>
                      </td>
                      <td dir="ltr">${Number(order.amount_usd || 0).toFixed(2)}</td>
                      <td dir="ltr">{order.provider || '—'}</td>
                      <td>
                        <span className={`plans-receipt-status is-${order.status}`}>{statusText(order.status)}</span>
                      </td>
                      <td>{formatDate(order.created_at, ar)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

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

          <div className="profile-upcoming-list is-horizontal">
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
      </section>
    </main>
  );
}
