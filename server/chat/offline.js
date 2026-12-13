// Rule-based bilingual (English / Tamil) assistant.
// Used when no AI provider is configured, so the chatbot and enquiry collection always work.
// It only ever states facts from company.js.
import { COMPANY, SERVICES } from '../company.js';
import { normalisePhone, matchService } from '../validate.js';

export const name = 'offline';

const P1 = COMPANY.phones[0];
const svcList = (l) => SERVICES.map((s) => `• ${l === 'ta' ? s.ta : s.en}`).join('\n');

const T = {
  en: {
    chips: ['Our services', 'Request a quote', 'Contact details', 'Business hours'],
    greet: `Hello! I'm the ${COMPANY.name} assistant. I can tell you about our services, share our contact details and business hours, or take a quotation request. How can I help?`,
    about: `${COMPANY.about} Would you like to see our services or request a quote?`,
    services: `We offer:\n${svcList('en')}\nWe also make custom metal furniture, sculptures and other architectural metal work. Which one interests you?`,
    service: (s) => `${s.en}: ${s.desc} Would you like to request a quote for this?`,
    contact: `You can reach us at:\n• Phone: ${COMPANY.phones.join(' / ')}\n• Email: ${COMPANY.email}\n• WhatsApp: +${COMPANY.whatsapp}\n• Address: ${COMPANY.address}`,
    address: `Our address is ${COMPANY.address}. You can get directions on Google Maps using the link below.`,
    hours: `Our office hours:\n${COMPANY.hours.map((h) => `• ${h.days}: ${h.time}`).join('\n')}`,
    whatsapp: `You can message us on WhatsApp at +${COMPANY.whatsapp} — tap the WhatsApp button below.`,
    price: `Every project is custom, so we don't publish fixed prices — the cost depends on the design, size, material and site. I can take your requirements and our team will get back to you with a quotation. Shall we start?`,
    unknown: `I'm not sure about that. I can help with our services, contact details, business hours or a quotation request. For anything specific, please call ${P1}.`,
    thanks: `You're welcome! Is there anything else I can help you with?`,
    offerChips: ['Yes, start', 'No, thanks'],
    askName: `Great, let's prepare your quotation request. What is your name?`,
    askPhone: (n) => `Thanks, ${n}. What phone number can our team reach you on?`,
    badName: `Please tell me your name (at least 2 letters).`,
    badPhone: `That doesn't look like a valid phone number. Please enter a 10-digit mobile number, or include the country code.`,
    askEmail: `What is your email address? (optional — type "skip" to leave it out)`,
    badEmail: `That email doesn't look right. Please check it, or type "skip".`,
    askService: `Which fabrication service do you need?`,
    serviceChips: [...SERVICES.map((s) => s.en), 'Metal Furniture', 'Other'],
    askLocation: `Where is the project located? (area / city)`,
    badLocation: `Please tell me the project location (area or city).`,
    askReq: `Please describe your requirements — for example the type, approximate size, material or finish you have in mind.`,
    shortReq: `Could you add a little more detail (a short sentence is enough)?`,
    askBudget: `Do you have an estimated budget? (optional — type "skip")`,
    askTime: `When is the best time for our team to contact you?`,
    timeChips: ['Morning (9–12)', 'Afternoon (12–4)', 'Evening (4–6)', 'Anytime'],
    skip: 'Skip',
    summary: 'Please check your details:',
    labels: { name: 'Name', phone: 'Phone', email: 'Email', service: 'Service', location: 'Location', description: 'Requirements', budget: 'Budget', contactTime: 'Contact time' },
    notGiven: '—',
    confirmQ: 'Shall I submit this enquiry?',
    confirmChips: ['Yes, submit', 'Start over', 'Cancel'],
    confirmAgain: 'Please reply "yes" to submit, "start over" to change the details, or "cancel".',
    submitted: (r) => `Your enquiry has been submitted. Reference: ${r}. Our team will contact you at your preferred time. For anything urgent, you can also message us on WhatsApp.`,
    invalid: 'Some details need correcting, so the enquiry was not submitted yet. Let\'s fix them.',
    submitFail: `Sorry — a technical problem stopped your enquiry from being submitted, so we have NOT received it yet. Please call ${P1} or send your details on WhatsApp.`,
    cancelled: `No problem — I've cancelled the quotation request. Anything else I can help with?`,
  },
  ta: {
    chips: ['எங்கள் சேவைகள்', 'கொட்டேஷன் வேண்டும்', 'தொடர்பு விவரங்கள்', 'அலுவலக நேரம்'],
    greet: `வணக்கம்! நான் ${COMPANY.name} உதவியாளர். எங்கள் சேவைகள், தொடர்பு விவரங்கள், அலுவலக நேரம் பற்றிச் சொல்லலாம், அல்லது உங்கள் கொட்டேஷன் கோரிக்கையைப் பதிவு செய்யலாம். நான் எப்படி உதவலாம்?`,
    about: `${COMPANY.name} 2011-ஆம் ஆண்டு பெங்களூரில் தொடங்கப்பட்டது; எங்கள் குழுவில் 29 பேர் உள்ளனர். வீடு மற்றும் வணிகத் தேவைகளுக்கான தனித்துவமான கட்டிடக்கலை உலோக வேலைகளே எங்கள் பணியின் பெரும்பகுதி — கண்ணாடி கைப்பிடிகள், டிசைனர் கேட்டுகள் முதல் சொகுசு பர்னிச்சர் பேஸ்கள், சிற்பங்கள் வரை திட்டமிட்டு, வடிவமைத்து உருவாக்குகிறோம். எங்கள் சேவைகளைப் பார்க்கவோ கொட்டேஷன் கேட்கவோ விரும்புகிறீர்களா?`,
    services: `எங்கள் சேவைகள்:\n${svcList('ta')}\nதனிப்பயன் உலோக பர்னிச்சர், சிற்பங்கள் மற்றும் பிற கட்டிடக்கலை உலோக வேலைகளும் செய்கிறோம். எது உங்களுக்குத் தேவை?`,
    service: (s) => `${s.ta}: ${s.descTa} இதற்குக் கொட்டேஷன் கேட்க விரும்புகிறீர்களா?`,
    contact: `எங்களைத் தொடர்புகொள்ள:\n• தொலைபேசி: ${COMPANY.phones.join(' / ')}\n• மின்னஞ்சல்: ${COMPANY.email}\n• WhatsApp: +${COMPANY.whatsapp}\n• முகவரி: ${COMPANY.address}`,
    address: `எங்கள் முகவரி: ${COMPANY.address}. கீழே உள்ள இணைப்பின் மூலம் Google Maps-இல் வழியைப் பார்க்கலாம்.`,
    hours: `எங்கள் அலுவலக நேரம்:\n${COMPANY.hoursTa.map((h) => `• ${h.days}: ${h.time}`).join('\n')}`,
    whatsapp: `+${COMPANY.whatsapp} என்ற எண்ணில் WhatsApp மூலம் எங்களுக்குச் செய்தி அனுப்பலாம் — கீழே உள்ள WhatsApp பொத்தானைத் தட்டவும்.`,
    price: `ஒவ்வொரு திட்டமும் தனிப்பயனாக்கப்பட்டது என்பதால் நாங்கள் நிலையான விலைகளை வெளியிடுவதில்லை — வடிவமைப்பு, அளவு, பொருள், இடம் ஆகியவற்றைப் பொறுத்து செலவு மாறும். உங்கள் தேவைகளைப் பதிவு செய்தால், எங்கள் குழு கொட்டேஷனுடன் உங்களைத் தொடர்புகொள்ளும். தொடங்கலாமா?`,
    unknown: `அதைப் பற்றி எனக்கு உறுதியாகத் தெரியவில்லை. எங்கள் சேவைகள், தொடர்பு விவரங்கள், அலுவலக நேரம் அல்லது கொட்டேஷன் கோரிக்கை குறித்து உதவ முடியும். குறிப்பிட்ட கேள்விகளுக்கு ${P1} என்ற எண்ணில் அழைக்கவும்.`,
    thanks: `மகிழ்ச்சி! வேறு ஏதாவது உதவி வேண்டுமா?`,
    offerChips: ['ஆம், தொடங்கலாம்', 'வேண்டாம், நன்றி'],
    askName: `சரி, உங்கள் கொட்டேஷன் கோரிக்கையைத் தயார் செய்வோம். உங்கள் பெயர் என்ன?`,
    askPhone: (n) => `நன்றி, ${n}. எங்கள் குழு உங்களைத் தொடர்புகொள்ள உங்கள் தொலைபேசி எண் என்ன?`,
    badName: `தயவுசெய்து உங்கள் பெயரைச் சொல்லுங்கள்.`,
    badPhone: `இது சரியான தொலைபேசி எண்ணாகத் தெரியவில்லை. 10 இலக்க மொபைல் எண்ணை உள்ளிடவும் (அல்லது நாட்டுக் குறியீட்டுடன்).`,
    askEmail: `உங்கள் மின்னஞ்சல் முகவரி என்ன? (விருப்பத்தேர்வு — வேண்டாம் என்றால் "தவிர்" என்று தட்டச்சு செய்யவும்)`,
    badEmail: `இந்த மின்னஞ்சல் சரியாகத் தெரியவில்லை. சரிபார்க்கவும், அல்லது "தவிர்" என்று தட்டச்சு செய்யவும்.`,
    askService: `உங்களுக்கு எந்த ஃபேப்ரிகேஷன் சேவை தேவை?`,
    serviceChips: [...SERVICES.map((s) => s.ta), 'உலோக பர்னிச்சர் (Metal Furniture)', 'மற்றவை (Other)'],
    askLocation: `திட்டம் எங்கு அமைந்துள்ளது? (பகுதி / நகரம்)`,
    badLocation: `தயவுசெய்து திட்டத்தின் இடத்தைச் சொல்லுங்கள் (பகுதி அல்லது நகரம்).`,
    askReq: `உங்கள் தேவைகளை விவரிக்கவும் — உதாரணமாக வகை, தோராயமான அளவு, நீங்கள் விரும்பும் பொருள் அல்லது ஃபினிஷ்.`,
    shortReq: `இன்னும் கொஞ்சம் விவரம் சேர்க்க முடியுமா? (ஒரு சிறு வாக்கியம் போதும்)`,
    askBudget: `உங்களிடம் தோராயமான பட்ஜெட் உள்ளதா? (விருப்பத்தேர்வு — "தவிர்" என்று தட்டச்சு செய்யலாம்)`,
    askTime: `எங்கள் குழு உங்களைத் தொடர்புகொள்ள சிறந்த நேரம் எது?`,
    timeChips: ['காலை (9–12)', 'மதியம் (12–4)', 'மாலை (4–6)', 'எப்போது வேண்டுமானாலும்'],
    skip: 'தவிர்',
    summary: 'உங்கள் விவரங்களைச் சரிபார்க்கவும்:',
    labels: { name: 'பெயர்', phone: 'தொலைபேசி', email: 'மின்னஞ்சல்', service: 'சேவை', location: 'இடம்', description: 'தேவைகள்', budget: 'பட்ஜெட்', contactTime: 'தொடர்பு நேரம்' },
    notGiven: '—',
    confirmQ: 'இந்தக் கோரிக்கையைச் சமர்ப்பிக்கலாமா?',
    confirmChips: ['ஆம், சமர்ப்பிக்கவும்', 'மீண்டும் தொடங்கு', 'ரத்து செய்'],
    confirmAgain: 'சமர்ப்பிக்க "ஆம்", விவரங்களை மாற்ற "மீண்டும் தொடங்கு", அல்லது "ரத்து" என்று பதிலளிக்கவும்.',
    submitted: (r) => `உங்கள் கோரிக்கை சமர்ப்பிக்கப்பட்டது. குறிப்பு எண்: ${r}. நீங்கள் குறிப்பிட்ட நேரத்தில் எங்கள் குழு உங்களைத் தொடர்புகொள்ளும். அவசரம் என்றால் WhatsApp-இலும் எங்களுக்குச் செய்தி அனுப்பலாம்.`,
    invalid: 'சில விவரங்களைத் திருத்த வேண்டும், எனவே கோரிக்கை இன்னும் சமர்ப்பிக்கப்படவில்லை. அவற்றைச் சரிசெய்வோம்.',
    submitFail: `மன்னிக்கவும் — தொழில்நுட்பக் கோளாறு காரணமாக உங்கள் கோரிக்கையைச் சமர்ப்பிக்க முடியவில்லை; அது இன்னும் எங்களுக்கு வந்து சேரவில்லை. தயவுசெய்து ${P1} என்ற எண்ணில் அழைக்கவும் அல்லது WhatsApp-இல் விவரங்களை அனுப்பவும்.`,
    cancelled: `சரி — கொட்டேஷன் கோரிக்கை ரத்து செய்யப்பட்டது. வேறு ஏதாவது உதவி வேண்டுமா?`,
  },
};

const RE = {
  yes: /^(y|yes|yeah|yep|ok|okay|sure|submit|confirm|start|go ahead|please do|ஆம்|ஆமா|சரி|ஓகே|சமர்ப்பி|தொடங்கலாம்)/i,
  no: /^(n|no|nope|not now|no thanks|cancel|stop|வேண்டாம்|இல்லை|ரத்து)/i,
  restart: /^(start over|restart|edit|change|மீண்டும்|மாற்று)/i,
  cancel: /^(cancel|stop|quit|exit|ரத்து|நிறுத்து)/i,
  skip: /^(skip|no|none|nil|na|n\/a|-|not now|தவிர்|வேண்டாம்|இல்லை)\.?$/i,
  email: /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/,
  // (JS \b only understands ASCII letters, so Tamil words are matched without it.)
  greet: /^(hi|hello|hey|hai|good (morning|afternoon|evening)|namaste|vanakkam)\b|^(வணக்கம்|ஹாய்|ஹலோ)/i,
  thanks: /(thank|thanks|thx|நன்றி)/i,
  quote: /(quote|quotation|estimate|enquir|inquir|site visit|book|கொட்டேஷன்|மதிப்பீடு|விலைப்புள்ளி)/i,
  price: /(price|cost|rate|charges?|how much|budget|per (sq|kg|feet|ft)|விலை|செலவு|ரேட்|எவ்வளவு)/i,
  whatsapp: /(whats ?app|வாட்ஸ்)/i,
  hours: /(hour|timing|open|close|working time|office time|நேரம்|திறந்)/i,
  address: /(address|where|located|location|map|direction|office|முகவரி|எங்கே|எங்கு|இடம்)/i,
  contact: /(contact|phone|call|number|mobile|email|mail|reach|தொடர்பு|போன்|எண்|மின்னஞ்சல்|அழை)/i,
  services: /(service|what do you (do|make)|products?|work|சேவை|என்ன செய்|வேலை)/i,
  about: /(about|company|who are|experience|since|history|team|பற்றி|நிறுவனம்|அனுபவம்)/i,
};

const wa = () => `https://wa.me/${COMPANY.whatsapp}`;

function summary(d, t) {
  const L = t.labels;
  return [
    t.summary,
    `• ${L.name}: ${d.name}`,
    `• ${L.phone}: ${d.phone}`,
    `• ${L.email}: ${d.email || t.notGiven}`,
    `• ${L.service}: ${d.service}`,
    `• ${L.location}: ${d.location}`,
    `• ${L.description}: ${d.description}`,
    `• ${L.budget}: ${d.budget || t.notGiven}`,
    `• ${L.contactTime}: ${d.contactTime}`,
    '',
    t.confirmQ,
  ].join('\n');
}

const ask = (reply, chips) => ({ reply, suggestions: chips });

function startFlow(state, t) {
  state.step = 'name';
  state.data = {};
  return ask(t.askName);
}

/**
 * @param {object} session  - session.offline holds the flow state; session.lang is 'en' | 'ta'
 * @param {string} text
 * @param {(input) => Promise<object>} submit - stores the enquiry; returns {ok, reference} | {ok:false, errors}; throws on failure
 */
export async function respond(session, text, submit) {
  const t = T[session.lang];
  const st = (session.offline ??= { step: null, data: {} });
  const msg = text.trim();
  const d = st.data;

  if (st.step && st.step !== 'offer' && RE.cancel.test(msg)) {
    st.step = null;
    st.data = {};
    return ask(t.cancelled, t.chips);
  }

  switch (st.step) {
    case 'offer':
      st.step = null;
      if (RE.yes.test(msg)) return startFlow(st, t);
      if (RE.no.test(msg)) return ask(t.thanks, t.chips);
      break; // treat as a new question
    case 'name':
      if (msg.length < 2 || /\d{4,}/.test(msg)) return ask(t.badName);
      d.name = msg.slice(0, 80);
      st.step = 'phone';
      return ask(t.askPhone(d.name));
    case 'phone': {
      const p = normalisePhone(msg);
      if (!p) return ask(t.badPhone);
      d.phone = p;
      st.step = 'email';
      return ask(t.askEmail, [t.skip]);
    }
    case 'email':
      if (RE.skip.test(msg)) d.email = null;
      else if (RE.email.test(msg)) d.email = msg.toLowerCase();
      else return ask(t.badEmail, [t.skip]);
      st.step = 'service';
      return ask(t.askService, t.serviceChips);
    case 'service':
      d.service = matchService(msg) || 'Other';
      st.step = 'location';
      return ask(t.askLocation);
    case 'location':
      if (msg.length < 2) return ask(t.badLocation);
      d.location = msg.slice(0, 160);
      st.step = 'description';
      return ask(t.askReq);
    case 'description':
      if (msg.length < 10) return ask(t.shortReq);
      d.description = msg;
      st.step = 'budget';
      return ask(t.askBudget, [t.skip]);
    case 'budget':
      d.budget = RE.skip.test(msg) ? null : msg.slice(0, 80);
      st.step = 'contactTime';
      return ask(t.askTime, t.timeChips);
    case 'contactTime':
      d.contactTime = msg.slice(0, 80);
      st.step = 'confirm';
      return ask(summary(d, t), t.confirmChips);
    case 'confirm': {
      if (RE.restart.test(msg)) return startFlow(st, t);
      if (RE.no.test(msg)) {
        st.step = null;
        st.data = {};
        return ask(t.cancelled, t.chips);
      }
      if (!RE.yes.test(msg)) return ask(t.confirmAgain, t.confirmChips);
      let out;
      try {
        out = await submit({ ...d, language: session.lang });
      } catch {
        return { reply: t.submitFail, suggestions: t.confirmChips, whatsapp: wa() };
      }
      if (!out.ok) {
        // Re-ask the first invalid field.
        const order = ['name', 'phone', 'email', 'service', 'location', 'description', 'contactTime'];
        const first = order.find((k) => out.errors?.[k]) || 'name';
        st.step = first;
        const prompts = { name: t.askName, phone: t.askPhone(d.name || ''), email: t.askEmail, service: t.askService, location: t.askLocation, description: t.askReq, contactTime: t.askTime };
        return ask(`${t.invalid}\n${prompts[first]}`);
      }
      st.step = null;
      st.data = {};
      return { reply: t.submitted(out.reference), enquiry: { reference: out.reference }, whatsapp: wa(), suggestions: t.chips };
    }
  }

  // Free-form questions.
  if (RE.quote.test(msg)) return startFlow(st, t);
  if (RE.price.test(msg)) {
    st.step = 'offer';
    return ask(t.price, t.offerChips);
  }
  const svc = matchService(msg);
  if (svc && svc !== 'Other') {
    const s = SERVICES.find((x) => x.en === svc);
    if (s) {
      st.step = 'offer';
      return ask(t.service(s), t.offerChips);
    }
  }
  if (RE.whatsapp.test(msg)) return { reply: t.whatsapp, whatsapp: wa(), suggestions: t.chips };
  if (RE.hours.test(msg)) return ask(t.hours, t.chips);
  if (RE.address.test(msg)) return { reply: t.address, maps: COMPANY.mapsUrl, suggestions: t.chips };
  if (RE.contact.test(msg)) return { reply: t.contact, whatsapp: wa(), suggestions: t.chips };
  if (RE.services.test(msg)) return ask(t.services, t.chips);
  if (RE.about.test(msg)) return ask(t.about, t.chips);
  if (RE.thanks.test(msg)) return ask(t.thanks, t.chips);
  if (RE.greet.test(msg)) return ask(t.greet, t.chips);
  if (RE.yes.test(msg)) return startFlow(st, t);
  return ask(t.unknown, t.chips);
}
