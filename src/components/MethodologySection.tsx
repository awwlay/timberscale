import type { Translations } from '../i18n/translations';

interface MethodologySectionProps {
  t: Translations['methodology'];
}

export function MethodologySection({ t }: MethodologySectionProps) {
  return (
    <section
      id="methodology"
      className="border-t border-slate-200 pt-12 mt-12"
    >
      <div className="max-w-2xl">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          {t.title}
        </h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="font-mono text-xs text-slate-500">{t.card1Index}</div>
          <h3 className="font-display text-sm font-semibold text-slate-900 mt-1">
            {t.card1Title}
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {t.card1Desc}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="font-mono text-xs text-slate-500">{t.card2Index}</div>
          <h3 className="font-display text-sm font-semibold text-slate-900 mt-1">
            {t.card2Title}
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {t.card2Desc}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="font-mono text-xs text-slate-500">{t.card3Index}</div>
          <h3 className="font-display text-sm font-semibold text-slate-900 mt-1">
            {t.card3Title}
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {t.card3Desc}
          </p>
        </div>
      </div>
    </section>
  );
}
