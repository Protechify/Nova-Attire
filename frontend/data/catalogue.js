import { shopProducts } from './shopData';

// Existing men's fixtures support UI review. Owner-managed collections start empty.
export const womenReadyMadeProducts = [];
export const tailoringDesigns = [];

export function getCatalogueProducts(audience = 'Women') {
  return audience === 'Men'
    ? shopProducts.filter((product) => product.audience === 'Men')
    : womenReadyMadeProducts;
}

export function getCatalogueDesigns(category) {
  return tailoringDesigns.filter((design) => design.category === category);
}
