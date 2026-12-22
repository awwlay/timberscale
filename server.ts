import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LUMBER_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    furnitureType: {
      type: Type.STRING,
      description: 'Specific furniture type and style, e.g., Windsor Spindle-Back Dining Chair.',
    },
    styleAndConstruction: {
      type: Type.STRING,
      description: 'Brief 1-2 sentence description of joinery, construction style, and wooden vs non-wooden parts.',
    },
    estimatedWoodSpecies: {
      type: Type.STRING,
      description: 'Most likely wood species visible, e.g., White Oak, American Black Walnut, Cherry, Beech.',
    },
    speciesDensityLbsPerCuFt: {
      type: Type.NUMBER,
      description: 'Typical kiln-dried density of the estimated wood species in lbs per cubic foot (e.g., 47 for White Oak, 38 for Black Walnut, 35 for Cherry, 45 for Hard Maple).',
    },
    overallDimensionsInches: {
      type: Type.OBJECT,
      properties: {
        heightIn: { type: Type.NUMBER, description: 'Estimated overall height in inches.' },
        widthIn: { type: Type.NUMBER, description: 'Estimated overall width in inches.' },
        depthIn: { type: Type.NUMBER, description: 'Estimated overall depth in inches.' },
      },
      required: ['heightIn', 'widthIn', 'depthIn'],
    },
    confidenceLevel: {
      type: Type.STRING,
      description: 'One of: high, medium, low.',
    },
    measurementNotes: {
      type: Type.STRING,
      description: 'Key dimensional assumptions used (e.g., standard 18-inch dining seat height) and any non-wood exclusions.',
    },
    components: {
      type: Type.ARRAY,
      description: 'Complete itemized cut list of every structural and visible component of the furniture piece.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Component name, e.g., Front Legs, Rear Posts, Saddle Seat Blank, Back Spindles, Side Stretchers.',
          },
          quantity: {
            type: Type.INTEGER,
            description: 'Number of identical pieces of this component in a single unit.',
          },
          lengthIn: {
            type: Type.NUMBER,
            description: 'Finished/rough blank length in inches.',
          },
          widthIn: {
            type: Type.NUMBER,
            description: 'Finished/rough blank width in inches.',
          },
          thicknessIn: {
            type: Type.NUMBER,
            description: 'Finished/rough blank thickness in inches.',
          },
          materialType: {
            type: Type.STRING,
            description: 'One of: solid_lumber, plywood_sheet, non_wood.',
          },
          shapeFactor: {
            type: Type.NUMBER,
            description: 'Ratio of actual net wood volume to rectangular blank volume (0.5 to 1.0). Use 1.0 for straight rectangular rails/aprons, 0.785 for cylindrical turned legs/spindles, 0.85 for sculpted seats or tapered legs, 0.65 for steam-bent curved crest rails, 0.0 for non_wood.',
          },
          notes: {
            type: Type.STRING,
            description: 'Short fabrication note (e.g., Turned 1.5 in diameter, Tapered toward floor, Woven rush seat excluded).',
          },
        },
        required: [
          'name',
          'quantity',
          'lengthIn',
          'widthIn',
          'thicknessIn',
          'materialType',
          'shapeFactor',
          'notes',
        ],
      },
    },
  },
  required: [
    'furnitureType',
    'styleAndConstruction',
    'estimatedWoodSpecies',
    'speciesDensityLbsPerCuFt',
    'overallDimensionsInches',
    'confidenceLevel',
    'measurementNotes',
    'components',
  ],
};

function extractCleanErrorMessage(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; message?: string };
  let status = typeof errObj?.status === 'number' && errObj.status >= 400 ? errObj.status : 500;
  let message = errObj?.message || 'Failed to analyze furniture photo.';

  if (typeof message === 'string' && message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
      if (typeof parsed?.error?.code === 'number' && parsed.error.code >= 400) {
        status = parsed.error.code;
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }

  return { status, message };
}

async function generateWithRetry(
  ai: ReturnType<typeof getAiClient>,
  params: Parameters<ReturnType<typeof getAiClient>['models']['generateContent']>[0],
  maxAttempts = 3
) {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err: unknown) {
      lastErr = err;
      const { status } = extractCleanErrorMessage(err);
      const isTransient = status === 503 || status === 429;
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.post('/api/estimate-lumber', async (req, res) => {
    try {
      const { imageBase64, mimeType, referenceHeightInches, userNotes, language } = req.body ?? {};
      const isBurmese = language === 'my';

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({
          error: isBurmese
            ? 'ဓာတ်ပုံဒေတာ မတွေ့ပါ။ ပရိဘောဂဓာတ်ပုံတစ်ပုံ တင်ပေးပါ။'
            : 'Missing image data. Please upload a furniture photo.',
        });
        return;
      }

      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const resolvedMime = typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/jpeg';

      const heightContext =
        typeof referenceHeightInches === 'number' && referenceHeightInches > 0
          ? `The user measured the actual overall height of this furniture piece as ${referenceHeightInches} inches. Scale all estimated part dimensions accurately to match this overall height.`
          : `No physical height was provided. Use standard furniture ergonomics for calibration (for example, a standard dining chair has a seat height around 17.5–18.5 inches and overall height around 31–38 inches unless visibly taller or shorter).`;

      const extraNotes =
        typeof userNotes === 'string' && userNotes.trim().length > 0
          ? `Additional context from the user: "${userNotes.trim()}".`
          : '';

      const languageDirective = isBurmese
        ? 'IMPORTANT LANGUAGE REQUIREMENT: Write all descriptive text fields (furnitureType, styleAndConstruction, estimatedWoodSpecies, measurementNotes, and each component name and notes) in natural Burmese (Myanmar Unicode script). Keep enum fields (materialType: "solid_lumber" | "plywood_sheet" | "non_wood", confidenceLevel: "high" | "medium" | "low") strictly in English.'
        : '';

      const prompt = [
        'Analyze this photo of a piece of furniture (likely a dining chair or similar wooden furniture) as a master furniture maker and lumber estimator.',
        'Deconstruct the piece into every individual wooden (and non-wooden, if upholstered/rush/metal) component needed to build it.',
        heightContext,
        extraNotes,
        'For each component, provide the rectangular lumber blank dimensions (lengthIn, widthIn, thicknessIn in inches) required before shaping/turning, the exact quantity per piece of furniture, materialType ("solid_lumber", "plywood_sheet", or "non_wood"), and a realistic shapeFactor (e.g., 0.785 for round turned legs/spindles, 0.85 for tapered legs or sculpted saddle seats, 0.65 for strongly curved crest rails/steam-bent bows, 1.0 for straight rails/aprons, 0.0 for non-wood seats/cushions).',
        'Be realistic and thorough: do not forget stretchers, seat rails/aprons, corner blocks, spindles, crest rails, or back posts. Ensure dimensions are physically realistic for solid hardwood furniture.',
        languageDirective,
      ]
        .filter(Boolean)
        .join(' ');

      const ai = getAiClient();
      const response = await generateWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: resolvedMime,
                data: cleanBase64,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          systemInstruction:
            'You are a precision woodworking estimator and master cabinetmaker. Always return accurate, physically grounded lumber cut-list estimates in valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: LUMBER_RESPONSE_SCHEMA,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty response received from vision analysis.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const { status, message } = extractCleanErrorMessage(err);
      console.error('Lumber estimation error:', err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TimberScale server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
