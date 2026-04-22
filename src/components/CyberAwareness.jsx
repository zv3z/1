import React, { useState, useEffect } from 'react';
import { Lightbulb, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function CyberAwareness() {
  const { language } = useLanguage();
  const [currentTip, setCurrentTip] = useState(0);

  const tips = {
    en: [
      "Always verify the sender's DMARC policy. A missing record is a high-risk indicator.",
      "Check the Shannon Entropy of unfamiliar domains. DGA domains typically score above 4.0.",
      "Use Error Level Analysis (ELA) to detect manipulated metadata in seemingly benign images.",
      "Never click suspicious redirects (%2F, %3D) without sanitizing the URL first."
    ],
    ar: [
      "تحقق دائماً من سياسة DMARC للمرسل. غياب السجل يعد مؤشراً عالي الخطورة.",
      "افحص إنتروبيا شانون للنطاقات غير المألوفة. النطاقات الخبيثة (DGA) تسجل عادة أعلى من 4.0.",
      "استخدم تحليل مستوى الخطأ (ELA) لاكتشاف البيانات الوصفية المتلاعب بها في الصور.",
      "لا تنقر أبداً على عمليات إعادة التوجيه المشبوهة (%2F, %3D) دون تنظيف الرابط أولاً."
    ]
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips[language].length);
    }, 10000); // Rotate every 10 seconds
    return () => clearInterval(interval);
  }, [language]);

  return (
    <div style={{ backgroundColor: 'rgba(0, 240, 255, 0.05)', border: '1px solid var(--neon-blue)', borderRadius: '4px', padding: '10px 15px', display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
      <div style={{ backgroundColor: 'var(--neon-blue)', color: 'var(--bg-deep-black)', padding: '5px', borderRadius: '50%' }}>
        <Lightbulb size={16} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-blue)', textTransform: 'uppercase', marginBottom: '3px' }}>
          {language === 'ar' ? 'نصيحة أمنية ذكية' : 'Smart Cyber Alert'}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-main)' }}>
          {tips[language][currentTip]}
        </div>
      </div>
      <ChevronRight size={16} className="text-muted" style={{ opacity: 0.5 }} />
    </div>
  );
}
