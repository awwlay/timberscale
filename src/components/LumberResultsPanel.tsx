import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Check,
  Download,
  BookmarkPlus,
  AlertCircle,
  RotateCcw,
  Pencil,
  ChevronUp,
} from 'lucide-react';
import type {
  FurnitureComponent,
  LumberAnalysisResponse,
  MaterialType,
} from '../types/lumber';
import type { Translations } from '../i18n/translations';
import {
  buildCsvReport,
  computeComponentVolume,
  computeLumberSummary,
  formatCuFt,
  formatNumber,
} from '../utils/lumberMath';

interface LumberResultsPanelProps {
  analysis: LumberAnalysisResponse | null;
  components: FurnitureComponent[];
  wastePercent: number;
  unitCount: number;
  isAnalyzing: boolean;
  error: string | null;
  onRetry: () => void;
  onUpdateComponent: (id: string, patch: Partial<FurnitureComponent>) => void;
  onAddComponent: () => void;
  onRemoveComponent: (id: string) => void;
  onSaveEstimate: () => void;
  isSavedRecently: boolean;
  t: Translations;
}

export function LumberResultsPanel({
  analysis,
  components,
  wastePercent,
  unitCount,
  isAnalyzing,
  error,
  onRetry,
  onUpdateComponent,
  onAddComponent,
  onRemoveComponent,
  onSaveEstimate,
  isSavedRecently,
  t,
}: LumberResultsPanelProps) {
  const [copied, setCopied] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const pendingOpenNewRef = useRef(false);
  const prevLengthRef = useRef(components.length);

  const tr = t.results;

  const SHAPE_PRESETS = [
    { label: t.shapes.presetStraight, value: 1.0 },
    { label: t.shapes.presetSculpted, value: 0.85 },
    { label: t.shapes.presetTurned, value: 0.785 },
    { label: t.shapes.presetCurved, value: 0.65 },
  ];

  const describeShapeFactor = (factor: number, material: MaterialType): string => {
    if (material === 'non_wood') return t.shapes.excluded;
    if (factor >= 0.96) return t.shapes.straight;
    if (factor >= 0.82) return t.shapes.sculpted;
    if (factor >= 0.72) return t.shapes.turned;
    return t.shapes.curved;
  };

  useEffect(() => {
    if (pendingOpenNewRef.current && components.length > prevLengthRef.current) {
      const newest = components[components.length - 1];
      if (newest) setEditingId(newest.id);
      pendingOpenNewRef.current = false;
    }
    prevLengthRef.current = components.length;
  }, [components]);

  if (isAnalyzing) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="h-4 w-48 bg-slate-200 rounded animate-pulse" />
          <div className="h-12 w-56 bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-72 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-3 gap-4 border-y border-slate-200 py-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-3 w-20 bg-slate-100 rounded animate-pulse" />
              <div className="h-6 w-24 bg-slate-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <div className="h-5 w-36 bg-slate-200 rounded animate-pulse" />
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="h-12 w-full bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col items-start gap-4">
        <div className="flex items-center gap-2.5 text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <h3 className="font-display text-base font-semibold">
            {tr.errorTitle}
          </h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{tr.tryAgain}</span>
        </button>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 flex flex-col justify-between min-h-[460px]">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {tr.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-lg leading-relaxed">
            {tr.emptyDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-slate-200 pt-6 mt-8">
          <div>
            <div className="font-mono text-xs font-medium text-slate-500">{tr.step1Code}</div>
            <div className="text-sm font-medium text-slate-900 mt-1">
              {tr.step1Title}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {tr.step1Desc}
            </p>
          </div>
          <div>
            <div className="font-mono text-xs font-medium text-slate-500">{tr.step2Code}</div>
            <div className="text-sm font-medium text-slate-900 mt-1">
              {tr.step2Title}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {tr.step2Desc}
            </p>
          </div>
          <div>
            <div className="font-mono text-xs font-medium text-slate-500">{tr.step3Code}</div>
            <div className="text-sm font-medium text-slate-900 mt-1">
              {tr.step3Title}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {tr.step3Desc}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const summary = computeLumberSummary(
    components,
    wastePercent,
    unitCount,
    analysis.speciesDensityLbsPerCuFt
  );

  const handleCopySummary = async () => {
    const lines = [
      `${analysis.furnitureType} (${unitCount})`,
      `${analysis.estimatedWoodSpecies}`,
      `${tr.totalRoughLabel(unitCount, wastePercent)}: ${formatCuFt(summary.roughCuFtTotal)} ft³ (${formatNumber(summary.boardFeetTotal, 1)} bd ft)`,
      `${tr.netWood}: ${formatCuFt(summary.netCuFtTotal)} ft³`,
      '',
      `${tr.cutListTitle}:`,
      ...components
        .filter((c) => c.included && c.materialType !== 'non_wood')
        .map((c) => {
          const m = computeComponentVolume(c, wastePercent);
          return `- ${c.name}: ${c.quantity} ${tr.pcs} @ ${formatNumber(c.lengthIn, 1)}" × ${formatNumber(c.widthIn, 1)}" × ${formatNumber(c.thicknessIn, 2)}" (${formatCuFt(m.roughCuFtWithWaste)} ft³)`;
        }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvReport(
      analysis.furnitureType,
      analysis.estimatedWoodSpecies,
      components,
      wastePercent,
      unitCount
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = analysis.furnitureType
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `${slug || 'furniture'}-lumber-cut-list.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const { heightIn, widthIn, depthIn } = analysis.overallDimensionsInches;
  const confidenceText =
    t.confidence[analysis.confidenceLevel] || t.confidence.medium;

  return (
    <div className="flex flex-col gap-6">
      {/* Primary Readout Panel */}
      <section
        aria-label="Lumber volume summary"
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{analysis.estimatedWoodSpecies}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatNumber(widthIn, 1)}&Prime; W × {formatNumber(depthIn, 1)}&Prime; D × {formatNumber(heightIn, 1)}&Prime; H
              </span>
              <span aria-hidden="true">·</span>
              <span>{confidenceText}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mt-1 text-balance">
              {analysis.furnitureType}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSaveEstimate}
              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{isSavedRecently ? tr.saved : tr.saveToLog}</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-700" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? tr.copied : tr.copy}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{tr.csv}</span>
            </button>
          </div>
        </div>

        {/* Hero Cubic Feet Display */}
        <div className="mt-6 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {tr.totalRoughLabel(unitCount, wastePercent)}
            </div>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className="font-mono tabular-nums text-4xl sm:text-5xl font-semibold tracking-tight text-green-900">
                {formatCuFt(summary.roughCuFtTotal)}
              </span>
              <span className="font-display text-lg font-medium text-slate-600">
                {tr.cubicFeetUnit}
              </span>
            </div>
            {unitCount > 1 && (
              <div className="font-mono tabular-nums text-xs text-slate-500 mt-1">
                {formatCuFt(summary.roughCuFtPerUnit)} {tr.perUnitSuffix}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-6 sm:gap-8 sm:border-l sm:border-slate-200 sm:pl-8">
            <div>
              <div className="text-xs text-slate-500">{tr.boardFeet}</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-slate-900 mt-0.5">
                {formatNumber(summary.boardFeetTotal, 1)}
                <span className="text-xs font-normal text-slate-500 ml-1">{tr.bdFtUnit}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{tr.netWood}</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-slate-900 mt-0.5">
                {formatCuFt(summary.netCuFtTotal)}
                <span className="text-xs font-normal text-slate-500 ml-1">{tr.cuFtUnit}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{tr.estWeight}</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-slate-900 mt-0.5">
                {formatNumber(summary.estimatedWeightLbs, 1)}
                <span className="text-xs font-normal text-slate-500 ml-1">{tr.lbsUnit}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Construction & Assumption Notes */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
          <div>
            <span className="font-medium text-slate-800">{tr.constructionLabel} </span>
            {analysis.styleAndConstruction}
          </div>
          <div>
            <span className="font-medium text-slate-800">{tr.calibrationLabel} </span>
            {analysis.measurementNotes}
          </div>
        </div>
      </section>

      {/* Streamlined Component Cut List */}
      <section
        id="cut-list"
        aria-label={tr.cutListTitle}
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              {tr.cutListTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tr.cutListSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              pendingOpenNewRef.current = true;
              onAddComponent();
            }}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{tr.addPart}</span>
          </button>
        </div>

        {/* Column Header */}
        <div className="hidden sm:grid sm:grid-cols-[28px_1fr_auto_96px_64px] gap-4 px-6 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500">
          <div>{tr.colUse}</div>
          <div>{tr.colComponent}</div>
          <div className="text-right">{tr.colSize}</div>
          <div className="text-right">{tr.colRough}</div>
          <div className="text-right">{tr.colEdit}</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-100">
          {components.length === 0 && (
            <div className="px-6 py-8 text-center text-sm text-slate-500">
              {tr.noComponents}
            </div>
          )}

          {components.map((item) => {
            const metrics = computeComponentVolume(item, wastePercent);
            const isExcluded = !item.included || item.materialType === 'non_wood';
            const isEditing = editingId === item.id;
            const sharePercent =
              !isExcluded && summary.roughCuFtPerUnit > 0
                ? Math.round((metrics.roughCuFtWithWaste / summary.roughCuFtPerUnit) * 100)
                : 0;

            return (
              <div
                key={item.id}
                className={`transition-colors ${
                  isExcluded ? 'bg-slate-50/50 text-slate-400' : 'bg-white text-slate-900'
                }`}
              >
                {/* Compact Scannable Summary Row */}
                <div className="px-5 sm:px-6 py-3 grid grid-cols-[24px_1fr_auto] sm:grid-cols-[28px_1fr_auto_96px_64px] items-center gap-x-3 sm:gap-x-4 gap-y-1.5">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={item.included && item.materialType !== 'non_wood'}
                      disabled={item.materialType === 'non_wood'}
                      onChange={(e) => onUpdateComponent(item.id, { included: e.target.checked })}
                      aria-label={item.name}
                      className="h-4 w-4 rounded border-slate-300 text-green-800 focus:ring-green-800 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : item.id)}
                    className="text-left min-w-0 cursor-pointer group"
                  >
                    <div className="text-sm font-medium truncate group-hover:text-green-900 transition-colors">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      <span>{t.materials[item.materialType]}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{describeShapeFactor(item.shapeFactor, item.materialType)}</span>
                      {!isExcluded && sharePercent > 0 && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono tabular-nums">
                            {sharePercent}% {tr.ofWood}
                          </span>
                        </>
                      )}
                    </div>
                  </button>

                  {/* Mobile right-aligned volume + edit */}
                  <div className="sm:hidden text-right">
                    <div className="font-mono tabular-nums text-sm font-semibold">
                      {isExcluded ? '—' : `${formatCuFt(metrics.roughCuFtWithWaste)} ft³`}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : item.id)}
                      className="text-xs text-green-800 font-medium mt-0.5 cursor-pointer"
                    >
                      {isEditing ? tr.close : tr.edit}
                    </button>
                  </div>

                  {/* Mobile dimension sub-line */}
                  <div className="col-span-3 sm:hidden pl-9 font-mono tabular-nums text-xs text-slate-500">
                    {item.quantity} {tr.pcs} · {formatNumber(item.lengthIn, 1)}&Prime; × {formatNumber(item.widthIn, 2)}&Prime; × {formatNumber(item.thicknessIn, 2)}&Prime;
                  </div>

                  {/* Desktop Blank Size */}
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : item.id)}
                    className="hidden sm:block text-right font-mono tabular-nums text-xs text-slate-700 hover:text-green-900 cursor-pointer whitespace-nowrap"
                  >
                    <span className="font-semibold text-slate-900">{item.quantity}</span>
                    <span className="text-slate-400 mx-1">×</span>
                    <span>
                      {formatNumber(item.lengthIn, 1)}&Prime; × {formatNumber(item.widthIn, 2)}&Prime; × {formatNumber(item.thicknessIn, 2)}&Prime;
                    </span>
                  </button>

                  {/* Desktop Rough Volume */}
                  <div className="hidden sm:block text-right">
                    <div className="font-mono tabular-nums text-sm font-medium">
                      {isExcluded ? '—' : formatCuFt(metrics.roughCuFtWithWaste)}
                    </div>
                    {!isExcluded && (
                      <div className="font-mono tabular-nums text-[11px] text-slate-400">
                        {formatCuFt(metrics.netCuFtTotal)} {tr.netLabel}
                      </div>
                    )}
                  </div>

                  {/* Desktop Actions */}
                  <div className="hidden sm:flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : item.id)}
                      aria-label={isEditing ? tr.close : tr.edit}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        isEditing
                          ? 'bg-slate-200 text-slate-900'
                          : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {isEditing ? <ChevronUp className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === item.id) setEditingId(null);
                        onRemoveComponent(item.id);
                      }}
                      aria-label={tr.removePart}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Inline Row Editor */}
                {isEditing && (
                  <div className="bg-slate-50 border-t border-slate-200 px-5 sm:px-6 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldName}
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => onUpdateComponent(item.id, { name: e.target.value })}
                          className="w-full text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldMaterial}
                        </label>
                        <select
                          value={item.materialType}
                          onChange={(e) => {
                            const mat = e.target.value as MaterialType;
                            onUpdateComponent(item.id, {
                              materialType: mat,
                              included: mat !== 'non_wood',
                              shapeFactor: mat === 'non_wood' ? 0 : item.shapeFactor || 1,
                            });
                          }}
                          className="w-full text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800 cursor-pointer"
                        >
                          {(Object.keys(t.materials) as MaterialType[]).map((key) => (
                            <option key={key} value={key}>
                              {t.materials[key]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldShape}
                        </label>
                        <select
                          disabled={item.materialType === 'non_wood'}
                          value={
                            SHAPE_PRESETS.some((p) => Math.abs(p.value - item.shapeFactor) < 0.02)
                              ? SHAPE_PRESETS.find((p) => Math.abs(p.value - item.shapeFactor) < 0.02)!.value
                              : 'custom'
                          }
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (Number.isFinite(val)) {
                              onUpdateComponent(item.id, { shapeFactor: val });
                            }
                          }}
                          className="w-full text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800 cursor-pointer disabled:opacity-50"
                        >
                          {SHAPE_PRESETS.map((preset) => (
                            <option key={preset.value} value={preset.value}>
                              {preset.label}
                            </option>
                          ))}
                          {!SHAPE_PRESETS.some((p) => Math.abs(p.value - item.shapeFactor) < 0.02) && (
                            <option value="custom">
                              {tr.customShape(Math.round(item.shapeFactor * 100))}
                            </option>
                          )}
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldQty}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={item.quantity}
                          onChange={(e) =>
                            onUpdateComponent(item.id, {
                              quantity: Math.max(0, parseInt(e.target.value, 10) || 0),
                            })
                          }
                          className="w-full font-mono tabular-nums text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldLength}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.25}
                          value={item.lengthIn}
                          onChange={(e) =>
                            onUpdateComponent(item.id, {
                              lengthIn: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-full font-mono tabular-nums text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldWidth}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.125}
                          value={item.widthIn}
                          onChange={(e) =>
                            onUpdateComponent(item.id, {
                              widthIn: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-full font-mono tabular-nums text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          {tr.fieldThickness}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.125}
                          value={item.thicknessIn}
                          onChange={(e) =>
                            onUpdateComponent(item.id, {
                              thicknessIn: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-full font-mono tabular-nums text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-green-800"
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80">
                      <span className="text-xs text-slate-500">
                        {item.notes || tr.defaultNote}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            onRemoveComponent(item.id);
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          {tr.removePart}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          {tr.done}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Totals */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="font-medium text-slate-900">
            {tr.perChairTotals(summary.includedPartsCount)}
          </div>
          <div className="flex items-center gap-5 font-mono tabular-nums">
            <span className="text-slate-500">
              {formatCuFt(summary.netCuFtPerUnit)} ft&sup3; {tr.netLabel}
            </span>
            <span className="text-slate-500">
              {formatNumber(summary.boardFeetPerUnit, 1)} bd ft
            </span>
            <span className="text-green-900 font-semibold text-sm">
              {formatCuFt(summary.roughCuFtPerUnit)} ft&sup3; {tr.roughWord}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
