import { useEffect } from 'react';
import { Shield, Sparkles, X, Users, AlertTriangle, Lock, Eye, CheckCircle2 } from 'lucide-react';

export default function RavenGuideModal({ isOpen, onClose, language = 'en', context = 'overview' }) {
  const isArabic = language === 'ar';

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="raven-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="raven-dialog-title">
      <div className="raven-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="raven-modal-close"
          onClick={onClose}
          aria-label={isArabic ? 'إغلاق الدليل' : 'Close guide'}
        >
          <X size={18} />
        </button>

        <div className="raven-modal-header">
          <div className="raven-avatar-frame">
            <img src="/argus-mascot.jpg" alt="Argus the Raven" className="raven-avatar-img" />
            <span className="raven-avatar-glow" />
          </div>
          <div className="raven-header-text">
            <div className="raven-badge">
              <Sparkles size={13} />
              <span>{isArabic ? 'المساعد الذكي' : 'Argus Overseer'}</span>
            </div>
            <h2 id="raven-dialog-title" className="raven-modal-title">
              {isArabic ? 'أنا أرغوس، عين سيرفرك التي لا تنام' : 'I am Argus, your server’s watchful eye'}
            </h2>
            <p className="raven-modal-subtitle">
              {isArabic
                ? 'لا تقلق إذا كانت بعض الأرقام أو المصطلحات غير مألوفة، إليك شرح مباشر وبسيط لما تراه الآن:'
                : 'Unsure what these metrics mean? Here is a straightforward breakdown of what I am monitoring:'}
            </p>
          </div>
        </div>

        <div className="raven-modal-body">
          {context === 'overview' && (
            <div className="raven-guide-grid">
              <div className="raven-guide-card">
                <div className="raven-card-icon green">
                  <Shield size={20} />
                </div>
                <div>
                  <h4>{isArabic ? 'حالة الحماية (Protection)' : 'Protection Status'}</h4>
                  <p>
                    {isArabic
                      ? 'تعني أن دفاعات مكافحة التخريب (Anti-Nuke) ونظام التدقيق مفعلة. طالما تراها خضراء، فسيرفرك محمي من الحذف الجماعي للرتب أو القنوات.'
                      : 'Indicates active Anti-Nuke defenses. As long as it is green, mass deletions or unauthorized role wipes will be instantly blocked.'}
                  </p>
                </div>
              </div>

              <div className="raven-guide-card">
                <div className="raven-card-icon amber">
                  <Users size={20} />
                </div>
                <div>
                  <h4>{isArabic ? 'الأعضاء قيد المتابعة (Tracked)' : 'Tracked Members'}</h4>
                  <p>
                    {isArabic
                      ? 'حسابات جديدة أو انضمامات مريبة أراقب تصرفاتها مؤقتاً. إذا رأيت الرقم (0) فهذا ممتاز ويعني أن كل من دخل السيرفر مؤخراً طبيعي وآمن.'
                      : 'Newly joined accounts with suspicious signals being monitored. Seeing 0 is great—it means recent joins look healthy.'}
                  </p>
                </div>
              </div>

              <div className="raven-guide-card">
                <div className="raven-card-icon red">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h4>{isArabic ? 'تنبيهات اليوم (Alerts)' : 'Security Alerts'}</h4>
                  <p>
                    {isArabic
                      ? 'أي محاولة مشبوهة تم التصدي لها خلال آخر 24 ساعة. الرقم (0) هنا علامة أمان تامة، وليس خللاً!'
                      : 'Any high-risk incident flagged in the last 24h. A count of 0 is total peace of mind, not a missing metric!'}
                  </p>
                </div>
              </div>

              <div className="raven-guide-card">
                <div className="raven-card-icon blue">
                  <Lock size={20} />
                </div>
                <div>
                  <h4>{isArabic ? 'زر الإغلاق الطارئ (Lockdown)' : 'Emergency Lockdown'}</h4>
                  <p>
                    {isArabic
                      ? 'في حال تعرض السيرفر لهجوم سبام أو غارة مفاجئة، يمكنك تفعيل وضع الإغلاق فوراً من لوحة التحكم لإيقاف إرسال الرسائل والدعوات مؤقتاً.'
                      : 'If your server experiences a raid, you can trigger Lockdown to temporarily freeze invites and channel permissions.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="raven-tip-box">
            <span className="raven-tip-icon">🦅</span>
            <div>
              <strong>{isArabic ? 'نصيحة الحارس أرغوس:' : 'Argus Tip:'}</strong>
              <p>
                {isArabic
                  ? 'لا تحتاج لتغيير أي إعدادات يومياً؛ تم ضبطي مسبقاً لحراسة مجتمعك بهدوء ودون إزعاجك إلا عند وجود خطر حقيقي.'
                  : 'You do not need to tweak settings daily; I am pre-configured to quietly guard your community and alert you only when real threats arise.'}
              </p>
            </div>
          </div>
        </div>

        <div className="raven-modal-footer">
          <button type="button" className="raven-dismiss-btn" onClick={onClose}>
            <CheckCircle2 size={16} />
            <span>{isArabic ? 'فهمت، شكراً لك يا أرغوس' : 'Understood, thank you Argus'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
