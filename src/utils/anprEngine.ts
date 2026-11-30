/**
 * ANPR and Computer Vision Engine Simulation Utility
 * Handles Plate Detection, OCR Extraction, Environmental Distortion Degradation & String Matching.
 */

export const INDIAN_VRN_REGEX = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/;

/**
 * Standard Levenshtein Distance implementation for string fuzzy matching
 */
export function calculateLevenshteinDistance(a: string, b: string): number {
  const cleanA = a.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanB = b.toUpperCase().replace(/[^A-Z0-9]/g, '');

  const matrix: number[][] = [];

  for (let i = 0; i <= cleanB.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= cleanA.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= cleanB.length; i++) {
    for (let j = 1; j <= cleanA.length; j++) {
      if (cleanB.charAt(i - 1) === cleanA.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1 // deletion
          )
        );
      }
    }
  }

  return matrix[cleanB.length][cleanA.length];
}

/**
 * Calculates string similarity percentage (0 - 100%)
 */
export function calculateStringSimilarity(a: string, b: string): number {
  const cleanA = a.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanB = b.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const maxLen = Math.max(cleanA.length, cleanB.length);
  if (maxLen === 0) return 100;
  const distance = calculateLevenshteinDistance(cleanA, cleanB);
  return Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100));
}

export interface EnvironmentalPreset {
  name: string;
  description: string;
  confidenceModifier: number;
  contrastReduction: number;
  noiseLevel: number;
  blurLevel: number;
  brightness: number;
  typicalDistortions: string;
}

export const ENVIRONMENTAL_PRESETS: Record<string, EnvironmentalPreset> = {
  'Clear Daylight': {
    name: 'Clear Daylight',
    description: 'Optimal solar illumination, clean HSRP reflective plate, standard angle.',
    confidenceModifier: 1.0,
    contrastReduction: 0,
    noiseLevel: 0,
    blurLevel: 0,
    brightness: 100,
    typicalDistortions: 'None - pristine high optical contrast'
  },
  'Night / Low Light': {
    name: 'Night / Low Light',
    description: 'Infrared strobe illumination active, slight shadow gradient on bumper.',
    confidenceModifier: 0.90,
    contrastReduction: 15,
    noiseLevel: 10,
    blurLevel: 1,
    brightness: 70,
    typicalDistortions: 'Minor edge softening under IR illumination'
  },
  'Heavy Rain & Mud': {
    name: 'Heavy Rain & Mud',
    description: 'Water droplets on camera lens, road spray and mud splatter on lower digits.',
    confidenceModifier: 0.66,
    contrastReduction: 35,
    noiseLevel: 25,
    blurLevel: 3,
    brightness: 85,
    typicalDistortions: 'Confusion on B->8, 0->O, 1->I'
  },
  'Dense Fog & Dirty Plate': {
    name: 'Dense Fog & Dirty Plate',
    description: 'Severe winter smog/fog scattering light; plate crusted with highway dust.',
    confidenceModifier: 0.44,
    contrastReduction: 60,
    noiseLevel: 45,
    blurLevel: 6,
    brightness: 75,
    typicalDistortions: 'Character occlusion with unreadable glyphs (?)'
  },
  'Severe Motion Blur': {
    name: 'Severe Motion Blur (>120 km/h)',
    description: 'High vehicle velocity causes horizontal smear during optical shutter exposure.',
    confidenceModifier: 0.58,
    contrastReduction: 30,
    noiseLevel: 15,
    blurLevel: 5,
    brightness: 95,
    typicalDistortions: 'Horizontal stroke bleeding across adjacent digits'
  },
  'Damaged / Bent Plate': {
    name: 'Damaged / Bent Plate',
    description: 'Physical deformation of plate angle or peeled hologram security foil.',
    confidenceModifier: 0.50,
    contrastReduction: 40,
    noiseLevel: 20,
    blurLevel: 2,
    brightness: 90,
    typicalDistortions: 'Perspective warping error & broken character geometry'
  }
};

/**
 * Simulates the ANPR OCR step on an input vehicle registration number
 */
export function simulateAnprOcr(
  vrnInput: string,
  conditionName: string = 'Clear Daylight',
  manualOverride?: string
): {
  extractedText: string;
  confidence: number;
  charBreakdown: { char: string; confidence: number; isUncertain: boolean }[];
  isFormatValid: boolean;
  timeTakenMs: number;
} {
  const cleanVrn = (vrnInput || 'PB10AB1234').toUpperCase().replace(/[^A-Z0-9]/g, '');
  
  if (manualOverride && manualOverride.trim().length > 0) {
    const overrideClean = manualOverride.toUpperCase().replace(/[^A-Z0-9]/g, '');
    return {
      extractedText: overrideClean,
      confidence: 100.0,
      charBreakdown: overrideClean.split('').map((c) => ({ char: c, confidence: 100, isUncertain: false })),
      isFormatValid: INDIAN_VRN_REGEX.test(overrideClean),
      timeTakenMs: 15
    };
  }

  const preset = ENVIRONMENTAL_PRESETS[conditionName] || ENVIRONMENTAL_PRESETS['Clear Daylight'];
  let outputChars: string[] = [];
  const charDetails: { char: string; confidence: number; isUncertain: boolean }[] = [];

  const baseConfidence = Math.min(99.4, Math.max(35.0, 98.5 * preset.confidenceModifier));

  if (conditionName === 'Heavy Rain & Mud') {
    // Perturb character glyphs with typical OCR confusions
    outputChars = cleanVrn.split('').map((c, idx) => {
      let perturbed = c;
      let conf = Math.floor(baseConfidence - Math.random() * 15);
      if (idx >= 4 && Math.random() > 0.4) {
        if (c === 'B') perturbed = '8';
        else if (c === '8') perturbed = 'B';
        else if (c === '0') perturbed = 'O';
        else if (c === '1') perturbed = 'I';
        conf = Math.floor(55 + Math.random() * 12);
      }
      charDetails.push({ char: perturbed, confidence: conf, isUncertain: conf < 70 });
      return perturbed;
    });
  } else if (conditionName === 'Dense Fog & Dirty Plate') {
    // Drop characters with '?'
    outputChars = cleanVrn.split('').map((c, idx) => {
      let perturbed = c;
      let conf = Math.floor(baseConfidence - Math.random() * 18);
      if (idx === 3 || idx === 4 || idx === 7) {
        perturbed = '?';
        conf = Math.floor(30 + Math.random() * 15);
      }
      charDetails.push({ char: perturbed, confidence: conf, isUncertain: true });
      return perturbed;
    });
  } else if (conditionName === 'Severe Motion Blur') {
    outputChars = cleanVrn.split('').map((c, idx) => {
      let perturbed = c;
      let conf = Math.floor(baseConfidence - Math.random() * 10);
      if (idx === 6 && Math.random() > 0.5) {
        perturbed = '5';
        conf = 52;
      }
      charDetails.push({ char: perturbed, confidence: conf, isUncertain: conf < 70 });
      return perturbed;
    });
  } else {
    // Clear / High Quality
    outputChars = cleanVrn.split('').map((c) => {
      const conf = Math.floor(baseConfidence - Math.random() * 4);
      charDetails.push({ char: c, confidence: conf, isUncertain: false });
      return c;
    });
  }

  const extracted = outputChars.join('');
  const avgConf = Math.round(
    charDetails.reduce((acc, curr) => acc + curr.confidence, 0) / (charDetails.length || 1)
  );

  return {
    extractedText: extracted,
    confidence: avgConf,
    charBreakdown: charDetails,
    isFormatValid: INDIAN_VRN_REGEX.test(extracted),
    timeTakenMs: Math.floor(45 + Math.random() * 35)
  };
}
