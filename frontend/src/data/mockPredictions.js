import sampleBlightLeafImg from '../assets/images/sample-blight-leaf.jpg';
import sampleHealthyLeafImg from '../assets/images/sample-healthy-leaf.jpg';

/**
 * Historical leaf scan predictions associated with tracked plants.
 * All mock records explicitly carry `is_mock: true` to distinguish them from live CNN inference.
 */
export const INITIAL_PREDICTIONS = [
  {
    id: 'pred-101',
    plantId: 'plant-1',
    plantName: 'Tomato Plant 1',
    plant: 'Tomato',
    disease: 'Early Blight',
    confidence: 0.942,
    description:
      'Alternaria solani infection detected on lower canopy foliage, showing concentric dark brown target-like lesions with mild surrounding chlorosis.',
    symptoms: [
      'Concentric dark brown rings on mature leaves',
      'Faint yellow halo bordering expanding spots',
      'Slight tissue drying near lesion centers',
    ],
    prevention: [
      'Remove affected lower leaves and dispose outside the greenhouse',
      'Water strictly at soil level using drip lines',
      'Apply organic mulch to limit soil splash onto lower stems',
    ],
    image: sampleBlightLeafImg,
    createdAt: '2026-12-03T10:15:00Z',
    is_mock: true,
  },
  {
    id: 'pred-102',
    plantId: 'plant-2',
    plantName: 'Potato Plant 1',
    plant: 'Potato',
    disease: 'Healthy',
    confidence: 0.976,
    description:
      'Foliage exhibits uniform chlorophyll density and intact leaf margins with no visible fungal or oomycete lesion patterns.',
    symptoms: [
      'Clean compound leaflets without necrotic spots',
      'Consistent green tone across upper and lower surfaces',
    ],
    prevention: [
      'Continue morning irrigation schedule',
      'Monitor lower canopy weekly after rainfall',
    ],
    image: sampleHealthyLeafImg,
    createdAt: '2026-12-04T08:40:00Z',
    is_mock: true,
  },
  {
    id: 'pred-103',
    plantId: 'plant-3',
    plantName: 'Tomato Plant 2',
    plant: 'Tomato',
    disease: 'Healthy',
    confidence: 0.961,
    description:
      'Sampled Sungold cherry tomato leaf shows healthy vascular structure and zero signs of blight or leaf spot.',
    symptoms: [
      'Uniform deep emerald leaf coloration',
      'No water-soaked margins or concentric rings',
    ],
    prevention: [
      'Maintain conservatory ventilation and spacing',
      'Inspect new suckers during weekly pruning',
    ],
    image: sampleHealthyLeafImg,
    createdAt: '2026-12-02T16:20:00Z',
    is_mock: true,
  },
  {
    id: 'pred-104',
    plantId: 'plant-4',
    plantName: 'Potato Plant 2',
    plant: 'Potato',
    disease: 'Late Blight',
    confidence: 0.914,
    description:
      'Water-soaked dark lesions detected near leaflet margins, consistent with Phytophthora infestans activity under cool humid conditions.',
    symptoms: [
      'Irregular dark purplish-brown blotches along leaf edges',
      'Chlorotic border transitioning into healthy green tissue',
    ],
    prevention: [
      'Isolate affected bed and remove infected foliage immediately',
      'Avoid overhead irrigation and improve row ventilation',
      'Inspect adjacent potato plants for secondary spread',
    ],
    image: sampleBlightLeafImg,
    createdAt: '2026-12-01T09:05:00Z',
    is_mock: true,
  },
  {
    id: 'pred-105',
    plantId: 'plant-1',
    plantName: 'Tomato Plant 1',
    plant: 'Tomato',
    disease: 'Healthy',
    confidence: 0.935,
    description:
      'Upper canopy diagnostic scan showed clean developing foliage prior to lower-leaf early blight emergence.',
    symptoms: [
      'Healthy mid-canopy leaflet structure',
      'No lesions present on upper shoots',
    ],
    prevention: [
      'Continue routine weekly scouting on lower stems',
    ],
    image: sampleHealthyLeafImg,
    createdAt: '2026-11-26T11:10:00Z',
    is_mock: true,
  },
  {
    id: 'pred-106',
    plantId: 'plant-5',
    plantName: 'Heirloom Tomato 3',
    plant: 'Tomato',
    disease: 'Healthy',
    confidence: 0.953,
    description:
      'Post-transplant leaf check confirmed clean foliage and strong turgor.',
    symptoms: [
      'Smooth, unblemished leaf surface',
    ],
    prevention: [
      'Apply straw mulch around root zone',
    ],
    image: sampleHealthyLeafImg,
    createdAt: '2026-11-29T14:50:00Z',
    is_mock: true,
  },
];
