import { money, variantLabel, type Category, type Product } from './types';

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const genericWords = new Set([
  'wild',
  'forest',
  'tiger',
  'wildlife',
  'regular',
  'full',
  'sleeve',
  'tee',
  'tshirt',
  'shirt',
  'polo',
  'cap',
  'hat',
  'bottle',
  'magnet',
  'keychain',
  'key',
  'chain',
  'water',
  'fridge',
]);

export function matchAssistantProducts(question: string, products: Product[]) {
  const text = ` ${normalize(question)} `;
  const contains = (name: string) => Boolean(name) && text.includes(` ${name} `);
  const exact = products.filter((product) =>
    [product.name, product.slug, ...product.variants.map((variant) => variant.sku)].some((name) =>
      contains(normalize(name)),
    ),
  );
  if (exact.length) return exact;
  return products.filter((product) =>
    normalize(product.name)
      .split(' ')
      .some((word) => word.length >= 4 && !genericWords.has(word) && contains(word)),
  );
}

function requestedApparelSize(question: string) {
  const value =
    question.match(/\b(?:size\s+|(?:in|and)\s+)(xxl|xl|l|m|s|small|medium|large)\b/i)?.[1] ??
    question.match(/^\s*(xxl|xl|l|m|s|small|medium|large)\s*\??$/i)?.[1];
  const code = value?.toUpperCase();
  return code && ({ SMALL: 'S', MEDIUM: 'M', LARGE: 'L' }[code] ?? code);
}

export function isProductFollowUp(question: string) {
  return (
    Boolean(requestedApparelSize(question)) ||
    /\b(?:it|this|that|these|those|sizes?|fits?|fit|materials?|fabric|cotton|wash|care|made|cost|how much|price|stock|colou?rs?|details?|available|small|medium|large|xl|xxl)\b/i.test(
      question,
    )
  );
}

const categoryTerms: Record<string, RegExp> = {
  'full-sleeve': /\b(?:full|long) sleeves?\b/,
  'regular-tshirt': /\bregular (?:t ?shirts?|tees?)\b/,
  'fridge-magnets': /\bmagnets?\b/,
  'key-chains': /\bkey ?(?:chains?|rings?)\b/,
  caps: /\b(?:caps?|hats?)\b/,
  'water-bottles': /\bbottles?\b/,
};

export function assistantCatalogSelection(
  question: string,
  products: Product[],
  categories: Category[],
) {
  const text = normalize(question);
  const category =
    categories.find((entry) => categoryTerms[entry.slug]?.test(text)) ??
    categories.find((entry) => ` ${text} `.includes(` ${normalize(entry.name)} `));
  if (category && category.slug !== 'tshirts') {
    return { products: products.filter((p) => p.category === category.slug), category };
  }
  if (/\bpolos?\b/.test(text))
    return { products: products.filter((p) => /\bpolo\b/i.test(p.name)) };
  if (category || /\b(?:t ?shirts?|tees?)\b/.test(text)) {
    return {
      products: products.filter((p) =>
        ['tshirts', 'regular-tshirt', 'full-sleeve'].includes(p.category),
      ),
      category,
    };
  }
  return { products };
}

export function assistantProductSummary(product: Product, question: string) {
  const size = requestedApparelSize(question);
  if (size) {
    const variant = product.variants.find((option) => variantLabel(option).toUpperCase() === size);
    if (!variant)
      return `${product.name} doesn’t list size ${size}. See the product page for its options.`;
    return `${product.name} in ${size} costs ${money(variant.pricePaise)} and is ${variant.inStock ? 'in stock' : 'sold out'}.`;
  }
  const lines = [product.name];
  if (product.description?.trim()) lines.push(product.description.trim().slice(0, 550));
  if (/\b(?:materials?|fabric|cotton|wash|care|made of)\b/i.test(question)) {
    const materials = product.ingredients?.filter(Boolean).join(', ');
    lines.push(
      materials
        ? `Materials and care: ${materials}`
        : 'Material and care specifications are awaiting confirmation.',
    );
  }
  if (product.variants.length) {
    lines.push(
      product.variants
        .slice(0, 8)
        .map(
          (variant) =>
            `${variantLabel(variant)} · ${money(variant.pricePaise)}${variant.inStock ? '' : ' · Sold out'}`,
        )
        .join('\n'),
    );
    if (product.variants.length > 8) lines.push('See the product page for more options.');
  } else {
    lines.push('This item has no purchasable options listed yet.');
  }
  return lines.join('\n\n');
}
