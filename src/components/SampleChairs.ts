import windsorImg from '../assets/images/sample_windsor_chair_1794584311619.jpg';
import midcenturyImg from '../assets/images/sample_midcentury_chair_1794584311700.jpg';
import shakerImg from '../assets/images/sample_shaker_chair_1794584311606.jpg';

export interface SampleChair {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  defaultHeightIn: number;
}

export const SAMPLE_CHAIRS: SampleChair[] = [
  {
    id: 'windsor',
    label: 'Windsor Oak Chair',
    subtitle: 'Spindle back · Saddle seat',
    imageUrl: windsorImg,
    defaultHeightIn: 36,
  },
  {
    id: 'midcentury',
    label: 'Mid-Century Walnut',
    subtitle: 'Tapered legs · Curved crest',
    imageUrl: midcenturyImg,
    defaultHeightIn: 31.5,
  },
  {
    id: 'shaker',
    label: 'Shaker Ladder-Back',
    subtitle: 'Cherry frame · Rush seat',
    imageUrl: shakerImg,
    defaultHeightIn: 40,
  },
];

export async function imageUrlToDataUrl(url: string): Promise<{ dataUrl: string; mimeType: string }> {
  const response = await fetch(url);
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve({ dataUrl: reader.result, mimeType });
      } else {
        reject(new Error('Failed to encode sample image.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read sample image blob.'));
    reader.readAsDataURL(blob);
  });
}
