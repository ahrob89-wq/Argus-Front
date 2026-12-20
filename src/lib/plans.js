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
    limits: {
      backupStorageMb: 5,
      channelExceptions: 10,
      blockedWords: 60,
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
          'مساحة نسخ احتياطي 5 MB (تكفي عشرات النسخ) + ملخص الفروقات',
          'فحص الروابط الأساسي + 10 قنوات مستثناة',
          'فلتر الكلمات: 60 كلمة (تشمل الـ 30 كلمة الجاهزة)',
          'مكافحة التخريب الأساسية + Soft Lockdown',
          'الاحتفاظ بسجل الأحداث لمدة 7 أيام · سيرفر واحد'
        ]
      },
      en: {
        name: 'Basic',
        badge: 'Free',
        tagline: 'Essential, reliable protection for small and growing communities.',
        period: 'Free forever',
        cta: 'Start Free',
        highlights: [
          '5 MB backup storage + basic Backup Diff summary',
          'Core link scanning + 10 channel exceptions',
          'Word Guard: 60 blocked words (includes 30 preset words)',
          'Core Anti-Nuke defense + Soft Lockdown',
          '7-day event log retention · 1 server'
        ]
      }
    }
  },
  pro: {
    id: 'pro',
    priceUsd: '$4.99',
    popular: true,
    limits: {
      backupStorageMb: 25,
      channelExceptions: 30,
      blockedWords: 250,
      aiChecksPerDay: 500,
      retentionDays: 30,
      bundleServers: 1
    },
    copy: {
      ar: {
        name: 'Pro',
        badge: 'الأكثر اختياراً',
        tagline: 'حماية ذكية بحدود موسعة، عزل متقدم، وذكاء اصطناعي.',
        period: 'شهرياً / للسيرفر',
        cta: 'الترقية إلى Pro',
        highlights: [
          'مساحة نسخ احتياطي 25 MB + Backup Diff كامل + استعادة جزئية',
          'فك اختصارات الروابط + كشف النطاقات المزيفة + 30 قناة مستثناة',
          'فلتر الكلمات: 250 كلمة + تحليل AI (500 فحص/يوم)',
          'العزل الذكي (Quarantine) + إغلاق Soft / Medium / Hard + حماية الغارات والتحقق',
          'سجل أحداث 30 يوماً + بطاقة argus-logs التفاعلية'
        ]
      },
      en: {
        name: 'Pro',
        badge: 'Most Popular',
        tagline: 'Smart defense with expanded limits, Quarantine, and AI filtering.',
        period: 'per month / server',
        cta: 'Upgrade to Pro',
        highlights: [
          '25 MB backup storage + full Backup Diff + Partial Restore',
          'Redirect Unshortener + Typosquatting guard + 30 channel exceptions',
          'Word Guard: 250 words + Gemini AI (500 checks/day)',
          'Quarantine Mode + Soft / Medium / Hard Lockdown + full Raid & Verification',
          '30-day event retention + interactive argus-logs chart'
        ]
      }
    }
  },
  max: {
    id: 'max',
    priceUsd: '$11.99',
    bundle: true,
    limits: {
      backupStorageMb: 100,
      channelExceptions: null,
      blockedWords: null,
      aiChecksPerDay: null,
      retentionDays: 90,
      bundleServers: 3
    },
    copy: {
      ar: {
        name: 'Max',
        badge: 'حزمة 3 سيرفرات',
        tagline: 'كل الميزات مفتوحة بلا حدود مع حزمة تغطي حتى 3 خوادم.',
        period: 'شهرياً / حتى 3 سيرفرات',
        cta: 'اختر Max',
        highlights: [
          'تفعيل البوت على حتى 3 سيرفرات بنفس الاشتراك (Bundle)',
          'مساحة نسخ احتياطي 100 MB + نسخ تلقائي مجدول (يومي/أسبوعي)',
          'قنوات مستثناة وكلمات محظورة غير محدودة + AI غير محدود بأولوية',
          'حدود Anti-Nuke مخصصة + تتبع متقدم بدرجات خطورة مخصصة',
          'سجل أحداث 90 يوماً + تصدير التقارير (CSV / JSON)'
        ]
      },
      en: {
        name: 'Max',
        badge: '3-Server Bundle',
        tagline: 'Everything unlocked with unlimited AI and a 3-server license bundle.',
        period: 'per month / up to 3 servers',
        cta: 'Choose Max',
        highlights: [
          'Multi-Server Bundle: activate on up to 3 servers under one plan',
          '100 MB backup storage + scheduled auto-backups (daily/weekly)',
          'Unlimited channel exceptions, blocked words & priority Gemini AI',
          'Custom Anti-Nuke thresholds + advanced entropy & risk scoring',
          '90-day event retention + CSV / JSON report exports'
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
      basic: { ar: 'فحص أساسي · 10 قنوات', en: 'Core scan · 10 channels' },
      pro: { ar: 'فك الاختصارات + Typosquatting · 30 قناة', en: 'Unshortener + Typosquatting · 30 channels' },
      max: { ar: 'كامل + قنوات غير محدودة', en: 'Full suite · Unlimited channels' }
    }
  },
  {
    key: 'wordGuard',
    ar: 'فلتر الكلمات + الذكاء الاصطناعي (AI)',
    en: 'Word Guard & Gemini AI',
    values: {
      basic: { ar: '60 كلمة (تشمل القائمة الجاهزة)', en: '60 words (incl. preset list)' },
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
      pro: { ar: 'سيرفر واحد', en: '1 server' },
      max: { ar: 'حتى 3 سيرفرات', en: 'Up to 3 servers' }
    }
  }
];
