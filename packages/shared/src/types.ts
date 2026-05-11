import type { City, Instrument, Genre, SkillLevel, LookingFor, Availability, MediaType, SocialPlatform, PayType } from './constants'

export interface User {
  id: string
  phone: string
  name: string | null
  age: number | null
  city: City | null
  neighborhood: string | null
  is_verified: boolean
  is_premium: boolean
  created_at: string
}

export interface Profile {
  id: string
  user_id: string
  instrument: Instrument | null
  secondary_instruments: Instrument[]
  skill_level: SkillLevel | null
  genres: Genre[]
  looking_for: LookingFor[]
  bio: string | null
  influences: string | null
  availability: Availability[]
  is_available_for_session: boolean
  verified_badge: boolean
}

export interface Media {
  id: string
  user_id: string
  type: MediaType
  url: string
  is_primary: boolean
  created_at: string
}

export interface SocialLink {
  id: string
  user_id: string
  platform: SocialPlatform
  url: string
}

export interface Like {
  id: string
  from_user_id: string
  to_user_id: string
  is_super_like: boolean
  created_at: string
}

export interface Match {
  id: string
  user1_id: string
  user2_id: string
  matched_at: string
}

export interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  type: 'text' | 'audio' | 'schedule'
  created_at: string
}

export interface Jam {
  id: string
  match_id: string
  scheduled_at: string
  location: string
  user1_confirmed: boolean
  user2_confirmed: boolean
  created_at: string
}

export interface Endorsement {
  id: string
  from_user_id: string
  to_user_id: string
  text: string
  created_at: string
}

export interface Gig {
  id: string
  posted_by: string
  title: string
  instrument_needed: Instrument | null
  genre: Genre | null
  location: string | null
  city: City
  pay_type: PayType
  description: string | null
  is_urgent: boolean
  created_at: string
}

export interface Event {
  id: string
  title: string
  venue: string
  city: City
  neighborhood: string | null
  event_date: string
  genre_tags: Genre[]
  created_at: string
}

// Enriched discover card type
export interface DiscoverCard extends Profile {
  users: Pick<User, 'id' | 'name' | 'age' | 'city' | 'neighborhood' | 'is_verified' | 'is_premium'>
  media: Pick<Media, 'url' | 'type' | 'is_primary'>[]
}
