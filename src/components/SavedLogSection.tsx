import { Trash2 } from 'lucide-react';
import type { SavedEstimate } from '../types/lumber';
import type { Translations } from '../i18n/translations';
import { formatCuFt, formatNumber } from '../utils/lumberMath';

interface SavedLogSectionProps {
  items: SavedEstimate[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  t: Translations['savedLog'];
}

export function SavedLogSection({ items, onRemoveItem, onClearAll, t }: SavedLogSectionProps) {
  const totalProjectCuFt = items.reduce((sum, item) => sum + item.totalRoughCuFt, 0);
  const totalProjectBdFt = items.reduce((sum, item) => sum + item.totalBoardFeet, 0);

  return (
    <section id="saved-log" className="border-t border-slate-200 pt-12 mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {t.title}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {t.subtitle}
          </p>
        </div>
        {items.length > 0 && (
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-xs text-slate-500">{t.combinedTotal}</div>
              <div className="font-mono tabular-nums text-base font-semibold text-green-900">
                {formatCuFt(totalProjectCuFt)} ft&sup3; · {formatNumber(totalProjectBdFt, 1)} bd ft
              </div>
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-white transition-colors cursor-pointer"
            >
              {t.clearLog}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-slate-800">{t.emptyTitle}</p>
          <p className="text-xs text-slate-500 mt-1">
            {t.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500">
                  <th className="py-2.5 pl-6 pr-3">{t.colFurniture}</th>
                  <th className="py-2.5 px-3">{t.colSpecies}</th>
                  <th className="py-2.5 px-3 text-right">{t.colUnits}</th>
                  <th className="py-2.5 px-3 text-right">{t.colWaste}</th>
                  <th className="py-2.5 px-3 text-right">{t.colNet}</th>
                  <th className="py-2.5 px-3 text-right">{t.colRough}</th>
                  <th className="py-2.5 px-3 text-right">{t.colBoardFeet}</th>
                  <th className="py-2.5 pl-3 pr-5 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-6 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-8 rounded bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                          <img
                            src={item.thumbnailDataUrl}
                            alt={item.furnitureType}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{item.furnitureType}</div>
                          <div className="text-xs text-slate-500 font-mono tabular-nums">
                            {formatNumber(item.overallDimensionsInches.widthIn, 0)}&Prime; × {formatNumber(item.overallDimensionsInches.depthIn, 0)}&Prime; × {formatNumber(item.overallDimensionsInches.heightIn, 0)}&Prime;
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      {item.estimatedWoodSpecies}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700">
                      {item.unitCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-600">
                      +{item.wastePercent}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700">
                      {formatCuFt(item.totalNetCuFt)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-semibold text-green-900">
                      {formatCuFt(item.totalRoughCuFt)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700">
                      {formatNumber(item.totalBoardFeet, 1)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.furnitureType} from log`}
                        className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
