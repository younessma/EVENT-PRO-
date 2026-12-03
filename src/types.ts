export type Language = 'fr' | 'ar' | 'en';

export type CityId = 'all' | 'casablanca' | 'rabat' | 'marrakech' | 'tanger' | 'agadir';

export type UserRole = 'client' | 'organizer' | 'provider' | 'venue_owner';

export type EventCategory = 'gala' | 'conference' | 'wedding' | 'cultural';

export type EventStatus = 'published' | 'draft' | 'sold_out';

export type BookingTier = 'standard' | 'vip' | 'corporate';

export type BookingStatus = 'confirmed' | 'cancelled';

export type QuoteStatus = 'pending' | 'quoted' | 'accepted' | 'declined';

export type ProviderDiscipline =
  | 'catering'
  | 'scenography'
  | 'audiovisual'
  | 'photography'
  | 'security';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
  city: Exclude<CityId, 'all'>;
}

export interface EventItem {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  category: EventCategory;
  city: Exclude<CityId, 'all'>;
  district: LocalizedText;
  date: string;
  time: string;
  venueId: string;
  venueName: string;
  organizerId: string;
  organizerName: string;
  priceMAD: number;
  vipPriceMAD: number;
  corporatePriceMAD: number;
  capacity: number;
  seatsSold: number;
  status: EventStatus;
  imageUrl?: string;
  highlights: LocalizedText[];
}

export interface VenueItem {
  id: string;
  name: LocalizedText;
  city: Exclude<CityId, 'all'>;
  district: LocalizedText;
  type: LocalizedText;
  capacitySeated: number;
  capacityCocktail: number;
  basePriceMAD: number;
  ownerId: string;
  ownerName: string;
  description: LocalizedText;
  amenities: LocalizedText[];
  bookedDates: string[];
  imageUrl?: string;
}

export interface ProviderItem {
  id: string;
  name: LocalizedText;
  discipline: ProviderDiscipline;
  city: Exclude<CityId, 'all'>;
  startingPriceMAD: number;
  ownerId: string;
  leadTimeDays: number;
  completedEvents: number;
  description: LocalizedText;
  packages: {
    name: LocalizedText;
    priceMAD: number;
  }[];
  imageUrl?: string;
}

export interface BookingItem {
  id: string;
  reference: string;
  eventId: string;
  eventTitle: LocalizedText;
  eventDate: string;
  venueName: string;
  city: Exclude<CityId, 'all'>;
  userId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  company?: string;
  tier: BookingTier;
  quantity: number;
  unitPriceMAD: number;
  subtotalMAD: number;
  tvaMAD: number;
  totalMAD: number;
  status: BookingStatus;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  reference: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  targetType: 'venue' | 'provider' | 'full_event';
  targetId: string;
  targetName: string;
  ownerId: string;
  city: Exclude<CityId, 'all'>;
  eventDate: string;
  guestCount: number;
  budgetMAD: number;
  proposedPriceMAD?: number;
  eventType: LocalizedText;
  notes: string;
  responseNote?: string;
  status: QuoteStatus;
  createdAt: string;
}

export interface PlatformAnalytics {
  totalEvents: number;
  totalVenues: number;
  totalProviders: number;
  totalBookingsCount: number;
  confirmedVolumeMAD: number;
  occupancyRate: number;
  pendingQuotesCount: number;
}
