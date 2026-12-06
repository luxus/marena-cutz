import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod/v4';

const serviceSchema = z.object({
  serviceId: z.string().optional(),
  name: z.string(),
  duration: z.string().optional().default(''),
  price: z.string(),
  featured: z.boolean().optional().default(false),
  inquiryOnEmpty: z.boolean().optional().default(false),
  image: z.string().optional(),
});

const galleryItemSchema = z.object({
  image: z.string(),
  caption: z.string().optional().default(''),
});

const barbers = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/barbers' }),
  schema: z.object({
    name: z.string(),
    staffId: z.string().optional(),
    position: z.string().optional().default(''),
    image: z.string().optional().default(''),
    about: z.string().optional().default(''),
    order: z.number().optional().default(0),
    enabled: z.boolean().optional().default(true),
    gallery: z.array(galleryItemSchema).optional().default([]),
    services: z.array(serviceSchema).optional().default([]),
  }),
});

export const collections = {
  barbers,
};
