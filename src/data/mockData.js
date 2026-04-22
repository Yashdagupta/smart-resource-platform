import { subDays, subHours } from 'date-fns';

export const mockCategories = [
  'Food & Water', 
  'Medical Assistance', 
  'Shelter', 
  'Debris Cleanup', 
  'Transportation', 
  'Emotional Support'
];

export const mockNeeds = [
  {
    id: 'n1',
    category: 'Food & Water',
    title: 'Food Distribution Assistant',
    description: 'Help distribute emergency food parcels in the area for affected residents. Must be able to lift 20 lbs.',
    location: 'Connaught Place, Delhi (110001)',
    lat: 28.6304,
    lng: 77.2177,
    distance: 2.1,
    urgency: 'critical',
    score: 95,
    volunteersNeeded: 5,
    volunteersAssigned: 2,
    reportedAt: subHours(new Date(), 2).toISOString(),
    status: 'open'
  },
  {
    id: 'n2',
    category: 'Debris Cleanup',
    title: 'Post-Storm Cleanup',
    description: 'Post-storm debris moving. Bring gloves if you have them.',
    location: 'Andheri West, Mumbai (400053)',
    lat: 19.1363,
    lng: 72.8277,
    distance: 5.4,
    urgency: 'normal',
    score: 45,
    volunteersNeeded: 15,
    volunteersAssigned: 10,
    reportedAt: subDays(new Date(), 1).toISOString(),
    status: 'open'
  },
  {
    id: 'n3',
    category: 'Medical Assistance',
    title: 'First Aid Tent Helper',
    description: 'Assist nurses and doctors at the pop-up medical tent. Triage and crowd control.',
    location: 'Koramangala, Bangalore (560034)',
    lat: 12.9352,
    lng: 77.6245,
    distance: 3.0,
    urgency: 'high',
    score: 82,
    volunteersNeeded: 4,
    volunteersAssigned: 0,
    reportedAt: subHours(new Date(), 5).toISOString(),
    status: 'open'
  },
  {
    id: 'n4',
    category: 'Shelter',
    title: 'Overnight Shelter Supervisor',
    description: 'Monitor the night shift at the temporary shelter in the gymnasium.',
    location: 'Salt Lake City, Kolkata (700091)',
    lat: 22.5866,
    lng: 88.4011,
    distance: 8.2,
    urgency: 'high',
    score: 75,
    volunteersNeeded: 2,
    volunteersAssigned: 2,
    reportedAt: subDays(new Date(), 2).toISOString(),
    status: 'fulfilled'
  }
];

export const mockVolunteers = [
  {
    id: 'v1',
    name: 'Sarah Chen',
    skills: ['First Aid', 'Bilingual (Spanish)', 'Crowd Control'],
    distance: 1.5,
    matchScore: 92,
    availability: 'Weekends, Evenings'
  },
  {
    id: 'v2',
    name: 'Marcus Johnson',
    skills: ['Heavy Lifting', 'Driving (Truck)'],
    distance: 2.3,
    matchScore: 85,
    availability: 'Anytime'
  },
  {
    id: 'v3',
    name: 'Priya Patel',
    skills: ['Organization', 'Data Entry', 'Emotional Support'],
    distance: 4.0,
    matchScore: 78,
    availability: 'Weekdays'
  },
  {
    id: 'v4',
    name: 'David Rodriguez',
    skills: ['First Aid', 'Heavy Lifting'],
    distance: 5.1,
    matchScore: 65,
    availability: 'Weekends'
  }
];
