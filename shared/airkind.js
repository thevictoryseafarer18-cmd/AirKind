export const CITIES = [
  { id: 'delhi', name: 'New Delhi', country: 'India', short: 'IN', lat: 28.6139, lon: 77.209, aqi: 328, pm25: 156, temperature: 18, humidity: 62, scale: 'India AQI', transit: 'metro', neighborhood: 'South Delhi' },
  { id: 'gurugram', name: 'Gurugram', country: 'India', short: 'IN', lat: 28.4595, lon: 77.0266, aqi: 356, pm25: 193, temperature: 17, humidity: 64, scale: 'India AQI', transit: 'metro', neighborhood: 'Your neighborhood' },
  { id: 'mumbai', name: 'Mumbai', country: 'India', short: 'IN', lat: 19.076, lon: 72.8777, aqi: 156, pm25: 77, temperature: 27, humidity: 71, scale: 'India AQI', transit: 'train', neighborhood: 'Your neighborhood' },
  { id: 'bengaluru', name: 'Bengaluru', country: 'India', short: 'IN', lat: 12.9716, lon: 77.5946, aqi: 82, pm25: 49, temperature: 23, humidity: 58, scale: 'India AQI', transit: 'metro', neighborhood: 'Your neighborhood' },
  { id: 'london', name: 'London', country: 'United Kingdom', short: 'UK', lat: 51.5074, lon: -0.1278, aqi: 42, pm25: 7.6, temperature: 8, humidity: 77, scale: 'US AQI', transit: 'Tube', neighborhood: 'Your neighborhood' },
  { id: 'new-york', name: 'New York', country: 'United States', short: 'US', lat: 40.7128, lon: -74.006, aqi: 58, pm25: 12.8, temperature: 7, humidity: 61, scale: 'US AQI', transit: 'subway', neighborhood: 'Your neighborhood' },
];

export const DEFAULT_PROFILE = {
  name: '', cityId: 'delhi', household: 'family', children: true, olderAdults: false,
  sensitive: false, commute: 'car', distance: 10, purifier: false, budget: 'free',
};

export const SOURCES = {
  indoor: { name: 'EPA · Cleaner indoor air', citation: '1', url: 'https://www.epa.gov/emergencies-iaq/wildfires-and-indoor-air-quality-iaq' },
  exposure: { name: 'EPA · Reducing particle exposure', citation: '3', url: 'https://www.epa.gov/pmcourse/patient-exposure-and-high-particle-pollution-events' },
  india: { name: 'CPCB · India AQI categories', citation: '1', url: 'https://cpcb.nic.in/aqi_report.php' },
  us: { name: 'AirNow · US AQI explained', citation: null, url: 'https://www.airnow.gov/aqi/aqi-basics/' },
  model: { name: 'Open-Meteo · Air quality data', citation: null, url: 'https://open-meteo.com/en/docs/air-quality-api' },
};

export function normalizeProfile(input = {}) {
  const validCommutes = ['car', 'transit', 'walk', 'remote'];
  return {
    name: typeof input.name === 'string' ? input.name.trim().slice(0, 40) : '',
    cityId: CITIES.some(c => c.id === input.cityId) ? input.cityId : DEFAULT_PROFILE.cityId,
    household: ['solo', 'couple', 'family'].includes(input.household) ? input.household : 'family',
    children: typeof input.children === 'boolean' ? input.children : true,
    olderAdults: input.olderAdults === true,
    sensitive: input.sensitive === true,
    commute: validCommutes.includes(input.commute) ? input.commute : 'car',
    distance: Number.isFinite(Number(input.distance)) ? Math.min(60, Math.max(1, Number(input.distance))) : 10,
    purifier: input.purifier === true,
    budget: input.budget === 'flexible' ? 'flexible' : 'free',
  };
}

export function getBand(aqi, scale = 'India AQI') {
  const value = Math.max(0, Number(aqi) || 0);
  const bands = scale === 'India AQI'
    ? [ [50, 'Good', 'green'], [100, 'Satisfactory', 'lime'], [200, 'Moderate', 'yellow'], [300, 'Poor', 'orange'], [400, 'Very poor', 'red'], [Infinity, 'Severe', 'purple'] ]
    : [ [50, 'Good', 'green'], [100, 'Moderate', 'yellow'], [150, 'Unhealthy for sensitive groups', 'orange'], [200, 'Unhealthy', 'red'], [300, 'Very unhealthy', 'purple'], [Infinity, 'Hazardous', 'maroon'] ];
  const [max, label, tone] = bands.find(b => value <= b[0]);
  return { label, tone, max, elevated: scale === 'India AQI' ? value > 200 : value > 150, sensitive: value > 100 };
}

export function getDemoAir(city = CITIES[0]) {
  return {
    aqi: city.aqi, pm25: city.pm25, scale: city.scale, temperature: city.temperature,
    humidity: city.humidity, isLive: false, source: 'Illustrative winter scenario', updatedAt: null,
  };
}

export function buildPlan(profile, air = getDemoAir(), city = CITIES[0]) {
  const p = normalizeProfile(profile);
  const band = getBand(air.aqi, air.scale);
  const savings = Number((p.distance * (0.17 - 0.04)).toFixed(1));
  const commute = p.commute === 'car' ? {
    id: 'commute', time: 'Morning', category: 'A greener commute', icon: 'train', tone: 'sage',
    title: `Let the ${city.transit} do the moving.`,
    description: `Swap your ${p.distance} km car trip for the ${city.transit}. A little less traffic, a lighter footprint.`,
    impact: `~${savings.toFixed(1)} kg CO₂ avoided`, co2: savings,
    steps: [ `Find a practical ${city.transit} route for one ${p.distance} km journey. If transit is inaccessible, try sharing the ride or combining errands instead.`, band.elevated ? 'Keep time at busy roadside stops short. Do not replace the trip with strenuous outdoor cycling during this high-pollution scenario.' : 'Choose quieter walking routes to the station, away from heavy traffic where possible.', 'Check local service and current official air-quality updates before setting off.' ],
    why: 'Replacing a car journey can reduce transport emissions. Less fuel burned also means less tailpipe pollution, but your personal exposure depends on the route and ventilation.',
    note: `Illustrative, one-way estimate: ${p.distance} km × (0.17 kg CO₂/car-km − 0.04 kg CO₂/transit passenger-km). Assumes one person in the car. These are planning assumptions, not local measured emission factors. Actual savings vary with occupancy, vehicle, and electricity mix; lifecycle emissions are not included. This does not predict a change in city AQI.`,
    sources: ['exposure'],
  } : {
    id: 'commute', time: 'Morning', category: 'A gentler journey', icon: p.commute === 'remote' ? 'home' : 'train', tone: 'sage',
    title: p.commute === 'remote' ? 'Keep your morning close to home.' : band.elevated ? 'Make the journey a little gentler.' : 'Take the quieter way today.',
    description: p.commute === 'remote' ? 'Working from home? Bundle any essential errands into one trip.' : band.elevated ? 'Limit time beside busy roads and save strenuous outdoor exercise for cleaner air.' : 'Keep your low-emission routine and choose streets away from heavy traffic.',
    impact: p.commute === 'remote' ? 'Fewer unnecessary trips' : 'Less time beside traffic', co2: 0,
    steps: [ 'Check current local air-quality advice before you leave.', band.elevated ? 'Move vigorous exercise to a cleaner indoor space while pollution is high.' : 'Prefer a quieter route when safe and accessible.', 'Use your usual lower-emission transport when practical. Do not assume a quieter street guarantees clean air.' ],
    why: 'Shorter exposure near traffic can reduce the time you spend breathing concentrated roadside emissions. We do not assign a numerical exposure or carbon saving without a known alternative trip.',
    note: 'Your baseline routine already avoids a solo car commute, so we have not counted an extra carbon saving.', sources: ['exposure'],
  };
  return [commute, {
    id: 'clean-room', time: 'Afternoon', category: 'A healthier home', icon: 'home', tone: 'peach',
    title: p.purifier ? 'Give your purifier a little space.' : 'Make room for cleaner air.',
    description: p.purifier ? 'Keep air inlets clear and run your purifier in the room your family uses most.' : 'Create a cleaner-air corner. Keep smoke out and damp-dust instead of dry sweeping.',
    impact: 'Less indoor particle exposure', co2: 0,
    steps: [ 'Choose one room where your household spends plenty of time. Keep smoking, incense, and candles out.', p.purifier ? 'Run a correctly sized, non-ozone-generating HEPA air cleaner. Keep airflow unobstructed and maintain the filter as directed.' : p.budget === 'flexible' ? 'If affordable, consider a non-ozone-generating HEPA air cleaner with a clean-air delivery rate matched to the room size.' : 'Start free: damp-dust surfaces, keep outdoor shoes near the door, and avoid activities that create smoke. These help, but do not replace effective filtration.', 'Close windows while outside air is worse, only if indoor temperature and ventilation remain safe. Air the space when outdoor air improves; never block necessary combustion ventilation.' ],
    why: 'Reducing indoor particle sources and using appropriate filtration can lower indoor particle levels. Outdoor AQI alone cannot tell us your indoor air quality, and a HEPA filter does not remove carbon monoxide or CO₂.',
    note: 'No indoor PM₂.₅ reduction is promised or measured here. During unsafe heat or persistent indoor pollution, move to a safer, cleaner-air place. Keep working carbon monoxide alarms where relevant.',
    sources: ['indoor', 'exposure'],
  }, {
    id: 'smoke-free', time: 'Evening', category: 'A thoughtful little swap', icon: 'cooking', tone: 'lavender',
    title: 'A cozy evening. Minus the smoke.',
    description: 'Skip incense and candles tonight. Choose a low-smoke meal and a softer kind of glow.',
    impact: 'Fewer particles at the source', co2: 0,
    steps: [ 'Replace candles or incense with a lamp or battery-powered light.', 'Choose steaming or simmering instead of high-heat frying when possible. Never use charcoal or outdoor fuel-burning equipment indoors.', 'Use an externally venting kitchen extractor when cooking, while managing make-up air safely. Heavy outdoor smoke can enter through exhaust-driven leaks; avoid unnecessary fan use and reduce cooking smoke at the source.' ],
    why: 'Burning incense or candles and high-heat cooking can add particles indoors. Avoiding those sources is a practical way to reduce what your family breathes; it does not require a new gadget.',
    note: 'An air purifier is not a replacement for safe ventilation, fuel-appliance maintenance, or carbon monoxide alarms. A recirculating kitchen hood is not the same as an externally venting extractor.',
    sources: ['indoor'],
  }];
}

export const TIP_LIBRARY = [
  { id: 'room', title: 'One room. A little more breathing room.', category: 'At home', icon: 'wind', tone: 'sage', read: '3 min read', summary: 'A practical guide to making a cleaner-air space—without making your whole home a project.', planId: 'clean-room' },
  { id: 'kitchen', title: 'The clean-air habit hiding in your kitchen.', category: 'At home', icon: 'cooking', tone: 'peach', read: '2 min read', summary: 'Why what you don’t burn matters just as much as what you filter.', planId: 'smoke-free' },
  { id: 'journey', title: 'A lighter way from here to there.', category: 'On the move', icon: 'train', tone: 'lavender', read: '3 min read', summary: 'Small changes to your everyday commute, with an honest look at their impact.', planId: 'commute' },
  { id: 'children', title: 'Small lungs. A little extra care.', category: 'For families', icon: 'heart', tone: 'peach', read: '3 min read', summary: 'Make a flexible indoor play plan for days when outdoor particle pollution is high.',
    details: { title: 'Small lungs. A little extra care.', category: 'For families', icon: 'heart', tone: 'peach', steps: ['Check current official local advice before outdoor play. On high-pollution days, choose gentle activities in a cleaner indoor space.', 'Ask your school about its air-quality and indoor-activity policy. Minimize time waiting beside idling traffic.', 'Do not rely on an adult respirator for a child. Fit and tolerance matter; never put a mask on a child under two. Ask a pediatric clinician for age-appropriate advice.'], why: 'Children are among the groups more vulnerable to particle pollution. Reducing exposure is more reliable than assuming a mask or a closed window makes every situation safe.', note: 'Follow any existing asthma action plan. For persistent or worsening symptoms, contact a clinician; severe breathing difficulty or chest pain needs urgent care.', sources: ['exposure'] } },
  { id: 'respirator', title: 'A better fit for essential trips.', category: 'On the move', icon: 'shield', tone: 'sage', read: '2 min read', summary: 'What a well-fitting particle respirator can—and cannot—do.',
    details: { title: 'A better fit for essential trips.', category: 'On the move', icon: 'shield', tone: 'sage', steps: ['First reduce outdoor time and exertion during high particle pollution when practical.', 'For adults who must go out, a certified, well-fitting N95 or FFP2 respirator can reduce particle exposure. Follow fit and use instructions.', 'Cloth face coverings are not equivalent to a fitted particle respirator. Respirators do not remove all harmful gases.'], why: 'Filtration works only when air passes through the material rather than gaps around it. A respirator complements—but does not replace—cleaner indoor air and reduced exposure.', note: 'People with heart or lung conditions should ask a clinician about respirator use. Stop and seek help if breathing becomes difficult. Adult respirators are not a reliable fit for children.', sources: ['exposure'] } },
  { id: 'neighbors', title: 'Less idling. More looking out for each other.', category: 'For families', icon: 'users', tone: 'lavender', read: '2 min read', summary: 'A thoughtful starting point for your school gate or apartment community.',
    details: { title: 'Less idling. More looking out for each other.', category: 'For families', icon: 'users', tone: 'lavender', steps: ['Suggest a no-idling waiting area to your school or building manager, consistent with local traffic and safety rules.', 'Coordinate errands or shared rides with people you already know. Do not post children’s schedules or precise home addresses publicly.', 'Share official local air-quality advice rather than an unverified forecast.'], why: 'Avoiding unnecessary engine idling reduces fuel use and tailpipe emissions at the source. Community actions can make lower-emission routines more accessible.', note: 'We do not calculate a neighborhood AQI improvement from individual pledges. Local results depend on many pollution sources and weather.', sources: ['exposure'] } },
];

export const INITIATIVES = [
  { id: 'idle-free', category: 'AT THE SCHOOL GATE', title: 'A little less idling.', description: 'Make the school run a kinder one. Switch off the engine while safely parked and waiting.', icon: 'car', tone: 'sage', members: 28, commitment: 'I’ll avoid unnecessary engine idling.' },
  { id: 'shared-trip', category: 'AROUND THE NEIGHBORHOOD', title: 'One trip, a few more neighbors.', description: 'Combine a grocery run with someone you know, or choose a shared ride when practical.', icon: 'users', tone: 'peach', members: 16, commitment: 'I’ll explore one shared or combined trip.' },
  { id: 'smoke-free-evening', category: 'AT HOME, TOGETHER', title: 'Let’s clear the evening air.', description: 'Try an evening without candles, incense, or open waste burning—and share what worked.', icon: 'sparkles', tone: 'lavender', members: 43, commitment: 'I’ll make one evening smoke-free.' },
];

export function guidedResponse(question, profile, air, city) {
  const p = normalizeProfile(profile);
  const q = String(question).toLowerCase();
  const band = getBand(air.aqi, air.scale);
  const location = `${city.name} (${air.isLive ? 'model estimate' : 'demo scenario'}: ${air.aqi} ${air.scale}, ${band.label.toLowerCase()})`;
  const plan = buildPlan(p, air, city);
  const emergency = city.country === 'India' ? '112' : city.country === 'United Kingdom' ? '999 or 112' : '911';
  if (/can.?t breathe|cannot breathe|chest pain|blue lips|severe (?:difficulty |trouble )?(?:shortness|breathing)|difficulty breathing|trouble breathing|faint(?:ed|ing)?|unconscious|struggling to breathe/.test(q)) {
    return { text: `**Please get urgent medical help.**\nIf you or someone nearby has severe difficulty breathing, chest pain, blue lips, or fainting, call local emergency services now (${emergency} in ${city.country}). Do not wait for this app or an AQI update.\nMove away from smoke or fumes if you can do so safely. Follow an existing clinician-provided emergency or asthma action plan. I cannot diagnose symptoms or recommend changes to medication.`, sources: ['exposure'], mode: 'guided' };
  }
  if (/cough|wheez|symptom|asthma|medicine|inhaler/.test(q)) {
    return { text: `**Put symptoms before the number.**\nFor ${location}, reduce exposure and follow any existing clinician-provided action plan. I cannot diagnose you, change medication, or tell whether symptoms are caused by smog.\n- Move to a cleaner indoor space if safe.\n- Contact a healthcare professional about new, persistent, or worsening symptoms.\n- Severe breathing difficulty, chest pain, blue lips, or fainting needs emergency care now.\n**Why this helps:** reducing particle exposure is useful, but it is not a substitute for medical assessment.`, sources: ['exposure'], mode: 'guided' };
  }
  if (/mask|n95|ffp2|respirator/.test(q)) {
    const tip = TIP_LIBRARY.find(t => t.id === 'respirator').details;
    return { text: `**Start with less exposure, then think about fit.**\n${tip.steps.map(x => `- ${x}`).join('\n')}\n${p.children ? 'For your family: adult respirators may not fit children. Never put a mask on a child under two; ask a pediatric clinician for age-appropriate advice.\n' : ''}**The direct impact:** a well-fitting particle respirator can lower inhaled particles, but not all gases. No percentage reduction can be guaranteed for an individual.`, sources: ['exposure'], mode: 'guided' };
  }
  if (/school|child|kid|play|outdoor|run|exercise|walk|bike|cycling/.test(q)) {
    return { text: `**Make movement fit the air—not the other way around.**\nFor ${location}:\n- ${band.elevated ? 'Move strenuous outdoor exercise and children’s active play to a cleaner indoor space.' : band.sensitive ? 'People sensitive to pollution may need to shorten outdoor exertion. Check current local advice and watch for symptoms.' : 'A lower AQI generally allows more flexibility, but check current official local guidance and personal symptoms.'}\n- Keep necessary outdoor trips brief and away from heavy traffic where practical.\n- Ask your school or community center about indoor activities on polluted days.\n**The direct impact:** less time and exertion in polluted air can reduce the amount of pollution you breathe. We cannot calculate a personal exposure reduction from outdoor AQI alone.\n${air.isLive ? 'This modeled estimate is not a street-level monitor.' : 'This is a sample scenario, not a current outdoor-safety assessment.'}`, sources: ['exposure'], mode: 'guided' };
  }
  if (/commut|metro|car|transit|transport|carbon|co2|co₂|emission|footprint|travel/.test(q)) {
    const task = plan[0];
    return { text: `**${task.title}**\nFor your ${p.distance} km ${p.commute === 'remote' ? 'example trip' : 'usual trip'} in ${city.name}:\n${task.steps.map(x => `- ${x}`).join('\n')}\n**The direct impact:** ${task.why}\n${task.co2 ? `**Planning estimate: ~${task.co2.toFixed(1)} kg CO₂ avoided.** ${task.note}` : task.note}`, sources: task.sources, mode: 'guided' };
  }
  if (/cook|kitchen|candle|incense|dinner|gas stove|fry/.test(q)) {
    const task = plan[2];
    return { text: `**A cleaner-air evening starts at the source.**\n${task.steps.map(x => `- ${x}`).join('\n')}\n**The direct impact:** ${task.why}\n${task.note}`, sources: task.sources, mode: 'guided' };
  }
  if (/aqi|reading|air quality|number|forecast|weather|pollution level/.test(q)) {
    return { text: `**Here’s what your air snapshot means.**\n${city.name}: **${air.aqi} · ${band.label} · ${air.scale}**. ${air.isLive ? 'This is a current Open-Meteo model estimate, not a neighborhood sensor measurement.' : 'This is illustrative winter data—not a live reading or forecast.'}\n- AQI is an index for communicating outdoor air pollution. India AQI and US AQI have different categories and should not be compared directly.\n- ${band.elevated ? 'This scenario calls for reducing outdoor exertion and keeping indoor particle sources low.' : 'Use current official local guidance and individual symptoms to decide on outdoor activity.'}\n- Children, older adults, and people with heart or lung conditions may need extra precautions.\n**Important:** outdoor AQI does not measure your indoor air. No personal habit here is claimed to change the city’s AQI by a fixed amount.`, sources: [air.scale === 'India AQI' ? 'india' : 'us', 'exposure'], mode: 'guided' };
  }
  if (/home|indoor|room|window|purifier|filter|cheap|budget|free|plant|bedroom|clean/.test(q)) {
    const task = plan[1];
    return { text: `**Let’s make one room a little better.**\n${p.budget === 'free' ? 'We’ll start with no-cost habits for your household.' : 'You can combine simple habits with an appropriate filtration upgrade.'}\n${task.steps.map(x => `- ${x}`).join('\n')}\n**The direct impact:** ${task.why}\n${task.note}`, sources: task.sources, mode: 'guided' };
  }
  return { text: `**A little plan for your day in ${city.name}.**\nI’m using your ${p.household === 'family' ? 'family' : 'household'} preferences and the ${air.isLive ? 'modeled air estimate' : 'illustrative winter scenario'} (${air.aqi} ${air.scale}, ${band.label.toLowerCase()}).\n${plan.map(t => `- **${t.time}: ${t.title}** ${t.description}`).join('\n')}\n**What your choices change:** ${plan[0].co2 ? `the transport swap could avoid about ${plan[0].co2.toFixed(1)} kg CO₂ for one trip using illustrative emission factors. ` : 'fewer unnecessary journeys can reduce fuel use. '}The home habits focus on reducing particle sources and exposure—not promising a specific health improvement or lower city AQI.\nAsk me about your commute, cooking, a cleaner-air room, outdoor play, respirators, or what the AQI number means.`, sources: ['indoor', 'exposure'], mode: 'guided' };
}
