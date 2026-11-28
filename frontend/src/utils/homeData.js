export const DESTINATION_CATEGORIES = [
  'All',
  'Nature',
  'Beaches',
  'Mountains',
  'Historical Places',
  'Temples',
  'Adventure',
  'Wildlife',
];

export const HOME_DESTINATIONS = [
  {
    id: 'coorg',
    name: 'Coorg (Kodagu)',
    city: 'Madikeri',
    state: 'Karnataka',
    category: 'Nature',
    rating: 4.8,
    reviewsCount: 3,
    bestSeason: 'Oct – Mar',
    trending: true,
    description:
      'Misty coffee plantations, lush Western Ghats valleys, cascading waterfalls, and serene Kodava hospitality.',
    image:
      'https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'udaipur',
    name: 'Udaipur City of Lakes',
    city: 'Udaipur',
    state: 'Rajasthan',
    category: 'Historical Places',
    rating: 4.9,
    reviewsCount: 1,
    bestSeason: 'Sep – Mar',
    trending: true,
    description:
      'Romantic marble palaces reflected in Lake Pichola, Aravalli sunset viewpoints, and rooftop courtyard dining.',
    image:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'alleppey',
    name: 'Alleppey Backwaters',
    city: 'Alappuzha',
    state: 'Kerala',
    category: 'Nature',
    rating: 4.8,
    reviewsCount: 1,
    bestSeason: 'Nov – Feb',
    trending: true,
    description:
      'Tranquil palm-lined canals, traditional kettuvallam houseboats, Vembanad Lake sunsets, and coastal village life.',
    image:
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'hampi',
    name: 'Hampi Heritage Ruins',
    city: 'Hampi',
    state: 'Karnataka',
    category: 'Historical Places',
    rating: 4.9,
    reviewsCount: 2,
    bestSeason: 'Nov – Feb',
    trending: true,
    description:
      'UNESCO World Heritage boulder-strewn landscape featuring Vijayanagara temples, stone chariots, and riverside sunsets.',
    image:
      'https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'rishikesh',
    name: 'Rishikesh River Valley',
    city: 'Rishikesh',
    state: 'Uttarakhand',
    category: 'Adventure',
    rating: 4.8,
    reviewsCount: 1,
    bestSeason: 'Sep – May',
    trending: true,
    description:
      'Himalayan foothills hub for turquoise Ganga white-water rafting, suspension bridges, evening Ganga Aarti, and riverside retreats.',
    image:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling Himalayan Ridge',
    city: 'Darjeeling',
    state: 'West Bengal',
    category: 'Mountains',
    rating: 4.8,
    reviewsCount: 1,
    bestSeason: 'Mar – May, Oct – Dec',
    trending: true,
    description:
      'Iconic Himalayan hill town renowned for Tiger Hill Kanchenjunga sunrises, heritage Toy Train rides, and aromatic first-flush teas.',
    image:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
  },
];

export const TOP_RATED_HOTELS = [
  {
    id: 'hotel-coorg-estate',
    name: 'Evolve Mist Estate Resort',
    location: 'Madikeri, Coorg, Karnataka',
    pricePerNight: 6800,
    rating: 4.9,
    facilities: ['Wi-Fi', 'Parking', 'Restaurant', 'Pool'],
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'hotel-udaipur-lakefront',
    name: 'Pichola Marble Haveli',
    location: 'Lal Ghat, Udaipur, Rajasthan',
    pricePerNight: 6900,
    rating: 4.9,
    facilities: ['Wi-Fi', 'Restaurant', 'Pool'],
    image:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'hotel-alleppey-lagoon',
    name: 'Vembanad Emerald Lagoon Resort',
    location: 'Finishing Point, Alappuzha, Kerala',
    pricePerNight: 6100,
    rating: 4.8,
    facilities: ['Wi-Fi', 'Parking', 'Restaurant', 'Pool'],
    image:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'hotel-darjeeling-summit',
    name: 'Kanchenjunga Crest Lodge',
    location: 'Observatory Hill, Darjeeling, West Bengal',
    pricePerNight: 4900,
    rating: 4.8,
    facilities: ['Wi-Fi', 'Parking', 'Restaurant'],
    image:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80',
  },
];

export const RECOMMENDED_ATTRACTIONS = [
  {
    id: 'attr-abbey-falls',
    name: 'Abbey Falls',
    destinationName: 'Coorg, Karnataka',
    category: 'Waterfalls',
    distanceKm: 4.2,
    rating: 4.6,
    description:
      'Scenic waterfall surrounded by spice and coffee estates with a hanging footbridge viewpoint.',
    image:
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'attr-udaipur-city-palace',
    name: 'Udaipur City Palace Museum',
    destinationName: 'Udaipur, Rajasthan',
    category: 'Museums',
    distanceKm: 3.1,
    rating: 4.9,
    description:
      'Towering Mewar royal complex overlooking Lake Pichola with crystal galleries and mirror-inlaid halls.',
    image:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'attr-kashi-vishwanath',
    name: 'Kashi Vishwanath Corridor',
    destinationName: 'Varanasi, Uttar Pradesh',
    category: 'Temples',
    distanceKm: 3.8,
    rating: 4.9,
    description:
      'Iconic golden-spired shrine linked directly to the Ganges ghats via a monumental sandstone promenade.',
    image:
      'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'attr-neer-garh-falls',
    name: 'Neer Garh Forest Waterfall',
    destinationName: 'Rishikesh, Uttarakhand',
    category: 'Waterfalls',
    distanceKm: 8.7,
    rating: 4.7,
    description:
      'Emerald plunge pools and terraced forest waterfalls a short scenic hike above Lakshman Jhula.',
    image:
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
  },
];

export const FEATURED_EXPERIENCES = [
  {
    id: 'exp-coffee',
    title: 'Estate Coffee & Spice Walk',
    region: 'Coorg & Chikmagalur',
    duration: 'Half Day',
    tag: 'Culture & Nature',
    summary:
      'Guided morning walk through Arabica estates with bean-to-cup tasting and pepper vine trails.',
  },
  {
    id: 'exp-backwaters',
    title: 'Sunset Kettuvallam Cruise',
    region: 'Alleppey, Kerala',
    duration: '1 Day',
    tag: 'Waterways',
    summary:
      'Drift past emerald paddy fields and coconut groves with fresh Kerala Karimeen coastal dining.',
  },
  {
    id: 'exp-rafting',
    title: 'Ganga White-Water Expedition',
    region: 'Rishikesh, Uttarakhand',
    duration: 'Half Day',
    tag: 'Adventure',
    summary:
      'Navigate turquoise Himalayan rapids followed by serene evening lamps at Triveni Ghat.',
  },
  {
    id: 'exp-tea-train',
    title: 'Tiger Hill & Toy Train Morning',
    region: 'Darjeeling, West Bengal',
    duration: 'Full Day',
    tag: 'Mountains',
    summary:
      'Watch first light hit Kanchenjunga peaks before riding the heritage steam loop past tea gardens.',
  },
];
