/**
 * Mock grower and team account records for the Admin Dashboard overview.
 * No authentication is implemented; these represent managed workspace members.
 */

export const INITIAL_USERS = [
  {
    id: 'usr-1',
    name: 'Harsh Kumar',
    role: 'Lead Agronomist',
    email: 'harsh.kumar@plantcare.demo',
    assignedPlots: 'Greenhouse Bay A & B',
    scansLogged: 48,
    status: 'Active',
    joinedAt: '2026-01-12',
  },
  {
    id: 'usr-2',
    name: 'Rupesh Aggrawal',
    role: 'Field Technician',
    email: 'rupesh.aggrawal@plantcare.demo',
    assignedPlots: 'North Potato Ridge',
    scansLogged: 36,
    status: 'Active',
    joinedAt: '2026-02-03',
  },
  {
    id: 'usr-3',
    name: 'Priya Nair',
    role: 'Crop Pathologist',
    email: 'priya.nair@plantcare.demo',
    assignedPlots: 'Diagnostic Lab & Nursery',
    scansLogged: 29,
    status: 'Active',
    joinedAt: '2026-02-19',
  },
  {
    id: 'usr-4',
    name: 'Nitish Choubey',
    role: 'Grower',
    email: 'nitish.choubey@plantcare.demo',
    assignedPlots: 'South Terrace Plot',
    scansLogged: 22,
    status: 'Active',
    joinedAt: '2026-03-08',
  },
  {
    id: 'usr-5',
    name: 'Gopal Yadav',
    role: 'Research Intern',
    email: 'gopal.yadav@plantcare.demo',
    assignedPlots: 'Hydroponic Trial Pod',
    scansLogged: 14,
    status: 'Active',
    joinedAt: '2026-04-01',
  },
];
