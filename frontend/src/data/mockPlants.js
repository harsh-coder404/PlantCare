import tomatoPlant1Img from '../assets/images/tomato-plant-1.jpg';
import potatoPlant1Img from '../assets/images/potato-plant-1.jpg';
import tomatoPlant2Img from '../assets/images/tomato-plant-2.jpg';

/**
 * Initial plant collection stored in local React state.
 * Includes the required sample plants (Tomato Plant 1, Potato Plant 1, Tomato Plant 2)
 * alongside additional realistic field/greenhouse specimens.
 */
export const INITIAL_PLANTS = [
  {
    id: 'plant-1',
    name: 'Tomato Plant 1',
    species: 'Tomato',
    cultivar: 'Solanum lycopersicum — Roma VF',
    location: 'Greenhouse Bay A · Row 2',
    image: tomatoPlant1Img,
    dateAdded: '2026-11-14',
    scanCount: 4,
    lastPrediction: 'Early Blight',
    lastConfidence: 0.942,
    lastScannedAt: '2026-12-03T10:15:00Z',
    notes: 'Lower leaves showed mild target-spot lesions earlier this week; pruned and monitoring airflow.',
  },
  {
    id: 'plant-2',
    name: 'Potato Plant 1',
    species: 'Potato',
    cultivar: 'Solanum tuberosum — Yukon Gold',
    location: 'North Ridge Plot · Bed 4',
    image: potatoPlant1Img,
    dateAdded: '2026-11-22',
    scanCount: 3,
    lastPrediction: 'Healthy',
    lastConfidence: 0.976,
    lastScannedAt: '2026-12-04T08:40:00Z',
    notes: 'Strong canopy density after hilling. Morning drip irrigation active.',
  },
  {
    id: 'plant-3',
    name: 'Tomato Plant 2',
    species: 'Tomato',
    cultivar: 'Solanum lycopersicum — Sungold Cherry',
    location: 'Conservatory Bench · Pod 1',
    image: tomatoPlant2Img,
    dateAdded: '2026-11-02',
    scanCount: 2,
    lastPrediction: 'Healthy',
    lastConfidence: 0.961,
    lastScannedAt: '2026-12-02T16:20:00Z',
    notes: 'Staked cherry cultivar in ceramic container. No foliar spots detected.',
  },
  {
    id: 'plant-4',
    name: 'Potato Plant 2',
    species: 'Potato',
    cultivar: 'Solanum tuberosum — Russet Burbank',
    location: 'North Ridge Plot · Bed 7',
    image: potatoPlant1Img,
    dateAdded: '2026-11-11',
    scanCount: 2,
    lastPrediction: 'Late Blight',
    lastConfidence: 0.914,
    lastScannedAt: '2026-12-01T09:05:00Z',
    notes: 'Flagged for immediate isolation after cool damp morning fog.',
  },
  {
    id: 'plant-5',
    name: 'Heirloom Tomato 3',
    species: 'Tomato',
    cultivar: 'Solanum lycopersicum — Brandywine',
    location: 'Greenhouse Bay B · Row 1',
    image: tomatoPlant1Img,
    dateAdded: '2026-11-18',
    scanCount: 1,
    lastPrediction: 'Healthy',
    lastConfidence: 0.953,
    lastScannedAt: '2026-11-29T14:50:00Z',
    notes: 'Baseline foliage scan logged upon transplant into raised bed.',
  },
];

export const PLANT_PRESET_IMAGES = [
  { label: 'Greenhouse Tomato', species: 'Tomato', src: tomatoPlant1Img },
  { label: 'Conservatory Tomato', species: 'Tomato', src: tomatoPlant2Img },
  { label: 'Field Potato', species: 'Potato', src: potatoPlant1Img },
];
