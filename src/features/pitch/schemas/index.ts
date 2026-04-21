import { z } from "zod";

/**
 * Lược đồ validation cho cụm sân (Venue)
 */
export const venueSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  address: z.string(),
  district: z.string(),
  image_url: z.string().url().nullable(),
  description: z.string().nullable(),
  amenities: z.array(z.string()).default([]),
  rating: z.number().default(4.5),
  review_count: z.number().default(0),
});

/**
 * Lược đồ validation cho sân con (Pitch) kết hợp Venue
 */
export const pitchSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  venue_id: z.string().uuid(),
  category_id: z.number(),
  status: z.enum(["available", "maintenance", "closed"]).default("available"),
  venues: venueSchema.optional(), // Join data từ bảng venues
  pitch_categories: z.object({
    name: z.string(),
    base_price: z.number(),
  }).optional(),
});

export type VenueModel = z.infer<typeof venueSchema>;
export type PitchModel = z.infer<typeof pitchSchema>;
