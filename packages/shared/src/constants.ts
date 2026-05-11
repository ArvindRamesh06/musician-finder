export const CITIES = ['Chennai', 'Bangalore'] as const
export type City = typeof CITIES[number]

export const CHENNAI_AREAS = [
  'Anna Nagar',
  'Adyar',
  'T. Nagar',
  'Mylapore',
  'Velachery',
  'Tambaram',
  'Porur',
  'OMR',
  'ECR',
  'Nungambakkam',
  'Egmore',
] as const
export type ChennaiArea = typeof CHENNAI_AREAS[number]

export const BANGALORE_AREAS = [
  'Indiranagar',
  'Koramangala',
  'Whitefield',
  'HSR Layout',
  'JP Nagar',
  'Jayanagar',
  'MG Road',
  'Banaswadi',
  'Hebbal',
  'Electronic City',
] as const
export type BangaloreArea = typeof BANGALORE_AREAS[number]

export const AREAS_BY_CITY: Record<City, readonly string[]> = {
  Chennai: CHENNAI_AREAS,
  Bangalore: BANGALORE_AREAS,
}

export const INSTRUMENTS = [
  'Guitar',
  'Bass',
  'Drums',
  'Keys',
  'Vocals',
  'Violin',
  'Veena',
  'Mridangam',
  'Flute',
  'Saxophone',
  'Tabla',
  'Sitar',
] as const
export type Instrument = typeof INSTRUMENTS[number]

export const GENRES = [
  'Rock',
  'Metal',
  'Blues',
  'Jazz',
  'Classical Carnatic',
  'Hindustani',
  'Pop',
  'Hip-Hop',
  'Folk',
  'Fusion',
  'Electronic',
  'Funk',
  'R&B',
  'Gospel',
] as const
export type Genre = typeof GENRES[number]

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Pro'] as const
export type SkillLevel = typeof SKILL_LEVELS[number]

export const LOOKING_FOR = [
  'Jam Partner',
  'Band Member',
  'Session Musician',
  'Collaborator',
  'Teacher',
  'Student',
] as const
export type LookingFor = typeof LOOKING_FOR[number]

export const AVAILABILITY = [
  'Weekday Evenings',
  'Weekend Mornings',
  'Weekend Evenings',
  'Flexible',
] as const
export type Availability = typeof AVAILABILITY[number]

export const MEDIA_TYPES = ['photo', 'audio', 'video'] as const
export type MediaType = typeof MEDIA_TYPES[number]

export const SOCIAL_PLATFORMS = ['instagram', 'youtube', 'soundcloud'] as const
export type SocialPlatform = typeof SOCIAL_PLATFORMS[number]

export const PAY_TYPES = ['Paid', 'Unpaid', 'Negotiable'] as const
export type PayType = typeof PAY_TYPES[number]

export const SUPER_LIKE_DAILY_LIMIT = 3
export const MIN_AGE = 16

export const JAM_VENUES = {
  Chennai: [
    { name: 'Muzik Tree', neighborhood: 'Anna Nagar' },
    { name: 'Furtados Music', neighborhood: 'Nungambakkam' },
  ],
  Bangalore: [
    { name: 'The Rehearsal Room', neighborhood: 'Indiranagar' },
    { name: 'Octave Music Studio', neighborhood: 'Koramangala' },
  ],
} as const satisfies Record<City, { name: string; neighborhood: string }[]>
