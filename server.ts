import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  BookingItem,
  BookingTier,
  CityId,
  EventCategory,
  EventItem,
  EventStatus,
  PlatformAnalytics,
  ProviderDiscipline,
  ProviderItem,
  QuoteItem,
  UserProfile,
  UserRole,
  VenueItem,
} from './src/types';
import {
  attachOptionalUser,
  hashPassword,
  requireAuth,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth';
import { dbStore } from './server/store';

dotenv.config();

const PORT = 3000;
const VALID_ROLES: UserRole[] = ['client', 'organizer', 'provider', 'venue_owner'];
const VALID_CITIES: Exclude<CityId, 'all'>[] = ['casablanca', 'rabat', 'marrakech', 'tanger', 'agadir'];
const VALID_CATEGORIES: EventCategory[] = ['gala', 'conference', 'wedding', 'cultural'];
const VALID_DISCIPLINES: ProviderDiscipline[] = [
  'catering',
  'scenography',
  'audiovisual',
  'photography',
  'security',
];

function sanitizeUser(u: UserProfile): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    city: u.city,
    company: u.company,
  };
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function nonEmptyString(val: unknown, maxLen = 240): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

function generateReference(prefix: string): string {
  const num = crypto.randomInt(1000, 9999);
  return `${prefix}-${num}`;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(attachOptionalUser);

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'event-pro-api', currency: 'MAD' });
  });

  // Auth: Demo role session switcher (issues real HMAC-signed Bearer token for previewing role workspaces)
  app.post('/api/auth/demo-session', (req, res) => {
    const requestedRole = req.body?.role as UserRole;
    if (!VALID_ROLES.includes(requestedRole)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }
    const db = dbStore.getAll();
    const user = db.users.find((u) => u.role === requestedRole);
    if (!user) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const safe = sanitizeUser(user);
    const token = signAuthToken(safe);
    res.json({ token, user: safe });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const name = nonEmptyString(req.body?.name, 100);
    const email = req.body?.email;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const role = (req.body?.role as UserRole) || 'client';
    const city = (req.body?.city as Exclude<CityId, 'all'>) || 'casablanca';
    const company = typeof req.body?.company === 'string' ? req.body.company.trim().slice(0, 100) : undefined;

    if (!name || !isValidEmail(email) || password.length < 6) {
      res.status(400).json({ error: 'Valid name, email, and password (min 6 chars) are required.' });
      return;
    }
    if (!VALID_ROLES.includes(role) || !VALID_CITIES.includes(city)) {
      res.status(400).json({ error: 'Invalid role or city selection.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = dbStore.getAll();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newUser = {
      id: `usr_${crypto.randomUUID().slice(0, 8)}`,
      name,
      email: normalizedEmail,
      role,
      city,
      company,
      passwordHash: hash,
      passwordSalt: salt,
    };

    dbStore.mutate((draft) => {
      draft.users.push(newUser);
    });

    const safe = sanitizeUser(newUser);
    const token = signAuthToken(safe);
    res.status(201).json({ token, user: safe });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const email = req.body?.email;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = dbStore.getAll().users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const safe = sanitizeUser(user);
    const token = signAuthToken(safe);
    res.json({ token, user: safe });
  });

  // Auth: Current session
  app.get('/api/auth/me', (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    res.json({ user: req.user });
  });

  // Public Catalog: Events, Venues, Providers + Analytics
  app.get('/api/catalog', (req, res) => {
    const city = typeof req.query.city === 'string' ? req.query.city : 'all';
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const db = dbStore.getAll();

    const events = db.events.filter((ev) => {
      if (city !== 'all' && ev.city !== city) return false;
      if (category !== 'all' && ev.category !== category) return false;
      if (q) {
        const hay = `${ev.title.fr} ${ev.title.en} ${ev.title.ar} ${ev.district.fr} ${ev.venueName} ${ev.organizerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const venues = db.venues.filter((v) => (city === 'all' ? true : v.city === city));
    const providers = db.providers.filter((p) => (city === 'all' ? true : p.city === city));

    const confirmedBookings = db.bookings.filter((b) => b.status === 'confirmed');
    const totalCapacity = db.events.reduce((acc, e) => acc + e.capacity, 0);
    const totalSold = db.events.reduce((acc, e) => acc + e.seatsSold, 0);

    const analytics: PlatformAnalytics = {
      totalEvents: db.events.filter((e) => e.status !== 'draft').length,
      totalVenues: db.venues.length,
      totalProviders: db.providers.length,
      totalBookingsCount: confirmedBookings.reduce((acc, b) => acc + b.quantity, 0),
      confirmedVolumeMAD: confirmedBookings.reduce((acc, b) => acc + b.totalMAD, 0),
      occupancyRate: totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0,
      pendingQuotesCount: db.quotes.filter((qt) => qt.status === 'pending').length,
    };

    res.json({ events, venues, providers, analytics });
  });

  // Organizer: Create Event
  app.post('/api/events', requireAuth(['organizer']), (req: AuthenticatedRequest, res) => {
    const titleFr = nonEmptyString(req.body?.titleFr, 140);
    const titleAr = nonEmptyString(req.body?.titleAr, 140) || titleFr;
    const titleEn = nonEmptyString(req.body?.titleEn, 140) || titleFr;
    const description = nonEmptyString(req.body?.description, 1200);
    const district = nonEmptyString(req.body?.district, 80) || 'Anfa';
    const city = req.body?.city as Exclude<CityId, 'all'>;
    const category = req.body?.category as EventCategory;
    const venueId = nonEmptyString(req.body?.venueId, 80);
    const date = nonEmptyString(req.body?.date, 20);
    const time = nonEmptyString(req.body?.time, 10) || '19:30';
    const capacity = Number(req.body?.capacity);
    const priceMAD = Number(req.body?.priceMAD);
    const vipPriceMAD = Number(req.body?.vipPriceMAD) || Math.round(priceMAD * 1.8);

    if (
      !titleFr ||
      !description ||
      !VALID_CITIES.includes(city) ||
      !VALID_CATEGORIES.includes(category) ||
      !venueId ||
      !date ||
      !Number.isFinite(capacity) ||
      capacity < 10 ||
      capacity > 10000 ||
      !Number.isFinite(priceMAD) ||
      priceMAD < 0
    ) {
      res.status(400).json({ error: 'Invalid event parameters.' });
      return;
    }

    const db = dbStore.getAll();
    const venue = db.venues.find((v) => v.id === venueId);
    if (!venue) {
      res.status(404).json({ error: 'Selected venue not found.' });
      return;
    }

    const newEvent: EventItem = {
      id: `evt_${crypto.randomUUID().slice(0, 8)}`,
      title: { fr: titleFr, ar: titleAr || titleFr, en: titleEn || titleFr },
      subtitle: {
        fr: `${venue.name.fr} · ${district}`,
        ar: `${venue.name.ar} · ${district}`,
        en: `${venue.name.en} · ${district}`,
      },
      description: { fr: description, ar: description, en: description },
      category,
      city,
      district: { fr: district, ar: district, en: district },
      date,
      time,
      venueId: venue.id,
      venueName: venue.name.fr,
      organizerId: req.user!.id,
      organizerName: req.user!.company || req.user!.name,
      priceMAD: Math.round(priceMAD),
      vipPriceMAD: Math.round(vipPriceMAD),
      corporatePriceMAD: Math.round(priceMAD * 5.2),
      capacity: Math.round(capacity),
      seatsSold: 0,
      status: 'published',
      highlights: [
        { fr: 'Billetterie vérifiée EVENT PRO', ar: 'تذاكر موثقة عبر EVENT PRO', en: 'EVENT PRO verified ticketing' },
        { fr: `Capacité ${Math.round(capacity)} places`, ar: `السعة ${Math.round(capacity)} مقعداً`, en: `${Math.round(capacity)} seat capacity` },
      ],
    };

    dbStore.mutate((draft) => {
      draft.events.unshift(newEvent);
    });

    res.status(201).json({ event: newEvent });
  });

  // Organizer: Update Event Status
  app.patch('/api/events/:id', requireAuth(['organizer']), (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    const status = req.body?.status as EventStatus;
    if (!['published', 'draft', 'sold_out'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    const db = dbStore.getAll();
    const target = db.events.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    if (target.organizerId !== req.user!.id) {
      res.status(403).json({ error: 'Only the owning organizer can modify this event.' });
      return;
    }

    let updated: EventItem | undefined;
    dbStore.mutate((draft) => {
      const ev = draft.events.find((e) => e.id === id);
      if (ev) {
        ev.status = status;
        updated = ev;
      }
    });
    res.json({ event: updated });
  });

  // Organizer: Delete Event
  app.delete('/api/events/:id', requireAuth(['organizer']), (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    const db = dbStore.getAll();
    const target = db.events.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    if (target.organizerId !== req.user!.id) {
      res.status(403).json({ error: 'Only the owning organizer can delete this event.' });
      return;
    }
    dbStore.mutate((draft) => {
      draft.events = draft.events.filter((e) => e.id !== id);
    });
    res.json({ deleted: id });
  });

  // Venue Owner: Add Venue
  app.post('/api/venues', requireAuth(['venue_owner', 'organizer']), (req: AuthenticatedRequest, res) => {
    const name = nonEmptyString(req.body?.name, 120);
    const district = nonEmptyString(req.body?.district, 80);
    const city = req.body?.city as Exclude<CityId, 'all'>;
    const description = nonEmptyString(req.body?.description, 800);
    const capacitySeated = Number(req.body?.capacitySeated);
    const capacityCocktail = Number(req.body?.capacityCocktail) || Math.round(capacitySeated * 1.4);
    const basePriceMAD = Number(req.body?.basePriceMAD);

    if (
      !name ||
      !district ||
      !description ||
      !VALID_CITIES.includes(city) ||
      !Number.isFinite(capacitySeated) ||
      capacitySeated < 10 ||
      !Number.isFinite(basePriceMAD) ||
      basePriceMAD < 1000
    ) {
      res.status(400).json({ error: 'Invalid venue fields' });
      return;
    }

    const newVenue: VenueItem = {
      id: `ven_${crypto.randomUUID().slice(0, 8)}`,
      name: { fr: name, ar: name, en: name },
      city,
      district: { fr: district, ar: district, en: district },
      type: { fr: 'Espace Partenaire Vérifié', ar: 'فضاء شريك معتمد', en: 'Verified Partner Venue' },
      capacitySeated: Math.round(capacitySeated),
      capacityCocktail: Math.round(capacityCocktail),
      basePriceMAD: Math.round(basePriceMAD),
      ownerId: req.user!.id,
      ownerName: req.user!.company || req.user!.name,
      description: { fr: description, ar: description, en: description },
      amenities: [
        { fr: 'Privatisation journée complète', ar: 'حجز يوم كامل', en: 'Full-day buyout' },
        { fr: 'Support technique dédié', ar: 'دعم تقني مخصص', en: 'Dedicated technical crew' },
      ],
      bookedDates: [],
    };

    dbStore.mutate((draft) => {
      draft.venues.unshift(newVenue);
    });
    res.status(201).json({ venue: newVenue });
  });

  // Provider: Add Service Provider
  app.post('/api/providers', requireAuth(['provider', 'organizer']), (req: AuthenticatedRequest, res) => {
    const name = nonEmptyString(req.body?.name, 120);
    const city = req.body?.city as Exclude<CityId, 'all'>;
    const discipline = req.body?.discipline as ProviderDiscipline;
    const description = nonEmptyString(req.body?.description, 800);
    const startingPriceMAD = Number(req.body?.startingPriceMAD);

    if (
      !name ||
      !description ||
      !VALID_CITIES.includes(city) ||
      !VALID_DISCIPLINES.includes(discipline) ||
      !Number.isFinite(startingPriceMAD) ||
      startingPriceMAD < 200
    ) {
      res.status(400).json({ error: 'Invalid provider listing' });
      return;
    }

    const newProvider: ProviderItem = {
      id: `prv_${crypto.randomUUID().slice(0, 8)}`,
      name: { fr: name, ar: name, en: name },
      discipline,
      city,
      startingPriceMAD: Math.round(startingPriceMAD),
      ownerId: req.user!.id,
      leadTimeDays: 7,
      completedEvents: 1,
      description: { fr: description, ar: description, en: description },
      packages: [
        {
          name: { fr: 'Formule Signature', ar: 'الباقة الأساسية', en: 'Signature Package' },
          priceMAD: Math.round(startingPriceMAD),
        },
        {
          name: { fr: 'Formule Prestige', ar: 'باقة بريستيج', en: 'Prestige Package' },
          priceMAD: Math.round(startingPriceMAD * 1.9),
        },
      ],
    };

    dbStore.mutate((draft) => {
      draft.providers.unshift(newProvider);
    });
    res.status(201).json({ provider: newProvider });
  });

  // Bookings: Get user / organizer bookings
  app.get('/api/bookings', requireAuth(), (req: AuthenticatedRequest, res) => {
    const db = dbStore.getAll();
    const user = req.user!;
    if (user.role === 'organizer') {
      const organizerEventIds = new Set(
        db.events.filter((e) => e.organizerId === user.id).map((e) => e.id)
      );
      const list = db.bookings.filter(
        (b) => b.userId === user.id || organizerEventIds.has(b.eventId)
      );
      res.json({ bookings: list });
      return;
    }
    const list = db.bookings.filter((b) => b.userId === user.id);
    res.json({ bookings: list });
  });

  // Bookings: Create ticket reservation (with real capacity enforcement & 20% VAT MAD math)
  app.post('/api/bookings', (req: AuthenticatedRequest, res) => {
    const eventId = nonEmptyString(req.body?.eventId, 80);
    const tier = req.body?.tier as BookingTier;
    const quantity = Number(req.body?.quantity);
    const attendeeName = nonEmptyString(req.body?.attendeeName, 120);
    const attendeeEmail = req.body?.attendeeEmail;
    const attendeePhone = nonEmptyString(req.body?.attendeePhone, 40);
    const company = typeof req.body?.company === 'string' ? req.body.company.trim().slice(0, 100) : undefined;

    if (
      !eventId ||
      !['standard', 'vip', 'corporate'].includes(tier) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20 ||
      !attendeeName ||
      !isValidEmail(attendeeEmail) ||
      !attendeePhone
    ) {
      res.status(400).json({ error: 'Please complete all required attendee and ticket fields.' });
      return;
    }

    const db = dbStore.getAll();
    const targetEvent = db.events.find((e) => e.id === eventId);
    if (!targetEvent) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    if (targetEvent.status !== 'published') {
      res.status(409).json({ error: 'Event is not currently open for booking.' });
      return;
    }

    const seatsNeeded = tier === 'corporate' ? quantity * 6 : quantity;
    const remaining = targetEvent.capacity - targetEvent.seatsSold;
    if (seatsNeeded > remaining) {
      res.status(409).json({ error: `Only ${remaining} seats remain for this event.` });
      return;
    }

    const unitPriceMAD =
      tier === 'vip'
        ? targetEvent.vipPriceMAD
        : tier === 'corporate'
          ? targetEvent.corporatePriceMAD
          : targetEvent.priceMAD;

    const subtotalMAD = unitPriceMAD * quantity;
    const tvaMAD = Math.round(subtotalMAD * 0.2);
    const totalMAD = subtotalMAD + tvaMAD;

    const newBooking: BookingItem = {
      id: `bkg_${crypto.randomUUID().slice(0, 8)}`,
      reference: generateReference('EP-CASA'),
      eventId: targetEvent.id,
      eventTitle: targetEvent.title,
      eventDate: targetEvent.date,
      venueName: targetEvent.venueName,
      city: targetEvent.city,
      userId: req.user?.id || `guest_${attendeeEmail.trim().toLowerCase()}`,
      attendeeName,
      attendeeEmail: attendeeEmail.trim().toLowerCase(),
      attendeePhone,
      company,
      tier,
      quantity,
      unitPriceMAD,
      subtotalMAD,
      tvaMAD,
      totalMAD,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    dbStore.mutate((draft) => {
      const ev = draft.events.find((e) => e.id === eventId);
      if (ev) {
        ev.seatsSold += seatsNeeded;
        if (ev.seatsSold >= ev.capacity) {
          ev.status = 'sold_out';
        }
      }
      draft.bookings.unshift(newBooking);
    });

    res.status(201).json({ booking: newBooking });
  });

  // Bookings: Cancel reservation & restore capacity
  app.patch('/api/bookings/:id/cancel', requireAuth(), (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    const db = dbStore.getAll();
    const target = db.bookings.find((b) => b.id === id);
    if (!target) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    const event = db.events.find((e) => e.id === target.eventId);
    const isOwner = target.userId === req.user!.id || event?.organizerId === req.user!.id;
    if (!isOwner) {
      res.status(403).json({ error: 'Not authorized to cancel this booking' });
      return;
    }
    if (target.status === 'cancelled') {
      res.json({ booking: target });
      return;
    }

    let updated: BookingItem | undefined;
    dbStore.mutate((draft) => {
      const bk = draft.bookings.find((b) => b.id === id);
      if (!bk) return;
      bk.status = 'cancelled';
      updated = bk;
      const ev = draft.events.find((e) => e.id === bk.eventId);
      if (ev) {
        const seatsToRestore = bk.tier === 'corporate' ? bk.quantity * 6 : bk.quantity;
        ev.seatsSold = Math.max(0, ev.seatsSold - seatsToRestore);
        if (ev.status === 'sold_out' && ev.seatsSold < ev.capacity) {
          ev.status = 'published';
        }
      }
    });

    res.json({ booking: updated });
  });

  // Quotes (RFPs): List relevant quotes
  app.get('/api/quotes', requireAuth(), (req: AuthenticatedRequest, res) => {
    const db = dbStore.getAll();
    const user = req.user!;
    const list = db.quotes.filter((qt) => {
      if (qt.requesterId === user.id) return true;
      if (qt.ownerId === user.id) return true;
      if (user.role === 'organizer' && qt.targetType === 'full_event') return true;
      if (user.role === 'provider' && qt.targetType === 'provider') return true;
      if (user.role === 'venue_owner' && qt.targetType === 'venue') return true;
      return false;
    });
    res.json({ quotes: list });
  });

  // Quotes: Submit RFP / Devis request
  app.post('/api/quotes', (req: AuthenticatedRequest, res) => {
    const targetType = req.body?.targetType as QuoteItem['targetType'];
    const targetId = nonEmptyString(req.body?.targetId, 80) || 'full_event';
    const targetName = nonEmptyString(req.body?.targetName, 140) || 'EVENT PRO Concierge';
    const city = req.body?.city as Exclude<CityId, 'all'>;
    const eventDate = nonEmptyString(req.body?.eventDate, 20);
    const guestCount = Number(req.body?.guestCount);
    const budgetMAD = Number(req.body?.budgetMAD);
    const eventTypeStr = nonEmptyString(req.body?.eventType, 120);
    const requesterName = nonEmptyString(req.body?.requesterName, 120);
    const requesterEmail = req.body?.requesterEmail;
    const requesterPhone = nonEmptyString(req.body?.requesterPhone, 40);
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 1200) : '';

    if (
      !['venue', 'provider', 'full_event'].includes(targetType) ||
      !VALID_CITIES.includes(city) ||
      !eventDate ||
      !Number.isFinite(guestCount) ||
      guestCount < 5 ||
      !Number.isFinite(budgetMAD) ||
      budgetMAD < 1000 ||
      !eventTypeStr ||
      !requesterName ||
      !isValidEmail(requesterEmail) ||
      !requesterPhone
    ) {
      res.status(400).json({ error: 'Please complete all required quote brief fields.' });
      return;
    }

    const db = dbStore.getAll();
    let ownerId = 'usr_org_01';
    if (targetType === 'venue') {
      ownerId = db.venues.find((v) => v.id === targetId)?.ownerId || 'usr_venue_01';
    } else if (targetType === 'provider') {
      ownerId = db.providers.find((p) => p.id === targetId)?.ownerId || 'usr_prov_01';
    }

    const newQuote: QuoteItem = {
      id: `qte_${crypto.randomUUID().slice(0, 8)}`,
      reference: generateReference('DEV-CASA'),
      requesterId: req.user?.id || `guest_${requesterEmail.trim().toLowerCase()}`,
      requesterName,
      requesterEmail: requesterEmail.trim().toLowerCase(),
      requesterPhone,
      targetType,
      targetId,
      targetName,
      ownerId,
      city,
      eventDate,
      guestCount: Math.round(guestCount),
      budgetMAD: Math.round(budgetMAD),
      eventType: { fr: eventTypeStr, ar: eventTypeStr, en: eventTypeStr },
      notes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    dbStore.mutate((draft) => {
      draft.quotes.unshift(newQuote);
    });

    res.status(201).json({ quote: newQuote });
  });

  // Quotes: Respond with proposal in MAD or Accept / Decline
  app.patch('/api/quotes/:id', requireAuth(), (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    const action = req.body?.action as 'quote' | 'accept' | 'decline';
    const proposedPriceMAD = req.body?.proposedPriceMAD !== undefined ? Number(req.body.proposedPriceMAD) : undefined;
    const responseNote = typeof req.body?.responseNote === 'string' ? req.body.responseNote.trim().slice(0, 600) : undefined;

    if (!['quote', 'accept', 'decline'].includes(action)) {
      res.status(400).json({ error: 'Invalid quote action' });
      return;
    }

    const db = dbStore.getAll();
    const target = db.quotes.find((q) => q.id === id);
    if (!target) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    const user = req.user!;
    const canRespond =
      target.ownerId === user.id ||
      (user.role === 'provider' && target.targetType === 'provider') ||
      (user.role === 'venue_owner' && target.targetType === 'venue') ||
      (user.role === 'organizer' && target.targetType === 'full_event');
    const isRequester = target.requesterId === user.id;

    if (action === 'quote' && !canRespond) {
      res.status(403).json({ error: 'Only the assigned partner can submit a quote offer.' });
      return;
    }
    if (action === 'accept' && !isRequester && !canRespond) {
      res.status(403).json({ error: 'Not authorized to accept this quote.' });
      return;
    }
    if (action === 'decline' && !isRequester && !canRespond) {
      res.status(403).json({ error: 'Not authorized to decline this quote.' });
      return;
    }

    if (action === 'quote' && (!Number.isFinite(proposedPriceMAD) || (proposedPriceMAD ?? 0) < 500)) {
      res.status(400).json({ error: 'Valid proposed MAD amount (min 500 MAD) is required.' });
      return;
    }

    let updated: QuoteItem | undefined;
    dbStore.mutate((draft) => {
      const q = draft.quotes.find((item) => item.id === id);
      if (!q) return;
      if (action === 'quote') {
        q.proposedPriceMAD = Math.round(proposedPriceMAD!);
        q.responseNote = responseNote;
        q.status = 'quoted';
      } else if (action === 'accept') {
        q.status = 'accepted';
      } else if (action === 'decline') {
        q.status = 'declined';
      }
      updated = q;
    });

    if (!updated) {
      res.status(404).json({ error: 'Quote not found.' });
      return;
    }

    res.json({ quote: updated });
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EVENT PRO server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EVENT PRO server:', err);
  process.exit(1);
});
