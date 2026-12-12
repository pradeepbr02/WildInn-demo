import { DESTINATIONS } from './destinationsData.js';

export const origin = 'https://wildinn.in';
export const safariImage = '/safari/img/hero-destinations.webp';
const experiences = '/safari/experiences';

const pages = [
  {
    path: '/safari',
    title: 'Wildlife Safari Booking in South India',
    description:
      'Plan guided wildlife safaris in Kabini, Bandipur, Masinagudi and other South Indian destinations with Wild Inn.',
  },
  {
    path: experiences,
    title: 'South India Wildlife Safari Packages & Destinations',
    description:
      'Compare Wild Inn safari destinations and packages across Kabini, Bandipur, Mudumalai, Bhadra, Periyar and the Western Ghats.',
  },
  {
    path: '/safari/about',
    title: 'About Wild Inn’s Guided Wildlife Safaris',
    description:
      'Meet Wild Inn’s team and learn how we plan guided wildlife journeys across South India.',
  },
  {
    path: '/safari/gallery',
    title: 'South India Safari Wildlife Photo Gallery',
    description:
      'See wildlife and landscapes from Wild Inn’s safari journeys in Kabini, Bandipur and Masinagudi.',
  },
  {
    path: '/safari/reels',
    title: 'South India Safari Films',
    description: 'Watch short films from Wild Inn’s wildlife safari journeys across South India.',
  },
  {
    path: '/safari/contact',
    title: 'Plan Your South India Wildlife Safari',
    description:
      'Ask Wild Inn about destinations, safari packages and dates for your next wildlife trip in South India.',
  },
];

export const safariDestinations = DESTINATIONS.map((destination) => ({
  path: `${experiences}/${destination.id}`,
  title: `${destination.name} Wildlife Safari Packages`,
  description: destination.description,
  image: destination.heroImage,
  destination,
}));

export const safariSearchPages = [
  ...pages.map((page) => ({ ...page, image: safariImage })),
  ...safariDestinations,
];

/** @param {string} path */
export function safariSearchPage(path) {
  return safariSearchPages.find((page) => page.path === path.replace(/\/+$/, ''));
}
