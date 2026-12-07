export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.superiorbathsystem.com',
  name: 'Superior Bath System',
  legalName: 'Energy Smart, Inc.',
  tagline: "We won't let you down",
  phone: '(317) 942-3277',
  phoneHref: 'tel:+13179423277',
  phoneE164: '+13179423277',
  email: 'info@superiorbathsystem.com',
  address: { street: '10089 Allisonville Rd, Suite C-3', city: 'Fishers', region: 'IN', zip: '46038', country: 'US' },
  geo: { lat: 39.9327, lng: -86.0593 },
  hours: 'Mon–Fri 8:00 am – 5:00 pm',
  facebook: 'https://www.facebook.com/SuperiorBathSystem/',
  mapUrl: 'https://maps.app.goo.gl/61qqPWCKEBny5zAf9',
  foundingYear: 2015,
  logoWhite: '/wp-content/uploads/2020/10/sbs-white-logo-e1749487533209.png',
  logo: '/wp-content/uploads/2020/10/superior-bath-system.png',
  googlePlaceId: 'ChIJo3JhOd6yFIgREwxbYWyjOnc',
  // Real counts as shown on the live site; confirm with the client (docs/13 Q8).
  googleRating: { value: 4.8, count: 301 },
};

export const OFFERS = {
  promoStrip: 'No money down, 0% APR for 60 months with 60 equal monthly payments*',
  promoCta: { label: 'Get qualified', href: '/special-financing/' },
  endDate: '01-01-2027',
  lines: ['$3,000 off your full bathroom remodel', '$1,200 off your tub or shower replacement', 'Payments as low as $89 per month', 'Or 18 months no payment, no interest'],
  disclosure: 'Only certain bathroom setups qualify, based on size and shape of footprint. Includes a new shower area, floor, vanity, vanity top, faucet and more. Not valued with any other offer. Restrictions apply. Restrictions apply and based on approved credit.',
};

export const CONSENT_TEXT =
  'By checking this box and clicking “GET FREE QUOTE,” I agree to receive marketing and informational calls, text messages, and emails from Superior Bath System at the phone number and email address I provided, including calls and texts made using an automatic telephone dialing system or other automated technology, and calls using an artificial, prerecorded, or AI-generated voice. I confirm I am the subscriber or customary user of this phone number. My consent is not a condition of any purchase; I can instead contact Superior Bath System at (317) 942-3277. Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out of texts, and use the unsubscribe link in any email to stop emails. I may revoke consent at any time by any reasonable means.';

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[]; external?: boolean };

export const NAV: NavItem[] = [
  {
    label: 'Bathrooms', href: '/bathrooms/',
    children: [
      { label: 'Bathroom Renovation', href: '/bathrooms/renovation/' },
      { label: 'One-Day Baths', href: '/bathrooms/one-day-baths/' },
      { label: 'Replacement Bathtubs', href: '/replacement-bathtubs/' },
      { label: 'Accessible Bathrooms', href: '/accessible-bathrooms/' },
      { label: 'Bath Surrounds', href: '/bath-surrounds/' },
      { label: 'Dreamstone', href: '/bathrooms/dreamstone/' },
      { label: 'Bath Installers', href: '/bathrooms/installers/' },
      { label: 'Tile Bathroom Renovation', href: '/bathrooms/tile-bathroom-renovation/' },
    ],
  },
  {
    label: 'Showers', href: '/replacement-showers/',
    children: [
      { label: 'Shower Remodel', href: '/shower-remodel/' },
      { label: 'Shower Surrounds', href: '/shower-surrounds/' },
      { label: 'Shower Enclosures', href: '/shower-enclosures/' },
      { label: 'Acrylic Showers', href: '/acrylic-showers/' },
      { label: 'Custom Tile Showers', href: '/custom-tile-showers/' },
      { label: 'Shower Pans', href: '/shower-pans/' },
    ],
  },
  { label: 'Tile Bathrooms', href: '/custom-tile-bathrooms/' },
  {
    label: 'Bath Conversions', href: '/bath-conversions/',
    children: [
      { label: 'Tub to Shower Conversion', href: '/tub-to-shower-conversion/' },
      { label: 'Shower to Tub Conversion', href: '/shower-to-tub-conversion/' },
      { label: 'Tub to Tile Showers', href: '/bath-conversions/tub-to-tile/' },
      { label: 'Walk-in Bathtubs', href: '/bath-conversions/walk-in-bathtubs/' },
      { label: 'Therapeutic Tubs', href: '/bath-conversions/therapeutic-tubs/' },
      { label: 'Onyx', href: '/bath-conversions/onyx/' },
    ],
  },
  {
    label: 'Design', href: '/wall-colors/',
    children: [
      { label: 'Wall Colors', href: '/wall-colors/' },
      { label: 'Colors & Patterns', href: '/bathrooms/color-patterns/' },
      { label: 'Accessories', href: '/bathrooms/accessories/' },
      { label: 'Cabinetry', href: '/bathrooms/cabinetry/' },
      { label: 'Flooring Options', href: '/bathrooms/flooring-options/' },
      { label: 'Bath Builder', href: '/bath-builder/' },
    ],
  },
  { label: 'Service Areas', href: '/service-areas/' },
  {
    label: 'About', href: '/about-us/',
    children: [
      { label: 'Reviews', href: '/reviews/' },
      { label: 'Gallery', href: '/gallery/' },
      { label: 'Offers', href: '/offers/' },
      { label: 'Special Financing', href: '/special-financing/' },
      { label: 'Pricing', href: '/pricing/' },
      { label: 'Warranty', href: '/warranty/' },
      { label: 'FAQs', href: '/faq/' },
      { label: 'Care & Maintenance', href: '/care-and-maintenance/' },
      { label: 'Blog', href: '/blog/' },
      { label: 'Case Studies', href: '/case-studies/' },
      { label: 'Events', href: '/events/' },
      { label: 'Contact Us', href: '/contact-us/' },
    ],
  },
  { label: 'Payback Program', href: '/payback-program/' },
];

export const EXTERNAL_NAV = { label: 'Exterior Remodeling', href: 'https://www.energysmartrestoration.com/' };

export const FOOTER_COLS: { title: string; links: [string, string][] }[] = [
  { title: 'Bathrooms', links: [['Bathroom Renovation', '/bathrooms/renovation/'], ['One-Day Baths', '/bathrooms/one-day-baths/'], ['Accessible Bathrooms', '/accessible-bathrooms/'], ['Tile Bathrooms', '/custom-tile-bathrooms/'], ['Bath Installers', '/bathrooms/installers/']] },
  { title: 'Baths', links: [['Replacement Bathtubs', '/replacement-bathtubs/'], ['Bath Surrounds', '/bath-surrounds/'], ['Walk-in Bathtubs', '/bath-conversions/walk-in-bathtubs/'], ['Therapeutic Tubs', '/bath-conversions/therapeutic-tubs/'], ['Shower to Tub', '/shower-to-tub-conversion/']] },
  { title: 'Showers', links: [['Replacement Showers', '/replacement-showers/'], ['Shower Remodel', '/shower-remodel/'], ['Tub to Shower', '/tub-to-shower-conversion/'], ['Shower Enclosures', '/shower-enclosures/'], ['Shower Pans', '/shower-pans/'], ['Acrylic Showers', '/acrylic-showers/']] },
  { title: 'Company', links: [['About Us', '/about-us/'], ['Reviews', '/reviews/'], ['Gallery', '/gallery/'], ['Special Financing', '/special-financing/'], ['Offers', '/offers/'], ['Service Areas', '/service-areas/'], ['Blog', '/blog/'], ['Contact', '/contact-us/']] },
];

/** Landing pages rendered without site header/footer (matches Elementor settings on the live site). */
export const LANDING_PATHS = new Set(['/one-day-bath-promotion/', '/ads/', '/price-calculator/', '/bathroom-remodel/']);

/** Pages with bespoke routes; the catch-all must not generate them. */
export const BESPOKE_PATHS = new Set(['/', '/blog/', '/reviews/', '/events/', '/sitemap/', '/service-areas/']);

export const FALLBACK_HEROES = [
  '/wp-content/uploads/2020/10/Indianapolis-Bathroom-remodeling-baths-showers-Indy-Superior-Bath-System-44.jpg',
  '/wp-content/uploads/2020/10/Indianapolis-Bathroom-remodeling-baths-showers-Indy-Superior-Bath-System-72.jpg',
  '/wp-content/uploads/2020/10/Bath-Remodel-Indianapolis-Shower-Remodel-Indy-tub-to-shower-conversions-Superior-Bath-System.jpg',
  '/wp-content/uploads/2020/11/Bath-replacement-bath-installation-Indianapolis-Superior-Baths-aka-Luxury-Bath-Indianapolis-27.jpg',
  '/wp-content/uploads/2020/10/Indianapolis-Bathroom-remodeling-baths-showers-Indy-Superior-Bath-System-57.jpg',
];

export const SERVICE_IMAGES = {
  shower: FALLBACK_HEROES[0],
  accessible: FALLBACK_HEROES[1],
  conversion: FALLBACK_HEROES[2],
  bath: FALLBACK_HEROES[3],
  walkin: FALLBACK_HEROES[4],
  bathReplacement: '/wp-content/uploads/2020/11/Bath-replacement-bath-installation-Indianapolis-Superior-Baths-aka-Luxury-Bath-Indianapolis-14.jpg',
};
