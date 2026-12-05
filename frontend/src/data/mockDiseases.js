/**
 * Supported plant health and disease classifications.
 * Aligns with the initial CNN target classes for Tomato and Potato foliage.
 */

export const SUPPORTED_PLANT_SPECIES = [
  { value: 'Tomato', label: 'Tomato (Solanum lycopersicum)' },
  { value: 'Potato', label: 'Potato (Solanum tuberosum)' },
];

export const INITIAL_DISEASES = [
  {
    id: 'dis-tomato-healthy',
    name: 'Tomato Healthy',
    plant: 'Tomato',
    disease: 'Healthy',
    severity: 'None',
    pathogen: 'N/A — Healthy Foliage',
    detectionCount: 42,
    description:
      'Vigorous tomato foliage showing uniform chlorophyll distribution, intact leaf margins, and no signs of fungal, bacterial, or viral lesions.',
    symptoms: [
      'Deep, uniform emerald-green leaf coloration',
      'Firm stems and turgid leaflets without wilting',
      'Absence of concentric rings, chlorotic halos, or water-soaked spots',
    ],
    prevention: [
      'Maintain consistent morning drip irrigation to keep foliage dry',
      'Provide 45–60 cm spacing between plants for airflow',
      'Inspect lower leaves weekly for early signs of stress or pests',
    ],
  },
  {
    id: 'dis-tomato-early-blight',
    name: 'Tomato Early Blight',
    plant: 'Tomato',
    disease: 'Early Blight',
    severity: 'Moderate',
    pathogen: 'Alternaria solani (Fungus)',
    detectionCount: 28,
    description:
      'A common fungal disease affecting older lower tomato leaves first, characterized by dark concentric rings ("bulls-eye" lesions) surrounded by yellow chlorotic tissue.',
    symptoms: [
      'Small dark brown to black spots on older lower leaves',
      'Concentric target-like rings within expanding lesions',
      'Yellowing (chlorosis) around spots leading to premature leaf drop',
    ],
    prevention: [
      'Prune and discard infected lower leaves promptly; do not compost',
      'Apply organic mulch to prevent soil-borne spores from splashing',
      'Rotate solanaceous crops on a 3-year cycle and apply copper-based fungicide if persistent',
    ],
  },
  {
    id: 'dis-tomato-late-blight',
    name: 'Tomato Late Blight',
    plant: 'Tomato',
    disease: 'Late Blight',
    severity: 'Critical',
    pathogen: 'Phytophthora infestans (Oomycete)',
    detectionCount: 15,
    description:
      'A rapid, destructive oomycete infection favored by cool, humid weather that can defoliate tomato stands and rot fruit within days if unmanaged.',
    symptoms: [
      'Irregular, water-soaked olive-green to dark brown blotches on leaves',
      'White downy fungal growth on leaf undersides in high humidity',
      'Dark greasy lesions spreading rapidly along stems and petioles',
    ],
    prevention: [
      'Remove and bag severely affected plants immediately to protect neighboring crops',
      'Avoid overhead watering, especially late in the afternoon',
      'Monitor local humidity alerts and use preventative protectant sprays during wet spells',
    ],
  },
  {
    id: 'dis-potato-healthy',
    name: 'Potato Healthy',
    plant: 'Potato',
    disease: 'Healthy',
    severity: 'None',
    pathogen: 'N/A — Healthy Foliage',
    detectionCount: 34,
    description:
      'Healthy potato canopy exhibiting sturdy stems, crisp compound leaves, and clean adaxial and abaxial surfaces free from blight lesions.',
    symptoms: [
      'Vibrant medium-to-dark green compound leaflets',
      'No necrotic margins or water-soaked patches',
      'Balanced new shoot growth at the crown',
    ],
    prevention: [
      'Use certified disease-free seed tubers each planting season',
      'Hill soil neatly around stems to protect developing tubers',
      'Ensure well-draining loamy soil to avoid root hypoxia',
    ],
  },
  {
    id: 'dis-potato-early-blight',
    name: 'Potato Early Blight',
    plant: 'Potato',
    disease: 'Early Blight',
    severity: 'Moderate',
    pathogen: 'Alternaria solani (Fungus)',
    detectionCount: 19,
    description:
      'Fungal foliar disease causing angular dark brown lesions bounded by leaf veins on mature potato foliage, reducing photosynthetic capacity and tuber yield.',
    symptoms: [
      'Dark brown, angular spots often constrained by major leaf veins',
      'Concentric ridges inside dried necrotic lesions',
      'Gradual yellowing and senescence of mid-to-lower canopy leaves',
    ],
    prevention: [
      'Maintain adequate nitrogen and potassium nutrition to strengthen leaf tissue',
      'Eliminate volunteer potato and weed hosts nearby',
      'Schedule irrigation early in the day so canopy dries rapidly',
    ],
  },
  {
    id: 'dis-potato-late-blight',
    name: 'Potato Late Blight',
    plant: 'Potato',
    disease: 'Late Blight',
    severity: 'Critical',
    pathogen: 'Phytophthora infestans (Oomycete)',
    detectionCount: 11,
    description:
      'Aggressive oomycete disease capable of rapid foliar collapse and tuber rot. Historically infamous and requires immediate containment upon detection.',
    symptoms: [
      'Pale green water-soaked lesions near leaf tips or edges turning purplish-black',
      'Pale chlorotic halo bordering active lesions on upper leaf surface',
      'Fuzzy white sporulation ring on leaf underside during damp mornings',
    ],
    prevention: [
      'Destroy cull piles and infected haulms before harvest',
      'Ensure thorough hilling so spores do not wash down onto tubers',
      'Increase airflow across rows and apply recommended protective treatments',
    ],
  },
];
