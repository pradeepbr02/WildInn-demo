import { safariPath } from '../lib/paths.js';
export const DESTINATIONS = [
  {
    id: 'kabini',
    name: 'Kabini',
    description: "Kabini is one of South India's finest wildlife destinations known for tiger sightings, black panthers, elephants and riverside luxury lodges.",
    heroImage: safariPath('/img/hero-kabini.webp'),
    imagePosition: 'object-[8%_42%] sm:object-[center_30%]',
    packages: [
      {
        name: 'Resort Stay - Romantic Wild',
        duration: '2 Days • 1 Night',
        price: '₹40,000',
        unit: 'Per Couple',
        highlights: ['Luxury Resort', '2 Jeep Safaris', 'All Meals', 'Riverside Stay']
      },
      {
        name: 'Kabini Wildlife Tour',
        duration: '2 Days • 1 Night',
        price: '₹12,000',
        unit: 'Per Head',
        highlights: ['Stay Included', '2 Safaris', 'Nature Walk', 'Meals Included']
      },
      {
        name: 'Kabini Retreat',
        duration: '2 Days • 1 Night',
        price: '₹8,999',
        unit: 'Per Head',
        highlights: ['Stay', '1 Safari', 'Nature Walk', 'Meals']
      }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1602491453631-e2a5ad90a131?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1534145946892-747cc15db999?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=800&q=80'
    ],
    bestMonths: [3, 4, 5, 10, 11, 12]
  },
  {
    id: 'bandipur',
    name: 'Bandipur',
    description: "Experience the magical forests of Bandipur National Park. Known for its thriving population of tigers, leopards, and large herds of Indian elephants.",
    heroImage: safariPath('/img/hero-bandipur.webp'),
    imagePosition: 'object-[42%_38%] sm:object-[45%_32%]',
    packages: [
      {
        name: 'Romantic Retreat',
        duration: '2 Days • 1 Night',
        price: '₹19,999',
        unit: 'Per Couple',
        highlights: ['Luxury Resort', 'Safaris', 'All Meals', 'Scenic Views']
      },
      {
        name: 'Bandipur Wildlife Tour',
        duration: '2 Days • 1 Night',
        price: '₹12,000',
        unit: 'Per Head',
        highlights: ['Stay Included', '2 Safaris', 'Nature Walk', 'Meals Included']
      },
      {
        name: 'Bandipur Retreat',
        duration: '2 Days • 1 Night',
        price: '₹8,999',
        unit: 'Per Head',
        highlights: ['Stay', '1 Safari', 'Nature Walk', 'Meals']
      }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618773928120-2c14f2932b13?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1547970894-3f8ae3615968?auto=format&fit=crop&w=800&q=80'
    ],
    bestMonths: [3, 4, 5, 10, 11, 12]
  },
  {
    id: 'masinagudi',
    name: 'Masinagudi & Mudumalai',
    description: "Explore the spectacular Mudumalai Tiger Reserve and the serene landscapes of Masinagudi. Deep jungles, varied terrain, and rich wildlife in the shadow of the Nilgiris.",
    heroImage: safariPath('/img/pexels-samirusandeepa-38147409.webp'),
    imagePosition: 'object-[center_10%]',
    packages: [
      {
        name: 'Retreat',
        duration: '2 Days • 1 Night',
        price: '₹4,999',
        unit: 'Per Head',
        highlights: ['Stay', 'Nature Walk', 'Meals', 'Mountain Views']
      }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1602491453631-e2a5ad90a131?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1534145946892-747cc15db999?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'
    ],
    bestMonths: [1, 2, 3, 4, 10, 11, 12]
  },
  {
    id: 'bhadra',
    name: 'Bhadra Tiger Reserve',
    description: "Evergreen forests of the central Western Ghats around the Bhadra reservoir — tigers, leopards, and large herds of gaur and elephant across one of India's best-recovered habitats.",
    heroImage: safariPath('/img/hero-bhadra.webp'),
    imagePosition: 'object-[12%_40%] sm:object-[35%_38%]',
    packages: [
      {
        name: 'Retreat',
        duration: '2 Days • 1 Night',
        price: '₹7,499',
        unit: 'Per Head',
        highlights: ['Stay', '1 Safari', 'Nature Walk', 'Meals']
      },
      {
        name: 'Wildlife Tour',
        duration: '2 Days • 1 Night',
        price: '₹8,999',
        unit: 'Per Head',
        highlights: ['Stay Included', '2 Safaris', 'Nature Walk', 'Meals Included']
      }
    ],
    gallery: [],
    bestMonths: [1, 2, 3, 10, 11, 12]
  },
  {
    id: 'periyar',
    name: 'Periyar Tiger Reserve',
    description: "Kerala's most celebrated reserve, where elephant herds and gaur come down to Periyar Lake and boat safaris drift through drowned forest at first light.",
    heroImage: safariPath('/img/hero-periyar.webp'),
    imagePosition: 'object-[55%_42%] sm:object-[58%_28%]',
    packages: [
      {
        name: 'Romantic Wild',
        duration: '2 Days • 1 Night',
        price: '₹17,000',
        unit: 'Per Couple',
        highlights: ['Luxury Resort', 'Boat Safari', 'Guided Trek', 'All Meals']
      },
      {
        name: 'Retreat',
        duration: '2 Days • 1 Night',
        price: '₹7,499',
        unit: 'Per Head',
        highlights: ['Stay', '1 Safari', 'Nature Walk', 'Meals']
      }
    ],
    gallery: [],
    bestMonths: [1, 2, 3, 4, 9, 10, 11, 12]
  },
  {
    id: 'thekkady-gavi',
    name: 'Thekkady & Gavi',
    description: "The spice-hill gateway to Periyar paired with Gavi's misty grasslands — Nilgiri tahr, lion-tailed macaque, and guided treks through cardamom country.",
    heroImage: safariPath('/img/pexels-sachin-nihcas-1318516-7594669.webp'),
    imagePosition: 'object-center',
    packages: [
      {
        name: 'Romantic Wild',
        duration: '2 Days • 1 Night',
        price: '₹17,000',
        unit: 'Per Couple',
        highlights: ['Luxury Resort', 'Gavi Day Trip', 'Spice Plantation Visit', 'All Meals']
      },
      {
        name: 'Retreat',
        duration: '2 Days • 1 Night',
        price: '₹7,499',
        unit: 'Per Head',
        highlights: ['Stay', 'Guided Trek', 'Nature Walk', 'Meals']
      }
    ],
    gallery: [],
    bestMonths: [1, 2, 3, 4, 9, 10, 11, 12]
  },
  {
    id: 'parambikulam',
    name: 'Parambikulam Tiger Reserve',
    description: "A pristine reserve cradled in the Anamalai hills — grizzled giant squirrels, big herds of gaur, and the 450-year-old Kannimara teak, one of the oldest in the world.",
    heroImage: safariPath('/img/pexels-isharakasthuriarachchi-18065167.webp'),
    imagePosition: 'object-center',
    packages: [
      {
        name: 'Retreat',
        duration: '2 Days • 1 Night',
        price: '₹12,499',
        unit: 'Per Head',
        highlights: ['Forest Stay', 'Safari', 'Bamboo Rafting', 'Meals']
      }
    ],
    gallery: [],
    bestMonths: [1, 2, 3, 4, 9, 10, 11, 12]
  }
];

export const COMING_SOON = [
  {
    id: 'brt',
    name: 'Biligiri Ranganatha Swamy (BRT)',
    description: 'A unique confluence of the Western and Eastern Ghats.',
    image: safariPath('/img/pexels-leon-aschemann-734730704-27834738.webp'),
    imagePosition: 'object-center',
  },
  {
    id: 'anamalai',
    name: 'Anamalai Tiger Reserve',
    description: 'Vast rainforests and incredible endemic biodiversity.',
    image: safariPath('/img/pexels-leon-aschemann-734730704-29186371.webp'),
    imagePosition: 'object-[center_55%]',
  }
];
