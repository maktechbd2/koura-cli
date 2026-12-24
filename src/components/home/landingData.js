import { Armchair, Droplets, Hammer, LampCeiling, ShieldCheck, Wrench, Zap } from 'lucide-react';
import { ROUTES } from '../../config';
import { ALL_CATALOG_SERVICES } from '../catalog/catalogRegistry';

export const LANDING_ASSET_PATH = '/assets/landing';

export const SOLUTION_IMAGES = {
  cleaning: {
    webp: `${LANDING_ASSET_PATH}/solution-cleaning.webp`,
    png: `${LANDING_ASSET_PATH}/solution-cleaning.png`,
    width: 511,
    height: 495,
  },
  laundry: {
    webp: `${LANDING_ASSET_PATH}/solution-laundry.webp`,
    png: `${LANDING_ASSET_PATH}/solution-laundry.png`,
    width: 350,
    height: 288,
  },
};

export const ALL_CATEGORIES_VALUE = 'all';

export const CATEGORY_ITEMS = [
  {
    id: 'lighting',
    title: 'Lighting',
    path: ROUTES.LIGHTING,
    image: `${LANDING_ASSET_PATH}/category-lighting.png`,
    imageAlt: 'Warm pendant lights hanging in a modern interior',
  },
  {
    id: 'security',
    title: 'Security',
    path: ROUTES.SECURITY,
    image: `${LANDING_ASSET_PATH}/category-security.png`,
    imageAlt: 'Classic wooden front doors on a residential building',
  },
  {
    id: 'closets',
    title: 'Closets',
    path: ROUTES.CLOSETS,
    image: `${LANDING_ASSET_PATH}/category-closets.png`,
    imageAlt: 'A tidy modern walk-in closet with empty hangers',
  },
  {
    id: 'fence',
    title: 'Fence',
    path: ROUTES.FENCE,
    image: `${LANDING_ASSET_PATH}/article-repairs.png`,
    imageAlt: 'A professional completing a home repair',
  },
  {
    id: 'deck',
    title: 'Deck',
    path: ROUTES.DECK,
    image: `${LANDING_ASSET_PATH}/article-maintenance.png`,
    imageAlt: 'A professional maintaining a home surface',
  },
  {
    id: 'basement',
    title: 'Basement',
    path: ROUTES.BASEMENT,
    image: `${LANDING_ASSET_PATH}/article-winter.png`,
    imageAlt: 'A professional inspecting a home utility space',
  },
  {
    id: 'appliances',
    title: 'Appliances',
    path: ROUTES.APPLIANCES,
    image: `${LANDING_ASSET_PATH}/service-electrical.png`,
    imageAlt: 'A professional repairing a household appliance connection',
  },
  {
    id: 'garage',
    title: 'Garage',
    path: ROUTES.GARAGE,
    image: `${LANDING_ASSET_PATH}/article-routine.png`,
    imageAlt: 'A professional performing routine home maintenance',
  },
  {
    id: 'garden',
    title: 'Garden',
    path: ROUTES.GARDEN,
    image: `${LANDING_ASSET_PATH}/article-maintenance.png`,
    imageAlt: 'A professional maintaining an outdoor home area',
  },
  {
    id: 'flooring',
    title: 'Flooring',
    path: ROUTES.FLOORING,
    image: `${LANDING_ASSET_PATH}/article-repairs.png`,
    imageAlt: 'A professional completing an interior surface repair',
  },
  {
    id: 'windows',
    title: 'Windows',
    path: ROUTES.WINDOWS,
    image: `${LANDING_ASSET_PATH}/solution-cleaning.png`,
    imageAlt: 'A professional cleaning a home interior',
  },
  {
    id: 'doors',
    title: 'Doors',
    path: ROUTES.DOORS,
    image: `${LANDING_ASSET_PATH}/category-security.png`,
    imageAlt: 'A modern secured exterior door',
  },
  {
    id: 'kitchen',
    title: 'Kitchen',
    path: ROUTES.KITCHEN,
    image: `${LANDING_ASSET_PATH}/solution-cleaning.png`,
    imageAlt: 'A kitchen cleaning service in progress',
  },
  {
    id: 'bathroom',
    title: 'Bathroom',
    path: ROUTES.BATHROOM,
    image: `${LANDING_ASSET_PATH}/service-faucet.png`,
    imageAlt: 'A professional fitting a bathroom faucet',
  },
  {
    id: 'walls-ceilings',
    title: 'Walls & Ceilings',
    path: ROUTES.WALLS_CEILINGS,
    image: `${LANDING_ASSET_PATH}/service-electrical.png`,
    imageAlt: 'A professional working on an interior wall',
  },
];

export const HEADER_CATEGORIES = CATEGORY_ITEMS.map(({ title }) => title);

export const CATEGORY_ROUTES = Object.fromEntries(
  CATEGORY_ITEMS.map(({ title, path }) => [title, path]),
);

const LANDING_TOP_SERVICE_IDS = [
  'indoor-lighting-ceiling-light-installation',
  'indoor-lighting-chandelier-installation',
  'security-camera-services-camera-installation',
  'outdoor-lighting-porch-lights',
];

export const SERVICE_ITEMS = LANDING_TOP_SERVICE_IDS.map((serviceId) =>
  ALL_CATALOG_SERVICES.find((service) => service.id === serviceId),
).filter(Boolean);

export const SERVICE_CAPABILITIES = [
  { id: 'plumbing', label: 'Wet / Plumbing Services', icon: Droplets },
  { id: 'carpentry', label: 'Dry / Carpentry Services', icon: Hammer },
  { id: 'electrical', label: 'Electrical Repairs & Installations', icon: Zap },
  { id: 'furniture', label: 'Furniture Assembly & Installation', icon: Armchair },
];

export const TRUST_ITEMS = [
  {
    id: 'experts',
    number: '01',
    title: 'Skilled & Certified Experts',
    body:
      'Our experienced technicians handle every job with precision, professionalism, and attention to detail.',
  },
  {
    id: 'solutions',
    number: '02',
    title: 'Complete Home Solutions',
    body:
      'From plumbing and carpentry to electrical work and furniture assembly, everything is available under one roof.',
  },
  {
    id: 'pricing',
    number: '03',
    title: 'Transparent Pricing',
    body:
      'Enjoy fair, upfront pricing with no hidden charges, so you always know what to expect.',
  },
  {
    id: 'scheduling',
    number: '04',
    title: 'Fast & Flexible Scheduling',
    body:
      'Book appointments at your convenience with prompt arrival and efficient service.',
  },
  {
    id: 'satisfaction',
    number: '05',
    title: '100% Satisfaction Guaranteed',
    body:
      'We stand behind our work and ensure every service is completed to the highest standard.',
  },
];

export const FEATURE_ICON_MAP = {
  lighting: LampCeiling,
  security: ShieldCheck,
  closets: Wrench,
};
