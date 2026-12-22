import { useState, useRef, type DragEvent, type ChangeEvent } from 'react';
import { Upload, RefreshCw, Ruler, Minus, Plus, Image as ImageIcon } from 'lucide-react';
import { SAMPLE_CHAIRS, type SampleChair } from './SampleChairs';
import type { Translations } from '../i18n/translations';

interface PhotoInputPanelProps {
  imageDataUrl: string | null;
  imageLabel: string | null;
  isAnalyzing: boolean;
  referenceHeightIn: string;
  wastePercent: number;
  unitCount: number;
  userNotes: string;
  hasResults: boolean;
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SampleChair) => void;
  onReferenceHeightChange: (val: string) => void;
  onApplyProportionalScale: (newHeightIn: number) => void;
  onWastePercentChange: (val: number) => void;
  onUnitCountChange: (val: number) => void;
  onUserNotesChange: (val: string) => void;
  onAnalyzeClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  t: Translations['photoPanel'];
  sampleLabels: Translations['samples'];
}

const WASTE_PRESETS = [10, 15, 20, 30];

export function PhotoInputPanel({
  imageDataUrl,
  imageLabel,
  isAnalyzing,
  referenceHeightIn,
  wastePercent,
  unitCount,
  userNotes,
  hasResults,
  onFileSelected,
  onSampleSelected,
  onReferenceHeightChange,
  onApplyProportionalScale,
  onWastePercentChange,
  onUnitCountChange,
  onUserNotesChange,
  onAnalyzeClick,
  fileInputRef,
  t,
  sampleLabels,
}: PhotoInputPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);
  const customInputId = useRef(`waste-${Math.random().toString(36).slice(2, 7)}`).current;

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImgLoadError(false);
      onFileSelected(file);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgLoadError(false);
      onFileSelected(file);
      e.target.value = '';
    }
  };

  const parsedHeight = parseFloat(referenceHeightIn);
  const canScaleHeight = hasResults && Number.isFinite(parsedHeight) && parsedHeight > 4 && parsedHeight < 150;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            {t.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.subtitle}
          </p>
        </div>
        {imageDataUrl && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-medium text-slate-700 hover:text-slate-900 px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.replacePhoto}
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        onChange={handleFileChange}
        className="sr-only"
        aria-label={t.title}
      />

      {/* Upload / Preview Frame */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => {
          if (!imageDataUrl) fileInputRef.current?.click();
        }}
        role={imageDataUrl ? undefined : 'button'}
        tabIndex={imageDataUrl ? undefined : 0}
        onKeyDown={(e) => {
          if (!imageDataUrl && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`relative rounded-lg overflow-hidden border transition-colors ${
          imageDataUrl
            ? 'border-slate-200 bg-slate-100'
            : isDragging
              ? 'border-green-800 bg-green-50/40 cursor-pointer border-dashed'
              : 'border-slate-300 hover:border-slate-400 bg-slate-50 cursor-pointer border-dashed'
        }`}
      >
        <div className="aspect-[4/3] w-full flex items-center justify-center">
          {imageDataUrl && !imgLoadError ? (
            <img
              src={imageDataUrl}
              alt={imageLabel || t.photoLoaded}
              referrerPolicy="no-referrer"
              onError={() => setImgLoadError(true)}
              className="w-full h-full object-contain bg-slate-100"
            />
          ) : imageDataUrl && imgLoadError ? (
            <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-500">
              <ImageIcon className="w-8 h-8 text-slate-400" />
              <span className="text-sm font-medium text-slate-700">
                {imageLabel || t.photoLoaded}
              </span>
              <span className="text-xs text-slate-500">{t.previewUnavailable}</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center px-6 py-10 max-w-sm">
              <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 mb-3">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-900">
                {t.dropPrompt}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {t.dropHint}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sample Presets */}
      <div className="pt-1">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-medium text-slate-600">
            {t.samplePrompt}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {SAMPLE_CHAIRS.map((sample) => {
            const localized = sampleLabels[sample.id] || {
              label: sample.label,
              subtitle: sample.subtitle,
            };
            const isSelected = imageLabel === sample.label || imageLabel === localized.label;
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  setImgLoadError(false);
                  onSampleSelected(sample);
                }}
                className={`group text-left rounded-lg border p-1.5 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 ${
                  isSelected
                    ? 'border-green-800 bg-green-50/40'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="aspect-[4/3] w-full rounded overflow-hidden bg-slate-100 mb-1.5">
                  <img
                    src={sample.imageUrl}
                    alt={localized.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-150"
                  />
                </div>
                <div className="px-0.5">
                  <div className="text-xs font-medium text-slate-900 truncate">
                    {localized.label}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {localized.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Calibration & Quantity Controls */}
      <div className="border-t border-slate-200 pt-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Reference Overall Height */}
          <div>
            <label
              htmlFor="reference-height-input"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5"
            >
              <Ruler className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">{t.knownHeightLabel}</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="reference-height-input"
                type="number"
                min={6}
                max={120}
                step={0.5}
                placeholder={t.knownHeightPlaceholder}
                value={referenceHeightIn}
                onChange={(e) => onReferenceHeightChange(e.target.value)}
                className="w-full font-mono tabular-nums text-sm px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-green-800"
              />
              {canScaleHeight && (
                <button
                  type="button"
                  onClick={() => onApplyProportionalScale(parsedHeight)}
                  className="px-2.5 py-2 text-xs font-medium text-green-900 bg-green-50 border border-green-200 hover:bg-green-100 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  title={t.scaleTitle}
                >
                  {t.scaleButton}
                </button>
              )}
            </div>
          </div>

          {/* Quantity of Chairs */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.quantityLabel}
            </span>
            <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => onUnitCountChange(Math.max(1, unitCount - 1))}
                className="px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={1}
                max={100}
                aria-label={t.quantityLabel}
                value={unitCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  onUnitCountChange(Number.isFinite(val) && val >= 1 ? Math.min(100, val) : 1);
                }}
                className="w-full text-center font-mono tabular-nums text-sm py-2 text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => onUnitCountChange(Math.min(100, unitCount + 1))}
                className="px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Waste & Milling Allowance */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor={customInputId} className="text-xs font-medium text-slate-700">
              {t.wasteLabel}
            </label>
            <span className="font-mono tabular-nums text-xs text-slate-500">
              +{wastePercent}% {t.roughStockSuffix}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex-1 grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {WASTE_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onWastePercentChange(pct)}
                  className={`py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    wastePercent === pct
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
            <div className="w-20 relative">
              <input
                id={customInputId}
                type="number"
                min={0}
                max={60}
                value={wastePercent}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onWastePercentChange(Number.isFinite(val) ? Math.max(0, Math.min(60, val)) : 0);
                }}
                className="w-full font-mono tabular-nums text-xs px-2.5 py-2 pr-5 border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-green-800"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                %
              </span>
            </div>
          </div>
        </div>

        {/* Optional Notes */}
        <div>
          <label htmlFor="construction-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
            {t.notesLabel}
          </label>
          <input
            id="construction-notes"
            type="text"
            placeholder={t.notesPlaceholder}
            value={userNotes}
            onChange={(e) => onUserNotesChange(e.target.value)}
            className="w-full text-sm px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-green-800"
          />
        </div>

        {/* Primary Analyze Action */}
        <button
          type="button"
          disabled={!imageDataUrl || isAnalyzing}
          onClick={onAnalyzeClick}
          className="w-full py-2.5 px-4 bg-green-800 hover:bg-green-900 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2"
        >
          <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>
            {isAnalyzing
              ? t.analyzingBtn
              : hasResults
                ? t.reEstimateBtn
                : t.calculateBtn}
          </span>
        </button>
      </div>
    </div>
  );
}
