export interface RugbyTeam {
  id: string;
  name: string;
  country: string;
  primaryColor: string;
  secondaryColor: string;
  flag: string;
  ranking: number;
  strengths: string[];
}

export const rugbyTeams: RugbyTeam[] = [
  {
    id: 'south-africa',
    name: 'Springboks',
    country: 'South Africa',
    primaryColor: '#006633',
    secondaryColor: '#FFD700',
    flag: '🇿🇦',
    ranking: 1,
    strengths: ['Power', 'Scrummaging', 'Physical Play']
  },
  {
    id: 'new-zealand',
    name: 'All Blacks',
    country: 'New Zealand',
    primaryColor: '#000000',
    secondaryColor: '#FFFFFF',
    flag: '🇳🇿',
    ranking: 2,
    strengths: ['Speed', 'Skill', 'Attack']
  },
  {
    id: 'ireland',
    name: 'Ireland',
    country: 'Ireland',
    primaryColor: '#006633',
    secondaryColor: '#FF8000',
    flag: '🇮🇪',
    ranking: 3,
    strengths: ['Tactical', 'Discipline', 'Set Pieces']
  },
  {
    id: 'france',
    name: 'Les Bleus',
    country: 'France',
    primaryColor: '#002395',
    secondaryColor: '#FFFFFF',
    flag: '🇫🇷',
    ranking: 4,
    strengths: ['Flair', 'Creativity', 'Unpredictability']
  },
  {
    id: 'fiji',
    name: 'Flying Fijians',
    country: 'Fiji',
    primaryColor: '#0066CC',
    secondaryColor: '#FFFFFF',
    flag: '🇫🇯',
    ranking: 5,
    strengths: ['Flair', 'Offloading', 'Sevens Skills']
  },
  {
    id: 'england',
    name: 'England',
    country: 'England',
    primaryColor: '#FFFFFF',
    secondaryColor: '#C8102E',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    ranking: 6,
    strengths: ['Forward Pack', 'Set Pieces', 'Kicking Game']
  },
  {
    id: 'australia',
    name: 'Wallabies',
    country: 'Australia',
    primaryColor: '#FFD700',
    secondaryColor: '#006633',
    flag: '🇦🇺',
    ranking: 7,
    strengths: ['Running Rugby', 'Backs', 'Counter Attack']
  },
  {
    id: 'tonga',
    name: 'ʻIkale Tahi',
    country: 'Tonga',
    primaryColor: '#C8102E',
    secondaryColor: '#FFFFFF',
    flag: '🇹🇴',
    ranking: 8,
    strengths: ['Power', 'Physicality', 'Passion']
  },
  {
    id: 'samoa',
    name: 'Manu Samoa',
    country: 'Samoa',
    primaryColor: '#002395',
    secondaryColor: '#C8102E',
    flag: '🇼🇸',
    ranking: 9,
    strengths: ['Power', 'Impact', 'Traditional Skills']
  }
];

export function getTeamById(id: string): RugbyTeam | undefined {
  return rugbyTeams.find(team => team.id === id);
}

export function getRandomOpponentTeam(excludeId?: string): RugbyTeam {
  const availableTeams = excludeId 
    ? rugbyTeams.filter(team => team.id !== excludeId)
    : rugbyTeams;
  
  return availableTeams[Math.floor(Math.random() * availableTeams.length)];
}