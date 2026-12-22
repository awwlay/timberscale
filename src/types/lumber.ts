export type MaterialType = 'solid_lumber' | 'plywood_sheet' | 'non_wood';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface FurnitureComponent {
  id: string;
  name: string;
  quantity: number;
  lengthIn: number;
  widthIn: number;
  thicknessIn: number;
  materialType: MaterialType;
  shapeFactor: number;
  included: boolean;
  notes: string;
}

export interface OverallDimensions {
  heightIn: number;
  widthIn: number;
  depthIn: number;
}

export interface LumberAnalysisResponse {
  furnitureType: string;
  styleAndConstruction: string;
  estimatedWoodSpecies: string;
  speciesDensityLbsPerCuFt: number;
  overallDimensionsInches: OverallDimensions;
  confidenceLevel: ConfidenceLevel;
  measurementNotes: string;
  components: Omit<FurnitureComponent, 'id' | 'included'>[];
}

export interface SavedEstimate {
  id: string;
  createdAt: string;
  thumbnailDataUrl: string;
  furnitureType: string;
  estimatedWoodSpecies: string;
  unitCount: number;
  wastePercent: number;
  totalRoughCuFt: number;
  totalNetCuFt: number;
  totalBoardFeet: number;
  overallDimensionsInches: OverallDimensions;
}
