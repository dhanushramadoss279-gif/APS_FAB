// Single source of truth for APS Fabrication business facts used by the API and chatbot.
// Every fact here comes from the company's existing website. Do not add prices,
// specifications, certifications or project claims that the company has not published.

export const COMPANY = {
  name: 'APS Fabrication',
  industry: 'Architectural metal fabrication',
  founded: 2011,
  teamSize: 29,
  city: 'Bangalore',
  address: '#1/1, Jalakanteswara Cross Road, Vinayakanagar, Shanthinagar, Bangalore – 560030',
  phones: ['+91 98452 53244', '+91 63604 00354'],
  email: 'anandhaps@gmail.com',
  whatsapp: '919845253244',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=APS+Fabrication+Jalakanteswara+Cross+Road+Shanthinagar+Bangalore',
  hours: [
    { days: 'Monday – Friday', time: '9:00 AM – 5:30 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
  hoursTa: [
    { days: 'திங்கள் – வெள்ளி', time: 'காலை 9:00 – மாலை 5:30' },
    { days: 'சனி', time: 'காலை 9:00 – மாலை 4:00' },
    { days: 'ஞாயிறு', time: 'விடுமுறை' },
  ],
  publishedFigures: '300+ satisfied customers and 100+ completed projects (as stated on the company website)',
  about:
    'APS Fabrication was founded in 2011 in Bangalore and has a team of 29 members. Most of its work is unique ' +
    'architectural metal work, because customers often need specific metal structures with special requirements ' +
    'for their business or home. It plans, designs and builds projects ranging from glass railings and designer ' +
    'gates to luxury furniture bases and sculptures.',
};

// Services offered (descriptions from the existing website).
export const SERVICES = [
  {
    id: 'railings',
    en: 'Railings',
    ta: 'கைப்பிடிகள் (Railings)',
    desc: 'Glass, pipe, bend, brass and MS railings for staircases, balconies and terraces.',
    descTa: 'படிக்கட்டுகள், பால்கனிகள், மொட்டை மாடிகளுக்கு கண்ணாடி, பைப், வளைவு, பித்தளை மற்றும் MS கைப்பிடிகள்.',
  },
  {
    id: 'gates',
    en: 'Gates',
    ta: 'கேட்டுகள் (Gates)',
    desc: 'SS and MS gates in wood, laser-cut and brass finishes, made to your design.',
    descTa: 'உங்கள் வடிவமைப்பின்படி மரம், லேசர்-கட் மற்றும் பித்தளை ஃபினிஷில் SS / MS கேட்டுகள்.',
  },
  {
    id: 'roofing',
    en: 'Roofing',
    ta: 'கூரை அமைப்பு (Roofing)',
    desc: 'Glass canopies and metal roofing structures built for strength and style.',
    descTa: 'உறுதியும் அழகும் கொண்ட கண்ணாடி கேனோபி மற்றும் உலோகக் கூரை அமைப்புகள்.',
  },
  {
    id: 'rolling-shutters',
    en: 'Rolling Shutters',
    ta: 'ரோலிங் ஷட்டர்கள் (Rolling Shutters)',
    desc: 'Secure, smooth-running shutters for shops, warehouses and homes.',
    descTa: 'கடைகள், கிடங்குகள், வீடுகளுக்கு பாதுகாப்பான, சீராக இயங்கும் ஷட்டர்கள்.',
  },
  {
    id: 'window-grills',
    en: 'Window Grills',
    ta: 'ஜன்னல் கிரில்கள் (Window Grills)',
    desc: 'Elegant grills that balance safety, ventilation and design.',
    descTa: 'பாதுகாப்பு, காற்றோட்டம், வடிவமைப்பு மூன்றையும் சமநிலைப்படுத்தும் அழகான கிரில்கள்.',
  },
  {
    id: 'collapsible-gates',
    en: 'Collapsible Gates',
    ta: 'மடிக்கும் கேட்டுகள் (Collapsible Gates)',
    desc: 'Space-saving gates with dependable strength and easy operation.',
    descTa: 'இடத்தை மிச்சப்படுத்தும், உறுதியான, எளிதாக இயக்கக்கூடிய கேட்டுகள்.',
  },
];

// Other work shown in the company's project gallery.
export const OTHER_WORK =
  'glass staircases, glass canopies, a glass pyramid skylight, glass lifts, main doors (including brass), ' +
  'safety gates, laser cutting and laser-cut panels, post boxes, SS chamber covers, furniture metal bases, ' +
  'sofa legs, centre tables, mirror frames, a swing, a pooja room, metal beading, sculptures, corten steel work ' +
  'and furniture for schools and colleges';

export const SERVICE_NAMES = [...SERVICES.map((s) => s.en), 'Metal Furniture', 'Sculptures & Art', 'Other'];

export const whatsappLink = (text = '') =>
  `https://wa.me/${COMPANY.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
