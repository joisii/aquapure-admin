
import type { ProductInput } from '../services/productAdmin';

const images = {
  Purifiers:
    'https://res.cloudinary.com/qfvvknb4/image/upload/v1796141483/waterpurifier.jpg',
  Dispensers:
    'https://res.cloudinary.com/qfvvknb4/image/upload/v1796141470/waterdispenser.jpg',
  Pumps:
    'https://res.cloudinary.com/qfvvknb4/image/upload/v1796141483/waterpump.webp',
  Filters:
    'https://res.cloudinary.com/qfvvknb4/image/upload/v1796141470/filter_catridge.jpg',
  Spares:
    'https://res.cloudinary.com/qfvvknb4/image/upload/v1796141470/spare_parts.jpg',
};

type SeedProduct = {
  id: string;
  data: ProductInput;
};

function makeProduct(
  id: string,
  name: string,
  category: keyof typeof images,
  price: number,
  stock: number,
  description: string
): SeedProduct {
  return {
    id,
    data: {
      name,
      category,
      price,
      stock,
      description,
      image: images[category],
      active: true,
    },
  };
}

export const productSeedData: SeedProduct[] = [
  // 15 WATER PURIFIERS
  makeProduct('aqua-purifier-01', 'AquaPure RO+UV Classic', 'Purifiers', 12499, 20, 'RO and UV purification system for everyday family drinking water.'),
  makeProduct('aqua-purifier-02', 'AquaPure RO+UV Max', 'Purifiers', 15999, 15, 'Multi-stage RO and UV purifier with advanced water filtration.'),
  makeProduct('aqua-purifier-03', 'AquaPure RO+UF Smart', 'Purifiers', 13999, 18, 'RO and UF purification for improved drinking water quality.'),
  makeProduct('aqua-purifier-04', 'AquaPure UV Shield', 'Purifiers', 7499, 22, 'UV-based water purification for compatible water sources.'),
  makeProduct('aqua-purifier-05', 'AquaPure Grand Family', 'Purifiers', 18499, 12, 'High-capacity multi-stage water purifier for family use.'),
  makeProduct('aqua-purifier-06', 'AquaPure Compact RO', 'Purifiers', 10999, 25, 'Compact reverse osmosis purifier for modern kitchens.'),
  makeProduct('aqua-purifier-07', 'AquaPure Alkaline RO', 'Purifiers', 21999, 10, 'RO purifier with an alkaline mineral enhancement stage.'),
  makeProduct('aqua-purifier-08', 'AquaPure Copper RO', 'Purifiers', 19999, 11, 'RO purification system with a copper storage feature.'),
  makeProduct('aqua-purifier-09', 'AquaPure Mineral Plus', 'Purifiers', 16999, 16, 'Multi-stage purifier with mineral enhancement filtration.'),
  makeProduct('aqua-purifier-10', 'AquaPure Wall Mount UV', 'Purifiers', 8999, 19, 'Wall-mounted UV purifier for suitable municipal water supplies.'),
  makeProduct('aqua-purifier-11', 'AquaPure Premium RO', 'Purifiers', 23999, 8, 'Premium multi-stage reverse osmosis water purifier.'),
  makeProduct('aqua-purifier-12', 'AquaPure Basic UF', 'Purifiers', 5999, 30, 'Entry-level UF filtration system for compatible water sources.'),
  makeProduct('aqua-purifier-13', 'AquaPure Smart Display RO', 'Purifiers', 20499, 9, 'RO purifier with a modern digital display and multi-stage filtration.'),
  makeProduct('aqua-purifier-14', 'AquaPure Stainless Storage RO', 'Purifiers', 18999, 13, 'Multi-stage RO purifier with a durable storage design.'),
  makeProduct('aqua-purifier-15', 'AquaPure Home Pro', 'Purifiers', 17499, 14, 'Home water purifier designed for regular family use.'),

  // 10 WATER DISPENSERS
  makeProduct('aqua-dispenser-01', 'AquaPure Hot and Cold Dispenser', 'Dispensers', 8999, 15, 'Floor-standing dispenser providing hot and cold water.'),
  makeProduct('aqua-dispenser-02', 'AquaPure Tabletop Dispenser', 'Dispensers', 3999, 20, 'Compact tabletop water dispenser for home or office.'),
  makeProduct('aqua-dispenser-03', 'AquaPure Bottom Load Dispenser', 'Dispensers', 12999, 8, 'Bottom-loading dispenser designed for convenient bottle replacement.'),
  makeProduct('aqua-dispenser-04', 'AquaPure Three Tap Dispenser', 'Dispensers', 10499, 10, 'Three-tap dispenser for hot, normal and cold water.'),
  makeProduct('aqua-dispenser-05', 'AquaPure Office Dispenser', 'Dispensers', 11499, 12, 'Water dispenser suitable for office and shared spaces.'),
  makeProduct('aqua-dispenser-06', 'AquaPure Mini Cooler', 'Dispensers', 6999, 17, 'Compact water cooling dispenser for small spaces.'),
  makeProduct('aqua-dispenser-07', 'AquaPure Stainless Dispenser', 'Dispensers', 9499, 9, 'Water dispenser with a stainless-steel exterior finish.'),
  makeProduct('aqua-dispenser-08', 'AquaPure Premium Cooler', 'Dispensers', 14999, 7, 'Premium water dispenser with hot and cold water options.'),
  makeProduct('aqua-dispenser-09', 'AquaPure Floor Stand Dispenser', 'Dispensers', 7999, 14, 'Floor-standing water dispenser for everyday use.'),
  makeProduct('aqua-dispenser-10', 'AquaPure Compact Hot Water Unit', 'Dispensers', 5499, 18, 'Compact hot water dispensing unit for home use.'),

  // 8 WATER PUMPS
  makeProduct('aqua-pump-01', 'AquaPure RO Booster Pump 75 GPD', 'Pumps', 1899, 30, 'Booster pump compatible with selected domestic RO systems.'),
  makeProduct('aqua-pump-02', 'AquaPure RO Booster Pump 100 GPD', 'Pumps', 2299, 25, 'Higher-capacity booster pump for compatible RO purifiers.'),
  makeProduct('aqua-pump-03', 'AquaPure High Pressure Pump', 'Pumps', 3499, 12, 'High-pressure pump for compatible water purification equipment.'),
  makeProduct('aqua-pump-04', 'AquaPure Domestic Pressure Pump', 'Pumps', 4299, 10, 'Domestic water pressure pump for suitable installations.'),
  makeProduct('aqua-pump-05', 'AquaPure Compact RO Pump', 'Pumps', 1599, 28, 'Compact replacement pump for compatible RO systems.'),
  makeProduct('aqua-pump-06', 'AquaPure Heavy Duty Booster', 'Pumps', 4999, 8, 'Heavy-duty booster pump for compatible purification systems.'),
  makeProduct('aqua-pump-07', 'AquaPure Pump Adapter Kit', 'Pumps', 799, 35, 'Replacement pump adapter kit for compatible RO equipment.'),
  makeProduct('aqua-pump-08', 'AquaPure Automatic Water Pump', 'Pumps', 5499, 9, 'Automatic water pump designed for suitable domestic applications.'),

  // 10 FILTERS
  makeProduct('aqua-filter-01', 'AquaPure Sediment Filter 10 Inch', 'Filters', 299, 60, 'Replacement sediment filter for compatible purifier systems.'),
  makeProduct('aqua-filter-02', 'AquaPure CTO Carbon Filter', 'Filters', 499, 50, 'Carbon block filter for reducing selected taste and odour impurities.'),
  makeProduct('aqua-filter-03', 'AquaPure GAC Carbon Filter', 'Filters', 399, 55, 'Granular activated carbon replacement filter.'),
  makeProduct('aqua-filter-04', 'AquaPure RO Membrane 75 GPD', 'Filters', 1499, 20, '75 GPD reverse osmosis membrane for compatible RO systems.'),
  makeProduct('aqua-filter-05', 'AquaPure RO Membrane 100 GPD', 'Filters', 1899, 16, '100 GPD replacement RO membrane for compatible systems.'),
  makeProduct('aqua-filter-06', 'AquaPure UF Membrane Filter', 'Filters', 699, 30, 'UF membrane replacement filter for compatible water purifiers.'),
  makeProduct('aqua-filter-07', 'AquaPure Inline Carbon Filter', 'Filters', 599, 35, 'Inline carbon filter for compatible purification equipment.'),
  makeProduct('aqua-filter-08', 'AquaPure Mineral Cartridge', 'Filters', 899, 25, 'Mineral enhancement cartridge for compatible purifier models.'),
  makeProduct('aqua-filter-09', 'AquaPure Pre Filter Cartridge', 'Filters', 349, 45, 'Pre-filtration cartridge for compatible domestic RO systems.'),
  makeProduct('aqua-filter-10', 'AquaPure Post Carbon Filter', 'Filters', 549, 32, 'Post-carbon filter for compatible RO purifier installations.'),

  // 7 SPARE PARTS
  makeProduct('aqua-spare-01', 'AquaPure RO Water Tap', 'Spares', 299, 40, 'Replacement dispensing tap for compatible water purifiers.'),
  makeProduct('aqua-spare-02', 'AquaPure Food Grade Pipe Set', 'Spares', 399, 35, 'Food-grade replacement tubing for compatible purifier installations.'),
  makeProduct('aqua-spare-03', 'AquaPure RO Connector Set', 'Spares', 249, 50, 'Replacement connectors for compatible RO water systems.'),
  makeProduct('aqua-spare-04', 'AquaPure Storage Tank 8L', 'Spares', 1999, 12, 'Replacement storage tank for compatible domestic RO systems.'),
  makeProduct('aqua-spare-05', 'AquaPure SMPS Power Supply', 'Spares', 799, 20, 'Replacement power supply for compatible water purifiers.'),
  makeProduct('aqua-spare-06', 'AquaPure Solenoid Valve', 'Spares', 499, 25, 'Replacement solenoid valve for compatible purifier models.'),
  makeProduct('aqua-spare-07', 'AquaPure Flow Restrictor', 'Spares', 199, 45, 'Replacement flow restrictor for compatible RO systems.'),
];
