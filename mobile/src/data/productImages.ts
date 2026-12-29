import { ImageSourcePropType } from 'react-native';

export const PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {
  'ro-purifier-white': require('../../assets/products/ro-purifier-white.jpg'),
  'ro-purifier-black': require('../../assets/products/ro-purifier-black.jpg'),
  'alkaline-purifier': require('../../assets/products/alkaline-purifier.jpg'),
  'water-dispenser-floor': require('../../assets/products/water-dispenser-floor.jpg'),
  'water-dispenser-tabletop': require('../../assets/products/water-dispenser-tabletop.jpg'),
  'booster-pump': require('../../assets/products/booster-pump.jpg'),
  'sediment-carbon-filters': require('../../assets/products/sediment-carbon-filters.png'),
  'ro-membrane': require('../../assets/products/ro-membrane.png'),
  'alkaline-cartridge': require('../../assets/products/alkaline-cartridge.png'),
  'spares-kit': require('../../assets/products/spares-kit.png'),
};

export function getProductImage(imageKey: string): ImageSourcePropType {
  return PRODUCT_IMAGES[imageKey] || PRODUCT_IMAGES['ro-purifier-white'];
}
