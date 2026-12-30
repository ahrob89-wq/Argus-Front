export const PLAN_IDS = ['basic', 'pro', 'max'];

export function resolvePlanTier(rawPlan) {
  if (rawPlan === 'max') return 'max';
  if (rawPlan === 'pro' || rawPlan === 'paid') return 'pro';
  return 'basic';
}

export const PLAN_CATALOG = {
  basic: {
    id: 'basic',
    priceUsd: '$0',
    priceNumber: 0,
    yearlyPriceUsd: '$0',
    yearlyPriceNumber: 0,
    yearlyFullPriceUsd: '$0',
    limits: {
      backupStorageMb: 5,
      channelExceptions: 5,
      blockedWords: 40,
      aiChecksPerDay: 0,
      retentionDays: 7,
      bundleServers: 1
    },
    copy: {
      ar: {
        name: 'Basic',
        badge: 'مجانية',
        tagline: 'حماية أساسية متكاملة للسيرفرات الصغيرة والمتوسطة.',
        period: 'مجاناً للأبد',
        cta: 'ابدأ مجاناً',
        highlights: [
          'نسخ احتياطي 5 ميجابايت',
          '5 قنوات مستثناة',
          '40 كلمة في الفلتر',
          'قفل خفيف للسيرفر',
          'سجل 7 أيام',
          'سيرفر واحد'
        ]
      },
      en: {
        name: 'Basic',
        badge: 'Free',
        tagline: 'Essential protection for small servers.',
        period: 'Free forever',
        cta: 'Start Free',
        highlights: [
          '5 MB backups',
          '5 channel exceptions',
          '40 blocked words',
          'Soft Lockdown',
          '7-day logs',
          '1 server'
        ]
      }
    }
  },
  pro: {
    id: 'pro',
    priceUsd: '$2.99',
    priceNumber: 2.99,
    yearlyPriceUsd: '$21.49',
    yearlyPriceNumber: 21.49,
    yearlyFullPriceUsd: '$35.88',
    yearlyMonthlyEquivalent: '$1.79',
    popular: true,
    limits: {
      backupStorageMb: 25,
      channelExceptions: 30,
      blockedWords: 250,
      aiChecksPerDay: 500,
      retentionDays: 30,
      bundleServers: 2
    },
    copy: {
      ar: {
        name: 'Pro',
        badge: 'الأكثر اختياراً',
        tagline: 'حماية ذكية مع AI وعزل متقدم.',
        period: 'شهرياً / سيرفرين',
        cta: 'اختر Pro',
        highlights: [
          'حتى سيرفرين',
          'نسخ 25 ميجابايت + استعادة جزئية',
          '30 قناة مستثناة',
          '250 كلمة + 500 فحص ذكي يومياً',
          'عزل + إغلاق كامل',
          'سجل 30 يوماً'
        ]
      },
      en: {
        name: 'Pro',
        badge: 'Most Popular',
        tagline: 'Smart defense with AI & Quarantine.',
        period: 'mo / 2 servers',
        cta: 'Choose Pro',
        highlights: [
          'Up to 2 servers',
          '25 MB + Partial Restore',
          '30 channel exceptions',
          '250 words + AI (500/day)',
          'Quarantine + Full Lockdown',
          '30-day logs'
        ]
      }
    }
  },
  max: {
    id: 'max',
    priceUsd: '$7.99',
    priceNumber: 7.99,
    yearlyPriceUsd: '$57.49',
    yearlyPriceNumber: 57.49,
    yearlyFullPriceUsd: '$95.88',
    yearlyMonthlyEquivalent: '$4.79',
    bundle: true,
    limits: {
      backupStorageMb: 100,
      channelExceptions: null,
      blockedWords: null,
      aiChecksPerDay: null,
      retentionDays: 90,
      bundleServers: 5
    },
    copy: {
      ar: {
        name: 'Max',
        badge: 'حزمة 5 سيرفرات',
        tagline: 'كل الميزات مفتوحة بلا حدود.',
        period: 'شهرياً / 5 سيرفرات',
        cta: 'اختر Max',
        highlights: [
          'حتى 5 سيرفرات',
          'نسخ 100 ميجابايت + نسخ تلقائي',
          'قنوات غير محدودة',
          'كلمات وفحص ذكي بلا حدود',
          'حدود حماية مخصصة ضد التخريب',
          'سجل 90 يوماً + تصدير'
        ]
      },
      en: {
        name: 'Max',
        badge: '5-Server Bundle',
        tagline: 'Everything unlocked without limits.',
        period: 'mo / 5 servers',
        cta: 'Choose Max',
        highlights: [
          'Up to 5 servers',
          '100 MB + Auto-Backups',
          'Unlimited channels',
          'Unlimited words & AI',
          'Custom Anti-Nuke limits',
          '90-day logs + export'
        ]
      }
    }
  }
};

export function getPlanInfo(planId, language = 'en') {
  const tier = resolvePlanTier(planId);
  const entry = PLAN_CATALOG[tier];
  const lang = language === 'ar' ? 'ar' : 'en';
  return {
    ...entry,
    ...entry.copy[lang]
  };
}

export const PLAN_COMPARISON_ROWS = [
  {
    key: 'backupStorage',
    ar: 'مساحة النسخ الاحتياطي (عادل لكل الأحجام)',
    en: 'Backup Storage Quota (Fair for all sizes)',
    values: {
      basic: { ar: '5 MB + ملخص الفروقات', en: '5 MB + Diff summary' },
      pro: { ar: '25 MB + Diff كامل + استعادة جزئية', en: '25 MB + Full Diff & Partial Restore' },
      max: { ar: '100 MB + نسخ تلقائي مجدول', en: '100 MB + Scheduled Auto-Backups' }
    }
  },
  {
    key: 'linkSecurity',
    ar: 'أمان الروابط والقنوات المستثناة',
    en: 'Link Security & Channel Exceptions',
    values: {
      basic: { ar: 'فحص أساسي · 5 قنوات', en: 'Core scan · 5 channels' },
      pro: { ar: 'فك الاختصارات + Typosquatting · 30 قناة', en: 'Unshortener + Typosquatting · 30 channels' },
      max: { ar: 'كامل + قنوات غير محدودة', en: 'Full suite · Unlimited channels' }
    }
  },
  {
    key: 'wordGuard',
    ar: 'فلتر الكلمات + الذكاء الاصطناعي (AI)',
    en: 'Word Guard & Gemini AI',
    values: {
      basic: { ar: '40 كلمة (تشمل القائمة الجاهزة)', en: '40 words (incl. preset list)' },
      pro: { ar: '250 كلمة + 500 فحص AI/يوم', en: '250 words + 500 AI checks/day' },
      max: { ar: 'كلمات غير محدودة + AI غير محدود', en: 'Unlimited words + Unlimited AI' }
    }
  },
  {
    key: 'antiNuke',
    ar: 'مكافحة التخريب والإغلاق (Lockdown)',
    en: 'Anti-Nuke & Lockdown Levels',
    values: {
      basic: { ar: 'حماية أساسية + Soft Lockdown', en: 'Core defense + Soft Lockdown' },
      pro: { ar: 'Quarantine Mode + Soft / Medium / Hard', en: 'Quarantine Mode + Soft / Medium / Hard' },
      max: { ar: 'حدود مخصصة + استثناءات مفتوحة', en: 'Custom thresholds + unlimited whitelist' }
    }
  },
  {
    key: 'raidVerify',
    ar: 'حماية الغارات والتحقق',
    en: 'Raid Defense & Verification',
    values: {
      basic: { ar: 'أساسي', en: 'Basic' },
      pro: { ar: 'مفتوح بالكامل', en: 'Fully unlocked' },
      max: { ar: 'مفتوح بالكامل', en: 'Fully unlocked' }
    }
  },
  {
    key: 'logsRetention',
    ar: 'السجلات والتحليلات',
    en: 'Logs & Analytics Retention',
    values: {
      basic: { ar: '7 أيام', en: '7 days' },
      pro: { ar: '30 يوماً + argus-logs التفاعلية', en: '30 days + interactive argus-logs' },
      max: { ar: '90 يوماً + تصدير CSV / JSON', en: '90 days + CSV / JSON export' }
    }
  },
  {
    key: 'bundle',
    ar: 'عدد السيرفرات المشمولة (Bundle)',
    en: 'Included Servers (Bundle)',
    values: {
      basic: { ar: 'سيرفر واحد', en: '1 server' },
      pro: { ar: 'حتى سيرفرين (2)', en: 'Up to 2 servers' },
      max: { ar: 'حتى 5 سيرفرات', en: 'Up to 5 servers' }
    }
  }
];

export const DURATION_OPTIONS = [
  { id: '7d', days: 7, ar: '7 أيام (تجربة)', en: '7 days (Trial)' },
  { id: '1m', days: 30, ar: 'شهر واحد (30 يوماً)', en: '1 month (30 days)' },
  { id: '6m', days: 180, ar: 'نصف سنة (6 أشهر)', en: '6 months (Half year)' },
  { id: '1y', days: 365, ar: 'سنة كاملة (365 يوماً)', en: '1 full year (365 days)' },
  { id: 'lifetime', days: null, ar: 'دائم (مدى الحياة)', en: 'Lifetime (No expiry)' }
];

const PROMO_CODES_KEY = 'argus-promo-codes-v1';
const GUILD_OVERRIDES_KEY = 'argus-guild-plan-overrides-v1';

const DEFAULT_PROMO_CODES = [
  {
    id: 'default-creator-30',
    code: 'ARGUS30',
    mode: 'creator',
    creatorName: 'Argus Partner',
    discountPercent: 30,
    targetPlan: 'both',
    durationId: '1m',
    maxUses: 100,
    usedCount: 0,
    active: true,
    createdAt: '2026-12-20T00:00:00.000Z'
  }
];

export function computeExpiryFromDuration(durationId) {
  const entry = DURATION_OPTIONS.find((item) => item.id === durationId);
  if (!entry || !entry.days) return null;
  return new Date(Date.now() + entry.days * 86400 * 1000).toISOString();
}

export function generateRandomPromoCode(targetPlan = 'pro') {
  const prefix = targetPlan === 'max' ? 'MAX' : targetPlan === 'pro' ? 'PRO' : 'GIFT';
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const chunk = (len) => Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `ARGUS-${prefix}-${chunk(4)}-${chunk(4)}`;
}

export function readPromoCodes() {
  try {
    const raw = window.localStorage.getItem(PROMO_CODES_KEY);
    if (!raw) return DEFAULT_PROMO_CODES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PROMO_CODES;
  } catch {
    return DEFAULT_PROMO_CODES;
  }
}

export function savePromoCodes(codes) {
  try {
    window.localStorage.setItem(PROMO_CODES_KEY, JSON.stringify(codes));
  } catch {
    // Ignore storage quota errors in preview mode.
  }
}

export function findPromoCode(rawInput) {
  const normalized = String(rawInput || '').trim().toUpperCase();
  if (!normalized) return null;
  const list = readPromoCodes();
  return list.find((item) => item.code.toUpperCase() === normalized) || null;
}

export function readGuildPlanOverrides() {
  try {
    const raw = window.localStorage.getItem(GUILD_OVERRIDES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getEffectiveGuildPlan(guildId, backendPlan = 'basic') {
  if (!guildId) return { tier: resolvePlanTier(backendPlan), expiresAt: null, durationId: null, source: 'server' };
  const overrides = readGuildPlanOverrides();
  const entry = overrides[String(guildId)];
  if (entry && PLAN_IDS.includes(entry.tier)) {
    if (entry.expiresAt && new Date(entry.expiresAt).getTime() <= Date.now()) {
      return { tier: 'basic', expiresAt: entry.expiresAt, durationId: entry.durationId, expired: true, source: 'expired' };
    }
    return { tier: entry.tier, expiresAt: entry.expiresAt || null, durationId: entry.durationId || 'lifetime', source: entry.source || 'admin' };
  }
  return { tier: resolvePlanTier(backendPlan), expiresAt: null, durationId: null, source: 'server' };
}

export function setGuildPlanOverride(guildId, tier, durationId = 'lifetime', source = 'admin') {
  if (!guildId || !PLAN_IDS.includes(tier)) return null;
  const overrides = readGuildPlanOverrides();
  const nextEntry = {
    tier,
    durationId,
    expiresAt: tier === 'basic' ? null : computeExpiryFromDuration(durationId),
    source,
    updatedAt: new Date().toISOString()
  };
  const next = { ...overrides, [String(guildId)]: nextEntry };
  try {
    window.localStorage.setItem(GUILD_OVERRIDES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors.
  }
  return nextEntry;
}

export function redeemPromoCodeForGuild(rawInput, guildId, preferredPlan = null) {
  const normalized = String(rawInput || '').trim().toUpperCase();
  const list = readPromoCodes();
  const index = list.findIndex((item) => item.code.toUpperCase() === normalized);
  if (index === -1) return { ok: false, error: 'NOT_FOUND' };
  const promo = list[index];
  if (!promo.active) return { ok: false, error: 'INACTIVE' };
  if (promo.maxUses && promo.usedCount >= promo.maxUses) return { ok: false, error: 'EXHAUSTED' };

  const targetTier = promo.targetPlan === 'both'
    ? (preferredPlan === 'max' ? 'max' : 'pro')
    : resolvePlanTier(promo.targetPlan);

  if (promo.discountPercent < 100) {
    return { ok: true, type: 'discount', promo, targetTier };
  }

  if (!guildId) return { ok: false, error: 'NO_GUILD' };
  const updated = [...list];
  updated[index] = { ...promo, usedCount: (promo.usedCount || 0) + 1 };
  savePromoCodes(updated);
  const override = setGuildPlanOverride(guildId, targetTier, promo.durationId || '1m', `code:${promo.code}`);
  return { ok: true, type: 'activated', promo: updated[index], targetTier, override };
}
