// Size codes preserve the inherited transaction contract's integer variant key.
// They are NOT garment weights: 1=one size, 2=S, 3=M, 4=L, 5=XL, 6=XXL, 750=750 ml.
export const wildlifeCollection = [
  {
    slug: 'tshirts',
    name: 'T-shirts',
    products: [
      { slug: 'tiger-trails-tee', name: 'Tiger Trails Tee', price: 899, photo: 0, apparel: true },
      {
        slug: 'each-one-counts-polo',
        name: 'Each One Counts Polo',
        price: 1099,
        photo: 2,
        apparel: true,
      },
    ],
  },
  {
    slug: 'full-sleeve',
    name: 'Full sleeve',
    products: [
      {
        slug: 'glide-full-sleeve',
        name: 'Glide Full Sleeve',
        price: 1299,
        photo: 3,
        apparel: true,
      },
    ],
  },
  {
    slug: 'regular-tshirt',
    name: 'Regular T-shirts',
    products: [
      {
        slug: 'forest-guardian-polo',
        name: 'Forest Guardian Polo',
        price: 999,
        photo: 2,
        apparel: true,
      },
    ],
  },
  {
    slug: 'fridge-magnets',
    name: 'Fridge magnets',
    products: [
      {
        slug: 'tiger-country-magnet',
        name: 'Tiger Country Magnet',
        price: 249,
        photo: 5,
        apparel: false,
      },
    ],
  },
  {
    slug: 'key-chains',
    name: 'Key chains',
    products: [
      {
        slug: 'forest-trail-keychain',
        name: 'Forest Trail Keychain',
        price: 299,
        photo: 6,
        apparel: false,
      },
    ],
  },
  {
    slug: 'caps',
    name: 'Caps',
    products: [
      {
        slug: 'wild-at-heart-cap',
        name: 'Wild at Heart Cap',
        price: 599,
        photo: 7,
        apparel: false,
      },
    ],
  },
  {
    slug: 'water-bottles',
    name: 'Water bottles',
    products: [
      {
        slug: 'evergreen-trail-bottle',
        name: 'Evergreen Trail Bottle',
        price: 799,
        photo: 8,
        apparel: false,
      },
    ],
  },
] as const;
