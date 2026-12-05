/**
 * Realistic baseline chart series and dashboard analytics data.
 * Summary counters on the Dashboard combine live plant/prediction state with
 * historical telemetry trends for charts.
 */

export const WEEKLY_SCAN_ACTIVITY = [
  { day: 'Mon', healthy: 14, diseased: 5 },
  { day: 'Tue', healthy: 18, diseased: 7 },
  { day: 'Wed', healthy: 15, diseased: 4 },
  { day: 'Thu', healthy: 22, diseased: 9 },
  { day: 'Fri', healthy: 19, diseased: 6 },
  { day: 'Sat', healthy: 12, diseased: 3 },
  { day: 'Sun', healthy: 16, diseased: 5 },
];

export const PLANT_DISTRIBUTION_SERIES = [
  { name: 'Tomato', value: 3, color: '#059669' },
  { name: 'Potato', value: 2, color: '#1f5139' },
];

export const DISEASE_DISTRIBUTION_SERIES = [
  { name: 'Tomato Healthy', count: 42, status: 'Healthy', fill: '#10b981' },
  { name: 'Potato Healthy', count: 34, status: 'Healthy', fill: '#34d399' },
  { name: 'Tomato Early Blight', count: 28, status: 'Warning', fill: '#f59e0b' },
  { name: 'Potato Early Blight', count: 19, status: 'Warning', fill: '#fbbf24' },
  { name: 'Tomato Late Blight', count: 15, status: 'Critical', fill: '#ef4444' },
  { name: 'Potato Late Blight', count: 11, status: 'Critical', fill: '#dc2626' },
];
