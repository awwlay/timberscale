/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { TopBar } from './components/TopBar';
import { PhotoInputPanel } from './components/PhotoInputPanel';
import { LumberResultsPanel } from './components/LumberResultsPanel';
import { MethodologySection } from './components/MethodologySection';
import { SavedLogSection } from './components/SavedLogSection';
import { imageUrlToDataUrl, type SampleChair } from './components/SampleChairs';
import { TRANSLATIONS, type Language } from './i18n/translations';
import type {
  FurnitureComponent,
  LumberAnalysisResponse,
  SavedEstimate,
} from './types/lumber';
import { computeLumberSummary } from './utils/lumberMath';

const STORAGE_KEY = 'timberscale_saved_log_v1';
const LANG_STORAGE_KEY = 'timberscale_lang_v1';

async function fileToOptimizedDataUrl(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read uploaded image.'));
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      if (img.width <= maxDim && img.height <= maxDim && file.size < 2_500_000) {
        resolve({ dataUrl: rawDataUrl, mimeType: file.type || 'image/jpeg' });
        return;
      }
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl: rawDataUrl, mimeType: file.type || 'image/jpeg' });
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const optimized = canvas.toDataURL('image/jpeg', 0.88);
      resolve({ dataUrl: optimized, mimeType: 'image/jpeg' });
    };
    img.onerror = () => {
      resolve({ dataUrl: rawDataUrl, mimeType: file.type || 'image/jpeg' });
    };
    img.src = rawDataUrl;
  });
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'my' || stored === 'en') return stored;
    } catch {
      // Ignore storage read error
    }
    return 'en';
  });

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage write error
    }
  }, [language]);

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [imageLabel, setImageLabel] = useState<string | null>(null);

  const [referenceHeightIn, setReferenceHeightIn] = useState<string>('');
  const [wastePercent, setWastePercent] = useState<number>(20);
  const [unitCount, setUnitCount] = useState<number>(1);
  const [userNotes, setUserNotes] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<LumberAnalysisResponse | null>(null);
  const [components, setComponents] = useState<FurnitureComponent[]>([]);
  const [savedRecently, setSavedRecently] = useState<boolean>(false);

  const [savedLog, setSavedLog] = useState<SavedEstimate[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLog));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedLog]);

  const runEstimation = useCallback(
    async (
      dataUrl: string,
      mimeType: string,
      heightOverride?: number,
      notesOverride?: string,
      langOverride?: Language
    ) => {
      setIsAnalyzing(true);
      setError(null);
      setSavedRecently(false);

      try {
        const parsedHeight =
          typeof heightOverride === 'number'
            ? heightOverride
            : parseFloat(referenceHeightIn);
        const refHeight =
          Number.isFinite(parsedHeight) && parsedHeight > 4 ? parsedHeight : undefined;

        const res = await fetch('/api/estimate-lumber', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType,
            referenceHeightInches: refHeight,
            userNotes: notesOverride !== undefined ? notesOverride : userNotes,
            language: langOverride ?? language,
          }),
        });

        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error || `Request failed (${res.status})`);
        }

        const data = payload as LumberAnalysisResponse;
        setAnalysis(data);
        setComponents(
          (data.components || []).map((part) => ({
            ...part,
            id: makeId(),
            included: part.materialType !== 'non_wood',
          }))
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Unable to analyze furniture photo.';
        setError(message);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [referenceHeightIn, userNotes, language]
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      try {
        const { dataUrl, mimeType } = await fileToOptimizedDataUrl(file);
        setImageDataUrl(dataUrl);
        setImageMimeType(mimeType);
        setImageLabel(file.name);
        await runEstimation(dataUrl, mimeType);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load image file.');
      }
    },
    [runEstimation]
  );

  const handleSampleSelected = useCallback(
    async (sample: SampleChair) => {
      try {
        const { dataUrl, mimeType } = await imageUrlToDataUrl(sample.imageUrl);
        setImageDataUrl(dataUrl);
        setImageMimeType(mimeType);
        setImageLabel(sample.label);
        setReferenceHeightIn(sample.defaultHeightIn.toString());
        await runEstimation(dataUrl, mimeType, sample.defaultHeightIn);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load sample image.');
      }
    },
    [runEstimation]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleFileSelected(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileSelected]);

  const handleApplyProportionalScale = (newHeightIn: number) => {
    if (!analysis || analysis.overallDimensionsInches.heightIn <= 0) return;
    const ratio = newHeightIn / analysis.overallDimensionsInches.heightIn;
    if (!Number.isFinite(ratio) || ratio <= 0) return;

    setAnalysis((prev) =>
      prev
        ? {
            ...prev,
            overallDimensionsInches: {
              heightIn: Number((prev.overallDimensionsInches.heightIn * ratio).toFixed(1)),
              widthIn: Number((prev.overallDimensionsInches.widthIn * ratio).toFixed(1)),
              depthIn: Number((prev.overallDimensionsInches.depthIn * ratio).toFixed(1)),
            },
          }
        : prev
    );

    setComponents((prev) =>
      prev.map((part) => ({
        ...part,
        lengthIn: Number((part.lengthIn * ratio).toFixed(2)),
        widthIn: Number((part.widthIn * ratio).toFixed(2)),
        thicknessIn: Number((part.thicknessIn * ratio).toFixed(2)),
      }))
    );
  };

  const handleUpdateComponent = (id: string, patch: Partial<FurnitureComponent>) => {
    setComponents((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
    setSavedRecently(false);
  };

  const handleAddComponent = () => {
    setComponents((prev) => [
      ...prev,
      {
        id: makeId(),
        name: t.results.customPartName,
        quantity: 1,
        lengthIn: 16,
        widthIn: 2,
        thicknessIn: 1,
        materialType: 'solid_lumber',
        shapeFactor: 1,
        included: true,
        notes: t.results.customPartNote,
      },
    ]);
    setSavedRecently(false);
  };

  const handleRemoveComponent = (id: string) => {
    setComponents((prev) => prev.filter((item) => item.id !== id));
    setSavedRecently(false);
  };

  const handleSaveEstimate = () => {
    if (!analysis || !imageDataUrl) return;
    const summary = computeLumberSummary(
      components,
      wastePercent,
      unitCount,
      analysis.speciesDensityLbsPerCuFt
    );
    const entry: SavedEstimate = {
      id: makeId(),
      createdAt: new Date().toISOString(),
      thumbnailDataUrl: imageDataUrl,
      furnitureType: analysis.furnitureType,
      estimatedWoodSpecies: analysis.estimatedWoodSpecies,
      unitCount,
      wastePercent,
      totalRoughCuFt: summary.roughCuFtTotal,
      totalNetCuFt: summary.netCuFtTotal,
      totalBoardFeet: summary.boardFeetTotal,
      overallDimensionsInches: analysis.overallDimensionsInches,
    };
    setSavedLog((prev) => [entry, ...prev].slice(0, 20));
    setSavedRecently(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        onUploadClick={() => fileInputRef.current?.click()}
        savedCount={savedLog.length}
        t={t.nav}
      />

      <main id="estimator" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {/* Focused Workspace Header + Language Toggle */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-snug">
              {t.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              {t.hero.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg self-start shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('my')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'my'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              မြန်မာ
            </button>
          </div>
        </div>

        {/* Main 2-Column Estimator Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <PhotoInputPanel
              imageDataUrl={imageDataUrl}
              imageLabel={imageLabel}
              isAnalyzing={isAnalyzing}
              referenceHeightIn={referenceHeightIn}
              wastePercent={wastePercent}
              unitCount={unitCount}
              userNotes={userNotes}
              hasResults={Boolean(analysis)}
              onFileSelected={(file) => void handleFileSelected(file)}
              onSampleSelected={(sample) => void handleSampleSelected(sample)}
              onReferenceHeightChange={setReferenceHeightIn}
              onApplyProportionalScale={handleApplyProportionalScale}
              onWastePercentChange={setWastePercent}
              onUnitCountChange={setUnitCount}
              onUserNotesChange={setUserNotes}
              onAnalyzeClick={() => {
                if (imageDataUrl) {
                  void runEstimation(imageDataUrl, imageMimeType);
                }
              }}
              fileInputRef={fileInputRef}
              t={t.photoPanel}
              sampleLabels={t.samples}
            />
          </div>

          <div className="lg:col-span-7">
            <LumberResultsPanel
              analysis={analysis}
              components={components}
              wastePercent={wastePercent}
              unitCount={unitCount}
              isAnalyzing={isAnalyzing}
              error={error}
              onRetry={() => {
                if (imageDataUrl) {
                  void runEstimation(imageDataUrl, imageMimeType);
                }
              }}
              onUpdateComponent={handleUpdateComponent}
              onAddComponent={handleAddComponent}
              onRemoveComponent={handleRemoveComponent}
              onSaveEstimate={handleSaveEstimate}
              isSavedRecently={savedRecently}
              t={t}
            />
          </div>
        </div>

        <MethodologySection t={t.methodology} />

        <SavedLogSection
          items={savedLog}
          onRemoveItem={(id) => setSavedLog((prev) => prev.filter((item) => item.id !== id))}
          onClearAll={() => setSavedLog([])}
          t={t.savedLog}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>{t.footer.brand}</span>
          <span className="font-mono tabular-nums">{t.footer.formula}</span>
        </div>
      </footer>
    </div>
  );
}
