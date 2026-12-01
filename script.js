const $ = (selector) => document.querySelector(selector);

const EMAIL_DOMAIN = '@ortigas-cainta.sti.edu.ph';
const ORG_EVENT_ID_OFFSET = 2500000000;
const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CATEGORIES = ['Academic', 'Sports', 'Social', 'Workshop', 'Arts'];
const ALL_PROGRAMS = [
  'BS in Computer Science',
  'BS in Information Technology',
  'BS in Computer Engineering',
  'BS in Entertainment and Multimedia Computing',
  'BS in Multimedia Arts',
  'BS in Tourism Management',
  'BS in Hospitality Management',
  'BS in Criminology',
  'BS in Business Administration',
  'BS in Accountancy',
  'BS in Accounting Information System',
  'BA in Communication',
  'BS in Psychology',
];
const COURSES = ['Student Council', 'General (All Courses)', ...ALL_PROGRAMS];
const STUDENT_COURSES = ALL_PROGRAMS;

const CLOCK_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

function isoDate(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
}
const TODAY = isoDate();

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, (char) => entities[char]);
}

function normalizeAuthUser(user) {
  return {
    ...user,
    name: escapeHtml(user.name || ''),
    email: escapeHtml(user.email || ''),
    studentId: escapeHtml(user.studentId || ''),
    course: escapeHtml(user.course || ''),
    accessKey: escapeHtml(user.accessKey || ''),
    description: escapeHtml(user.description || ''),
  };
}

function to12Hour(value) {
  if (!value) return '9:00 AM';
  let [hours, minutes] = value.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${String(minutes).padStart(2, '0')} ${period}`;
}


const accounts = [
  {
    role: 'student',
    email: `balingao.406812${EMAIL_DOMAIN}`,
    password: 'student123',
    name: 'Hyds Balingao',
    studentId: '406812',
    course: 'BS in Computer Science',
  },
  {
    role: 'org',
    email: `org${EMAIL_DOMAIN}`,
    password: 'org123',
    accessKey: 'ORG-ALPHA',
    name: 'ALPHA',
    course: 'BS in Computer Science',
    members: 64,
  },
  {
    role: 'admin',
    email: `davis${EMAIL_DOMAIN}`,
    password: 'admin123',
    accessKey: 'ADMIN-KEY-2026',
    name: 'Sarah Davis',
  },
];

const FLOOR_HEIGHT = 0.9;

const campusPlaces = {
  'Parking (Back)': { kind: 'parking', box: [4.2, -9.75, 8.4, 4.7], label: 'Parking' },
  'Parking (Left)': { kind: 'parking', box: [-8.9, 0, 3.2, 10.8], label: 'Parking' },
  'PE Area (Gym)': {
    kind: 'pe', box: [-2.6, -9.2, 4, 4.2], label: 'PE Area',
    roof: { box: [-2.6, -9.0, 4.2, 4.6], height: 1.6, posts: [[-4.5, -11.1], [-0.7, -11.1], [-4.5, -8.8], [-0.7, -8.8]] },
  },
  'Gymnasium': { kind: 'gym', box: [-2.6, -4.9, 6.7, 3.6], label: 'Gymnasium' },
  'PE Area (Building C)': { kind: 'pe', box: [8.1, -3.75, 4, 3.3], label: 'PE Area' },
  'Building B': { kind: 'tower', box: [-4.55, 1, 4.4, 2.8], floors: 4, label: 'Building B' },
  'Building C': { kind: 'tower', box: [7.4, 0.4, 4.4, 2.8], floors: 5, rooftop: true, label: 'Building C' },
  'Gazebo': { kind: 'gazebo', box: [-1.17, 1.8, 1.75, 5.4], label: 'Gazebo' },
  'Court': { kind: 'court', box: [2.4, 1.25, 4.75, 6.3], label: 'Basketball Court' },
  'Chess Area': {
    kind: 'chess', box: [8.35, 4.2, 3.5, 2.9], label: 'Chess Tables',
    roof: { box: [8.3, 3.75, 3.9, 3.9], height: 1.35, posts: [[6.45, 5.6], [10.15, 5.6], [6.45, 3.7], [10.15, 3.7]] },
  },
  'Admission': {
    kind: 'admission', box: [1, 8.1, 10.5, 4], label: 'Admission',
    buildings: [[-2.55, 8.1, 2, 2], [4.1, 8.1, 2, 2]],
  },
  'Plaza': { kind: 'plaza', box: [1, 8.1, 10.5, 4], label: 'Plaza' },
  'Back Gate': { kind: 'backgate', box: [9.9, -6.75, 1.25, 2.3], label: 'Back Gate' },
  'Entrance': { kind: 'entrance', box: [-0.85, 11.6, 1.85, 1], label: 'Entrance' },
};

const locations = [
  { name: 'Convention Hall',      building: 'Building B · 1st floor', keyword: 'Convention',    place: 'Building B', floor: 1 },
  { name: 'Library',              building: 'Building B · 2nd floor', keyword: 'Library',       place: 'Building B', floor: 2 },
  { name: 'Student Consultation', building: 'Building B · 3rd floor', keyword: 'Student C',     place: 'Building B', floor: 3 },
  { name: 'Function Hall',        building: 'Building C · 1st floor', keyword: 'Function Hall', place: 'Building C', floor: 1 },
  { name: 'Engineering',          building: 'Building C · 2nd floor', keyword: 'Engineering',   place: 'Building C', floor: 2 },
  { name: 'IT Rooms',             building: 'Building C · 3rd floor', keyword: 'IT Rooms',      place: 'Building C', floor: 3 },
  { name: 'Rooftop Deck',         building: 'Building C · 5th floor', keyword: 'Rooftop',       place: 'Building C', floor: 5 },
  { name: 'University Gym',       building: 'Gymnasium',              keyword: 'University Gym', place: 'Gymnasium' },
  { name: 'PE Area (Gym)',        building: 'Covered, joined to the gym', keyword: 'PE Area (Gym)', place: 'PE Area (Gym)' },
  { name: 'Open Grounds',         building: 'Basketball Court',       keyword: 'Open Grounds',  place: 'Court' },
  { name: 'Chess Tables',         building: 'Covered PE area, joined to Building C', keyword: 'Chess', place: 'Chess Area' },
  { name: 'PE Area (Building C)', building: 'Beside Building C',      keyword: 'PE Area (Building C)', place: 'PE Area (Building C)' },
  { name: 'Gazebo',               building: 'Between Building B and the court', keyword: 'Gazebo', place: 'Gazebo' },
  { name: 'Admission',            building: 'Admission buildings',    keyword: 'Admission',     place: 'Admission' },
  { name: 'Plaza',                building: 'Covered, between the admission buildings', keyword: 'Plaza', place: 'Plaza' },
  { name: 'Parking (Left)',  building: 'West side',  keyword: 'Parking (Left)', place: 'Parking (Left)', bookable: false },
  { name: 'Parking (Back)',  building: 'North side', keyword: 'Parking (Back)', place: 'Parking (Back)', bookable: false },
  { name: 'Back Gate',       building: 'East side',  keyword: 'Back Gate',      place: 'Back Gate', bookable: false },
  { name: 'Entrance',        building: 'Main gate',  keyword: 'Entrance',       place: 'Entrance', bookable: false },
];

const events = [
  { id: 1, title: 'Student Council General Assembly', category: 'Social', date: isoDate(3), time: '9:00 AM',
    venue: 'Convention Hall', orgId: 'ORG-CSG', capacity: 500, status: 'Live',
    description: 'Council plans, budget report and an open forum with students.' },
  { id: 2, title: 'CS/IT Hackathon Kickoff', category: 'Academic', date: isoDate(4), time: '8:00 AM',
    venue: 'IT Rooms, Rm 203', orgId: 'ORG-ALPHA', capacity: 80, status: 'Live',
    description: 'Team up and build a campus app in one day, with mentors from the industry.' },
  { id: 3, title: 'CPE Robotics Workshop', category: 'Workshop', date: isoDate(5), time: '1:00 PM',
    venue: 'Engineering, Lab 2', orgId: 'ORG-ACES', capacity: 40, status: 'Pending review',
    description: 'Hands-on session on Arduino sensors and basic robot movement.' },
  { id: 4, title: 'BMMA Film Showcase', category: 'Arts', date: isoDate(6), time: '6:00 PM',
    venue: 'Function Hall', orgId: 'ORG-LIKHA', capacity: 150, status: 'Live',
    description: 'Screening of student short films, followed by a Q&A with the directors.' },
  { id: 5, title: 'Tourism Familiarization Orientation', category: 'Social', date: isoDate(7), time: '10:00 AM',
    venue: 'Student Consultation', orgId: 'ORG-TMSOC', capacity: 60, status: 'Live',
    description: 'Prepare for the annual familiarization trip: itinerary, safety and requirements.' },
  { id: 6, title: 'Culinary Showdown', category: 'Workshop', date: isoDate(8), time: '2:00 PM',
    venue: 'Function Hall, Demo Kitchen', orgId: 'ORG-HMSOC', capacity: 100, status: 'Live',
    description: 'Teams compete in a live cooking challenge judged by guest chefs.' },
  { id: 7, title: 'Photo Walk 2026', category: 'Arts', date: isoDate(9), time: '7:00 AM',
    venue: 'Open Grounds', orgId: 'ORG-APERTURE', capacity: 50, status: 'Live',
    description: 'A morning walk around campus with tips on composition and light.' },
  { id: 8, title: 'Intramurals Kick-off', category: 'Sports', date: isoDate(10), time: '9:00 AM',
    venue: 'University Gym', orgId: 'ORG-LABAN', capacity: 300, status: 'Live',
    description: 'Opening ceremony and first games of the inter-department sports festival.' },
  { id: 9, title: 'Tree Planting Drive', category: 'Social', date: isoDate(11), time: '8:00 AM',
    venue: 'Open Grounds', orgId: 'ORG-SIBOL', capacity: 120, status: 'Live',
    description: 'Help green the campus. Seedlings, gloves and snacks are provided.' },
  { id: 10, title: 'Battle of the Bands', category: 'Arts', date: isoDate(12), time: '5:00 PM',
    venue: 'Convention Hall', orgId: 'ORG-MUSICA', capacity: 400, status: 'Live',
    description: 'Student bands compete for the campus stage. Come cheer them on.' },
  { id: 11, title: 'Crime Scene Investigation Seminar', category: 'Academic', date: isoDate(13), time: '1:00 PM',
    venue: 'Library, Rm 2', orgId: 'ORG-CRIM', capacity: 90, status: 'Live',
    description: 'A guest investigator walks through how a real crime scene is processed.' },
  { id: 12, title: 'Business Plan Pitching', category: 'Academic', date: isoDate(14), time: '9:00 AM',
    venue: 'Student Consultation', orgId: 'ORG-ACTIONS', capacity: 70, status: 'Live',
    description: 'Student teams pitch their business ideas to a panel of entrepreneurs.' },
  { id: 13, title: 'Mental Health Awareness Talk', category: 'Social', date: isoDate(15), time: '1:00 PM',
    venue: 'Function Hall', orgId: 'ORG-SEEK', capacity: 100, status: 'Pending review',
    description: 'A talk on stress, wellbeing and where to find campus support.' },
  { id: 14, title: 'Freshmen Orientation', category: 'Social', date: isoDate(-20), time: '9:00 AM',
    venue: 'Convention Hall', orgId: 'ORG-ALPHA', capacity: 120, status: 'Archived',
    description: 'Welcome program for incoming students.' },
  { id: 15, title: 'Web Development Workshop', category: 'Workshop', date: isoDate(11), time: '1:00 PM',
    venue: 'IT Rooms, Rm 204', orgId: 'ORG-ALPHA', capacity: 60, status: 'Live',
    description: 'Hands-on workshop on building a responsive website from scratch.' },
];

function seedRegistration(eventId, name, emailName, status) {
  return { eventId, name, email: emailName + EMAIL_DOMAIN, status, ticket: '' };
}

const registrations = [
  seedRegistration(2, 'Cheska Fuentes', 'fuentes.401234', 'Checked in'),
  seedRegistration(2, 'Mark Jameson Molito', 'molito.402345', 'Pending'),
  seedRegistration(2, 'Joaquin Matthew Cera', 'cera.403456', 'Checked in'),
  seedRegistration(15, 'Yno Lopez', 'lopez.404567', 'Pending'),
  seedRegistration(15, 'John Mark Francisco', 'francisco.405678', 'Checked in'),
  seedRegistration(1, 'Erwin Serrano', 'serrano.407890', 'Pending'),
  seedRegistration(8, 'Gian Miguel Hernandez', 'hernandez.408901', 'Pending'),
  seedRegistration(14, 'Jullian Kerby Denaga', 'denaga.401234', 'Checked in'),
  seedRegistration(14, 'Effeny Mae Capalaran', 'capalaran.402345', 'Checked in'),
  seedRegistration(14, 'Genesis Delos Reyes', 'delosreyes.404567', 'Pending'),
];
registrations.forEach((registration, index) => {
  registration.ticket = 'CEC-2611-' + String(index + 1).padStart(4, '0');
});

const organizations = [
  { name: 'CSG', orgId: 'ORG-CSG', course: 'Student Council', members: 120, status: 'Approved',
    description: 'Central Student Government: the voice of all students.' },
  { name: 'ALPHA', orgId: 'ORG-ALPHA', course: 'BS in Information Technology', members: 64, status: 'Approved',
    description: 'Computer Science and IT students: coding, hackathons and tech talks.' },
  { name: 'ACES', orgId: 'ORG-ACES', course: 'BS in Computer Engineering', members: 48, status: 'Approved',
    description: 'Computer engineering students: robotics, electronics and workshops.' },
  { name: 'LIKHA', orgId: 'ORG-LIKHA', course: 'BS in Multimedia Arts', members: 52, status: 'Approved',
    description: 'Multimedia arts students: films, animation and creative showcases.' },
  { name: 'TMSOC', orgId: 'ORG-TMSOC', course: 'BS in Tourism Management', members: 45, status: 'Approved',
    description: 'Tourism management students: tours, trips and industry talks.' },
  { name: 'HMSOC', orgId: 'ORG-HMSOC', course: 'BS in Hospitality Management', members: 58, status: 'Approved',
    description: 'Hospitality management students: culinary and service events.' },
  { name: 'APERTURE', orgId: 'ORG-APERTURE', course: 'General (All Courses)', members: 40, status: 'Approved',
    description: 'Photography group open to all students.' },
  { name: 'LABAN', orgId: 'ORG-LABAN', course: 'General (All Courses)', members: 70, status: 'Approved',
    description: 'Sports and wellness group open to all students.' },
  { name: 'SIBOL', orgId: 'ORG-SIBOL', course: 'General (All Courses)', members: 36, status: 'Approved',
    description: 'Environment and community service group open to all students.' },
  { name: 'MUSICA ORCA', orgId: 'ORG-MUSICA', course: 'General (All Courses)', members: 33, status: 'Approved',
    description: 'Music and performing arts group open to all students.' },
  { name: 'CRIM VISION', orgId: 'ORG-CRIM', course: 'BS in Criminology', members: 55, status: 'Approved',
    description: 'Criminology students: seminars, simulations and field activities.' },
  { name: 'ACTIONS', orgId: 'ORG-ACTIONS', course: 'BS in Business Administration', members: 47, status: 'Approved',
    description: 'Business administration and communication students: pitches, fairs and talks.' },
  { name: 'SEEKOLOHIYA', orgId: 'ORG-SEEK', course: 'BS in Psychology', members: 30, status: 'Approved',
    description: 'Psychology students: wellbeing talks and community outreach.' },
  { name: 'Chess Club', orgId: 'ORG-CHESSCLUB', course: 'General (All Courses)', members: 18, status: 'Pending',
    description: 'Weekly chess training and friendly tournaments.' },
  { name: 'Esports Guild', orgId: 'ORG-ESPORTS', course: 'General (All Courses)', members: 25, status: 'Pending',
    description: 'Organizes campus esports leagues and watch parties.' },
];

const userDirectory = [
  { name: 'Hyds Balingao', email: `balingao.406812${EMAIL_DOMAIN}`, role: 'Student', status: 'Active' },
  { name: 'Cheska Fuentes', email: `fuentes.401234${EMAIL_DOMAIN}`, role: 'Student', status: 'Active' },
  { name: 'Mark Jameson Molito', email: `molito.409012${EMAIL_DOMAIN}`, role: 'Student', status: 'Offline' },
  ...organizations.filter((org) => org.status === 'Approved').map((org) => ({
    name: org.name,
    email: (org.orgId === 'ORG-ALPHA' ? 'org' : org.name.toLowerCase().replace(/[^a-z0-9]/g, '')) + EMAIL_DOMAIN,
    role: 'Organization',
    status: org.orgId === 'ORG-ALPHA' ? 'Active' : 'Offline',
  })),
];

let notificationCounter = 100;

const state = {
  user: null,
  authMode: 'login',
  authTab: 'student',
  page: 'home',
  query: '',
  category: 'All',
  orgFilter: 'All',
  attendeeEventId: 0,
  editingEventId: 0,
  selectedLocation: '',
  calendarOffset: 0,
  ticketCounter: 100,
  tabs: {},
  open: {},
  theme: 'system',
  notifications: [
    { id: 1, to: 'student', text: 'Welcome to Campus Event Companion.', time: timestamp(), read: false, link: { page: 'home' } },
    { id: 2, to: 'student', text: 'Schedule update: Intramurals kick-off time confirmed.', time: timestamp(), read: false,
      link: { page: 'explore', ref: 'event-8', patch: { query: '', category: 'All', orgFilter: 'All' } } },
    { id: 3, to: 'ORG-ALPHA', text: 'Welcome! Submit your events for review and track them in My Events.', time: timestamp(), read: false, link: { page: 'events' } },
    { id: 4, to: 'admin', text: 'New event for approval: CPE Robotics Workshop (ACES).', time: timestamp(), read: false, link: { page: 'events', ref: 'event-3' } },
    { id: 5, to: 'admin', text: 'New event for approval: Mental Health Awareness Talk (SEEKOLOHIYA).', time: timestamp(), read: false, link: { page: 'events', ref: 'event-13' } },
  ],
  settings: {
    emailNotifications: true,
    registrationConfirmations: true, eventReminders: true, eventChanges: true,
    orgAnnouncements: true, profileVisible: true,
    reviewUpdates: true, newRegistrations: true, checkInAlerts: false,
    publicOrgProfile: true, showMemberCount: true,
    newSubmissions: true, newOrgSignups: true, dailySummary: false,
  },
};

const NAV = {
  student: [
    ['home', 'Home'], ['explore', 'Explore Events'], ['my', 'My Events'], ['calendar', 'Calendar'],
    ['notifications', 'Notifications'], ['map', 'Campus Map'], ['profile', 'Profile'], ['settings', 'Settings'],
  ],
  org: [
    ['home', 'Dashboard'], ['events', 'My Events'], ['create', 'Create Event'], ['attendees', 'Attendees'],
    ['analytics', 'Analytics'], ['notifications', 'Notifications'], ['map', 'Campus Map'],
    ['profile', 'Org Profile'], ['settings', 'Settings'],
  ],
  admin: [
    ['home', 'Dashboard'], ['organizations', 'Organization Approvals'], ['events', 'Event Approvals'],
    ['users', 'Users'], ['reports', 'Reports'], ['notifications', 'Notifications'], ['map', 'Campus Map'],
    ['profile', 'Profile'], ['settings', 'Settings'],
  ],
};

const PANEL_LABEL = { student: 'Student portal', org: 'Org dashboard panel', admin: 'Admin panel' };

const findEvent = (id) => events.find((event) => event.id === id);
const liveEvents = () => events.filter((event) => event.status === 'Live' && !event.cancelled);
const orgEvents = () => events.filter((event) => event.orgId === state.user.accessKey);
const registrationCount = (eventId) => registrations.filter((r) => r.eventId === eventId).length;
const checkedInCount = (eventId) => registrations.filter((r) => r.eventId === eventId && r.status === 'Checked in').length;

function findLocation(event) {
  return locations.find((place) => event.venue.includes(place.keyword) || event.venue.includes(place.name));
}

function archivePastEvents() {
  events.forEach((event) => {
    if (event.status === 'Live' && event.date < TODAY) event.status = 'Archived';
  });
}


function orgOf(event) {
  if (event.orgName) return { name: event.orgName, course: event.orgCourse || '' };
  return organizations.find((org) => org.orgId === event.orgId) || { name: event.orgId, course: '' };
}

function lifecycleStatus(event) {
  if (event.cancelled) return 'Cancelled';
  return event.date < TODAY ? 'Ended' : 'Upcoming';
}

function reviewLabel(event) {
  if (event.status === 'Pending review') return event.revision ? 'On hold: needs revision' : 'Pending review';
  if (event.status === 'Rejected') return 'Rejected';
  return 'Approved';
}

function timestamp() {
  return new Date().toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function to24Hour(text) {
  const match = /^(\d+):(\d+) (AM|PM)$/.exec(text);
  if (!match) return '09:00';
  const hours = (Number(match[1]) % 12) + (match[3] === 'PM' ? 12 : 0);
  return `${String(hours).padStart(2, '0')}:${match[2]}`;
}

function notify(to, text, setting, link) {
  if (setting && state.settings[setting] === false) return;
  state.notifications.unshift({ id: ++notificationCounter, to, text, time: timestamp(), read: false, link: link || null });
}

function focusRef(ref) {
  if (!ref) return;
  const target = document.querySelector(`[data-ref="${ref}"]`) || document.querySelector(`[data-open-key="${ref}"]`);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  target.classList.add('flash');
  setTimeout(() => target.classList.remove('flash'), 2400);
}

function openNotification(id) {
  const item = state.notifications.find((n) => n.id === id);
  if (!item || !item.link) return;
  const { page, ref, patch } = item.link;
  if (patch) Object.assign(state, patch);
  if (page === 'attendees') state.tabs.attendees = 'active';
  if (ref && ref.startsWith('org-')) state.open[ref] = true;
  navigate(state.user.role, page);
  setTimeout(() => focusRef(ref), 60);
}

function notificationKeys() {
  const user = state.user;
  if (user.role === 'student') return ['student', user.email];
  if (user.role === 'org') return [user.accessKey];
  return ['admin'];
}
const myNotifications = () => state.notifications.filter((item) => notificationKeys().includes(item.to));
const unreadCount = () => myNotifications().filter((item) => !item.read).length;

function notificationsPage() {
  const list = myNotifications();
  const cards = list.map((item) => `
    <div class="card notification ${item.read ? '' : 'unread'} ${item.link ? 'clickable' : ''}" ${item.link ? `onclick="openNotification(${item.id})" role="button" tabindex="0" onkeydown="if(event.key==='Enter')openNotification(${item.id})"` : ''}>
      <div><p class="note-text">${item.text}</p><p class="text-small">${item.time}</p></div>
      <div class="row nowrap">${item.read ? '' : badge('New', 'info')}${item.link ? '<span class="view-hint">View ›</span>' : ''}</div>
    </div>`).join('');
  list.forEach((item) => { item.read = true; });
  return cards || '<p>You’re all caught up. Nothing new right now.</p>';
}


const badge = (text, tone = '') => `<span class="badge ${tone}">${text}</span>`;

function statusTone(status) {
  if (['Live', 'Approved', 'Active', 'Checked in'].includes(status)) return 'ok';
  if (['Pending review', 'Pending', 'On hold: needs revision'].includes(status)) return 'warn';
  if (status === 'Upcoming') return 'info';
  if (['Archived', 'Offline', 'Ended'].includes(status)) return '';
  return 'bad';
}

const statCard = (value, label) => `<div class="card stat"><b>${value}</b><p>${label}</p></div>`;

function dataTable(headers, rows, refs = []) {
  const head = headers.map((text) => `<th>${text}</th>`).join('');
  const body = rows.map((cells, i) => `<tr${refs[i] ? ` data-ref="${refs[i]}"` : ''}>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
  return `<div class="table-wrap card"><table><tr>${head}</tr>${body}</table></div>`;
}

function barRow(label, value, max) {
  const width = max ? (value / max) * 100 : 0;
  return `<div class="bar-row"><span>${label}</span><i class="bar-fill" style="width:${width}%"></i><b>${value}</b></div>`;
}

function avatar(user, size) {
  const base = `width:${size}px;height:${size}px;border-radius:50%;flex-shrink:0;`;
  if (user.photo) return `<img alt="" src="${user.photo}" style="${base}object-fit:cover">`;
  const initials = user.name.split(' ').map((word) => word[0]).slice(0, 2).join('');
  return `<span style="${base}display:inline-flex;align-items:center;justify-content:center;` +
    `background:var(--accent);color:#fff;font-weight:700;font-size:${Math.round(size / 2.4)}px">${initials}</span>`;
}

function dateBox(isoDateString) {
  const [, month, day] = isoDateString.split('-');
  return `<div class="date-box"><b>${Number(day)}</b>${MONTHS[Number(month)]}</div>`;
}

function eventRow(event, actionHtml = '') {
  const org = orgOf(event);
  return `
    <div class="card event-card" data-ref="event-${event.id}">
      ${event.image ? `<img class="event-cover" alt="" src="${event.image}">` : ''}
      <div class="event-row">
      ${dateBox(event.date)}
      <div>
        <h3>${event.title}</h3>
        <p>${event.time} · ${event.venue} ·
          <a class="link" onclick="showEventOnMap(${event.id})">View on map</a></p>
        <p class="org-line">${badge(escapeHtml(org.name), 'info')}${org.course ? ` <span class="text-small">${escapeHtml(org.course)}</span>` : ''}</p>
      </div>
      ${actionHtml}
      </div>
    </div>`;
}

function tabButtons(key, options) {
  const current = state.tabs[key] || options[0][0];
  const buttons = options.map(([value, label]) =>
    `<button type="button" class="${current === value ? 'on' : ''}" onclick="setTab('${key}','${value}')">${label}</button>`
  ).join('');
  return `<div class="tabs narrow">${buttons}</div>`;
}
const isArchiveTab = (key) => state.tabs[key] === 'archive';

function setTab(key, value) {
  state.tabs[key] = value;
  render();
}

const openClass = (key) => (state.open[key] ? 'open' : '');

function toggleOpen(key) {
  state.open[key] = !state.open[key];
  document.querySelectorAll('[data-open-key]').forEach((element) => {
    if (element.dataset.openKey !== key) return;
    element.classList.toggle('open', state.open[key]);
    const head = element.querySelector(':scope > [aria-expanded]');
    if (head) head.setAttribute('aria-expanded', String(state.open[key]));
  });
}

function collapsible(key, headHtml, bodyHtml, extraClass = '') {
  const open = Boolean(state.open[key]);
  return `
    <div class="collapsible ${extraClass} ${openClass(key)}" data-open-key="${key}">
      <div class="collapsible-head" role="button" tabindex="0" aria-expanded="${open}"
           onclick="toggleOpen('${key}')"
           onkeydown="if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); toggleOpen('${key}'); }">
        <div>${headHtml}</div>
        <span class="chev" aria-hidden="true">&#9662;</span>
      </div>
      <div class="collapsible-body"><div class="collapsible-inner"><div class="collapsible-content">${bodyHtml}</div></div></div>
    </div>`;
}

function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.className = 'show';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { element.className = ''; }, 3000);
}

function openModal(html) {
  $('#modal-root').innerHTML =
    `<div class="overlay" onclick="if (event.target === this) closeModal()"><div class="modal">${html}</div></div>`;
}

function closeModal() {
  const scanner = qrScanner;
  qrScanner = null;
  if (scanner) scanner.stop().then(() => scanner.clear()).catch(() => {});
  $('#modal-root').innerHTML = '';
}

function drawQr(elementId, text) {
  const box = $('#' + elementId);
  if (!box) return;
  box.innerHTML = '';
  if (typeof QRCode === 'undefined') { box.textContent = text; return; }
  new QRCode(box, { text, width: 176, height: 176, correctLevel: QRCode.CorrectLevel.M });
}


let downloadsApi;

async function getDownloadsApi() {
  if (downloadsApi === undefined) {
    try {
      downloadsApi = typeof claude !== 'undefined' ? await claude.use('downloads') : null;
    } catch (error) {
      downloadsApi = null;
    }
  }
  return downloadsApi;
}

async function saveFile(filename, data, mimeType) {
  const api = await getDownloadsApi();

  if (api) {
    try {
      await api.save({ filename, data });
      toast('Saved ' + filename);
    } catch (error) {
      if (!error || error.code !== 'declined') toast('Downloads aren’t available here');
    }
    return;
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([data], { type: mimeType }));
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function exportCsv(rows, name) {
  const quote = (cell) => '"' + String(cell).replace(/"/g, '""') + '"';
  const csv = rows.map((row) => row.map(quote).join(',')).join('\n');
  saveFile(name + '.csv', csv, 'text/csv');
}

function exportReportPdf(archived) {
  if (!window.jspdf) return toast('The PDF tool could not load. Check your connection.');

  const doc = new window.jspdf.jsPDF();
  const reportEvents = events.filter((event) => (event.status === 'Archived') === archived);
  let y = 20;

  doc.setFontSize(18);
  doc.text('Campus Event Companion - Report', 14, y);
  y += 8;
  doc.setFontSize(11);
  doc.text(`${archived ? 'Archived' : 'Active'} events  |  ${new Date().toLocaleDateString()}`, 14, y);
  y += 12;

  doc.setFont('helvetica', 'bold');
  doc.text('Event', 14, y);
  doc.text('Status', 100, y);
  doc.text('Registered', 135, y);
  doc.text('Checked in', 168, y);
  doc.setFont('helvetica', 'normal');
  y += 7;

  reportEvents.forEach((event) => {
    if (y > 280) { doc.addPage(); y = 20; }
    doc.text(event.title.slice(0, 42), 14, y);
    doc.text(event.status, 100, y);
    doc.text(String(registrationCount(event.id)), 135, y);
    doc.text(String(checkedInCount(event.id)), 168, y);
    y += 7;
  });
  if (!reportEvents.length) doc.text('No events.', 14, y);

  saveFile(`report-${archived ? 'archive' : 'active'}.pdf`, doc.output('arraybuffer'), 'application/pdf');
}

function exportAttendees(eventId) {
  const rows = [['Name', 'Email', 'Status']];
  registrations
    .filter((registration) => registration.eventId === eventId)
    .forEach((r) => rows.push([r.name, r.email, r.status]));
  exportCsv(rows, 'attendees');
}

function renderLogin() {
  document.body.dataset.role = state.authTab;
  if (state.authMode === 'signup' && state.authTab !== 'admin') return renderSignup();

  const tabs = ['student', 'org', 'admin'].map((role) =>
    `<button type="button" class="${role === state.authTab ? 'on' : ''}" onclick="switchAuthTab('${role}')">` +
    `${role === 'org' ? 'Organization' : role[0].toUpperCase() + role.slice(1)}</button>`
  ).join('');
  const demoLinks = accounts.slice(0, 3)
    .map((account, index) => `<a onclick="fillDemoAccount(${index})">${account.role}</a>`)
    .join(' · ');
  const roleName = state.authTab === 'org' ? 'Organization' : state.authTab[0].toUpperCase() + state.authTab.slice(1);

  $('#app').innerHTML = `
    <div class="auth">
      <div class="hero">
        <h1>${roleName} Login</h1>
        <p>Log in to continue to Campus Event Companion.</p>
        <p class="mt-sm">Your go-to platform for discovering and managing campus events.
          Built for students, organizations, and campus leaders.</p>
      </div>

      <form class="auth-form" onsubmit="handleLogin(event)">
        <h2>Log in as ${roleName}</h2>
        <div class="tabs">${tabs}</div>

        <label for="login-email">Email</label>
        <input id="login-email" type="email" autocomplete="username" required
               placeholder="surname.123456${EMAIL_DOMAIN}">
        <label for="login-password">Password</label>
        <input id="login-password" type="password" autocomplete="current-password" required placeholder="Password">

        <div class="form-error" id="form-error" role="alert"></div>
        <button class="btn" type="submit">Log in</button>

        <div class="demo-accounts">Demo accounts, tap to fill:<br>${demoLinks}</div>
        ${state.authTab !== 'admin'
          ? `<p class="mt-sm">No account?
               <a class="link" onclick="showAuth('signup')">Create an account</a></p>`
          : ''}
      </form>
    </div>`;
}

function switchAuthTab(role) {
  state.authTab = role;
  if (role === 'admin') state.authMode = 'login';
  renderLogin();
}

function showAuth(mode) {
  state.authMode = mode;
  renderLogin();
}

function fillDemoAccount(index) {
  const account = accounts[index];
  state.authTab = account.role;
  state.authMode = 'login';
  renderLogin();
  $('#login-email').value = account.email;
  $('#login-password').value = account.password;
}

async function authRequest(action, data = {}) {
  let response;
  try {
    response = await fetch(`api/auth.php?action=${encodeURIComponent(action)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(data),
    });
  } catch (error) {
    throw new Error('Cannot reach the XAMPP API. Start Apache and open this app through http://localhost/.');
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The XAMPP API did not respond. Open this app through Apache at http://localhost/.');
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

async function handleLogin(event) {
  event.preventDefault();
  const email = $('#login-email').value.trim().toLowerCase();
  const password = $('#login-password').value;
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Logging in...';
  $('#form-error').textContent = '';
  try {
    const result = await authRequest('login', { email, password, role: state.authTab });
    state.user = normalizeAuthUser(result.user);
    state.page = 'home';
    try {
      if (state.user.role === 'student') {
        await syncStudentRegistrations();
      }
      if (state.user.role === 'admin') {
        await syncRegisteredOrganizations();
      }
      await syncDatabaseEvents(state.user.role);
    } catch (error) {
      toast(error.message);
    }
    render();
  } catch (error) {
    $('#form-error').textContent = error.message;
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = 'Log in';
    }
  }
}

async function syncRegisteredOrganizations() {
  const result = await authRequest('organizations');
  result.organizations.forEach((registered) => {
    const org = {
      name: escapeHtml(registered.name),
      orgId: registered.orgId,
      course: escapeHtml(registered.course || ''),
      members: registered.members,
      status: registered.status[0].toUpperCase() + registered.status.slice(1),
      description: escapeHtml(registered.description || ''),
      registered: true,
    };
    const existing = organizations.find((item) => item.orgId === org.orgId);
    if (existing) Object.assign(existing, org);
    else organizations.push(org);

    const directoryEntry = userDirectory.find((item) => item.email === registered.email);
    if (directoryEntry) {
      directoryEntry.name = org.name;
      directoryEntry.status = org.status === 'Approved' ? 'Active' : 'Offline';
    } else {
      userDirectory.push({
        name: org.name,
        email: registered.email,
        role: 'Organization',
        status: org.status === 'Approved' ? 'Active' : 'Offline',
      });
    }
  });
}

async function syncStudentRegistrations() {
  const result = await authRequest('event-registrations', { operation: 'list' });
  for (let index = registrations.length - 1; index >= 0; index--) {
    if (registrations[index].email === state.user.email) registrations.splice(index, 1);
  }
  registrations.push(...result.registrations);
}

function normalizeDatabaseEvent(event) {
  return {
    ...event,
    title: escapeHtml(event.title || ''),
    category: escapeHtml(event.category || ''),
    time: escapeHtml(event.time || ''),
    venue: escapeHtml(event.venue || ''),
    description: escapeHtml(event.description || ''),
    orgName: event.orgName || event.orgId || '',
    orgCourse: event.orgCourse || '',
    persistent: true,
  };
}

async function syncDatabaseEvents(role) {
  if (!['student', 'org', 'admin'].includes(role)) return;
  const result = await authRequest('event-management', { operation: 'list' });
  for (let index = events.length - 1; index >= 0; index--) {
    if (events[index].persistent) events.splice(index, 1);
  }
  events.push(...result.events.map(normalizeDatabaseEvent));
}

async function logout() {
  try {
    await authRequest('logout');
  } catch (error) {
    toast(error.message);
  }
  state.user = null;
  renderLogin();
}

function toggleUserMenu() {
  const menu = $('#user-menu');
  const toggle = $('#user-menu-toggle');
  if (!menu || !toggle) return;
  menu.hidden = !menu.hidden;
  toggle.setAttribute('aria-expanded', String(!menu.hidden));
}

function closeUserMenu() {
  const menu = $('#user-menu');
  const toggle = $('#user-menu-toggle');
  if (!menu || !toggle || menu.hidden) return;
  menu.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
}

document.addEventListener('click', (event) => {
  if (!event.target.closest('.user-menu')) closeUserMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeUserMenu();
});


const SIGNUP_FIELDS = {
  student: [
    ['Full Name', 'text'], ['Student ID', 'text'], ['Course', 'course'],
    ['School Email', 'email'], ['Password', 'password'], ['Confirm Password', 'password'],
  ],
  org: [
    ['Organization Name', 'text'], ['Organization ID', 'text'], ['Course the organization is for', 'select'],
    ['Description', 'textarea'], ['Number of Members', 'number'],
    ['Password', 'password'], ['Confirm Password', 'password'],
  ],
};

function signupField([label, type], index) {
  const id = `signup-${index}`;
  let input;
  if (type === 'textarea') {
    input = `<textarea id="${id}" rows="3" required></textarea>`;
  } else if (type === 'course') {
    input = `
      <div class="combo">
        <input id="${id}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="course-list" required
               placeholder="Select or type your course"
               onfocus="comboOpen(true)" oninput="comboOpen(false)" onkeydown="comboKey(event)" onblur="comboClose()">
        <button type="button" class="combo-toggle" tabindex="-1" aria-label="Show courses"
                onmousedown="event.preventDefault()" onclick="comboToggle()">&#9662;</button>
        <ul id="course-list" class="combo-list" role="listbox"></ul>
      </div>`;
  } else if (type === 'select') {
    input = `<select id="${id}" required>${COURSES.map((course) => `<option>${course}</option>`).join('')}</select>`;
  } else {
    input = `<input id="${id}" type="${type}"` +
      (type === 'email' ? ` placeholder="surname.123456${EMAIL_DOMAIN}"` : '') +
      (type === 'number' ? ' min="1"' : '') +
      (type === 'password' ? ' minlength="8" autocomplete="new-password"' : '') + ' required>';
  }
  return `<label for="${id}">${label}</label>${input}`;
}

function renderSignup() {
  document.body.dataset.role = state.authTab;
  const tabs = ['student', 'org'].map((role) =>
    `<button type="button" class="${role === state.authTab ? 'on' : ''}" onclick="switchAuthTab('${role}')">` +
    `${role === 'org' ? 'Organization' : 'Student'}</button>`
  ).join('');
  const roleName = state.authTab === 'org' ? 'Organization' : 'Student';

  $('#app').innerHTML = `
    <div class="auth">
      <div class="hero">
        <h1>${roleName} Sign Up</h1>
        <p>Create your account for Campus Event Companion.</p>
        <p class="mt-sm">Your go-to platform for discovering and managing campus events.
          Built for students, organizations, and campus leaders.</p>
      </div>

      <form class="auth-form" onsubmit="handleSignup(event)">
        <h2>Create ${state.authTab === 'org' ? 'an Organization' : 'a Student'} Account</h2>
        <div class="tabs">${tabs}</div>
        ${SIGNUP_FIELDS[state.authTab].map(signupField).join('')}
        <div class="form-error" id="form-error" role="alert"></div>
        <button class="btn" type="submit">Create Account</button>
        <p class="mt-sm">Already have an account?
          <a class="link" onclick="showAuth('login')">Log In</a></p>
      </form>
    </div>`;
}

async function handleSignup(event) {
  event.preventDefault();
  const values = SIGNUP_FIELDS[state.authTab].map((field, index) => $('#signup-' + index).value.trim());
  const errorElement = $('#form-error');
  const isOrg = state.authTab === 'org';
  const password = values[values.length - 2];
  const confirmation = values[values.length - 1];

  if (values.some((value) => !value)) {
    errorElement.textContent = 'Please fill in every field.';
    return;
  }
  if (password.length < 8) {
    errorElement.textContent = 'Password needs at least 8 characters.';
    return;
  }
  if (password !== confirmation) {
    errorElement.textContent = 'Passwords don’t match.';
    return;
  }

  let account;
  let request;
  if (isOrg) {
    const [name, orgId, course, description, members] = values;
    if (!(Number(members) > 0)) {
      errorElement.textContent = 'Enter how many members you have.';
      return;
    }
    request = { role: 'org', name, orgId, course, description, members: Number(members), password };
  } else {
    const [name, studentId, course, rawEmail] = values;
    const email = rawEmail.toLowerCase();
    if (!email.endsWith(EMAIL_DOMAIN)) {
      errorElement.textContent = `Use your school email ending in ${EMAIL_DOMAIN}.`;
      return;
    }
    request = { role: 'student', name, studentId, course, email, password };
  }

  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Creating account...';
  errorElement.textContent = '';
  try {
    const result = await authRequest('register', request);
    account = normalizeAuthUser(result.user);
    if (isOrg) {
      organizations.push({
        name: account.name, orgId: account.accessKey, course: account.course,
        members: account.members, status: 'Pending', description: account.description, registered: true,
      });
      userDirectory.push({ name: account.name, email: account.email, role: 'Organization', status: 'Offline' });
      notify('admin', `New organization registered: ${account.name} (${account.course}).`, 'newOrgSignups', {
        page: 'organizations', ref: 'org-' + account.accessKey,
      });
    } else {
      userDirectory.push({ name: account.name, email: account.email, role: 'Student', status: 'Offline' });
    }
    state.authMode = 'login';
    renderLogin();
    $('#login-email').value = account.email;
    toast(isOrg
      ? `Organization registered. Login email: ${account.email}. Admin approval is required.`
      : 'Account created. Log in with your new password.');
  } catch (error) {
    errorElement.textContent = error.message;
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = 'Create Account';
    }
  }
}


function navigate(role, page) {
  if (!state.user) return renderLogin();
  if (role !== state.user.role) {
    toast(`Access denied: the ${role} panel belongs to a different account type.`);
    return;
  }
  state.page = page;
  state.editingEventId = 0;
  eventImageDraft = { owner: -1, data: '' };
  render();
  scrollTo(0, 0);
}

function render() {
  archivePastEvents();

  const user = state.user;
  const role = user.role;
  const otherRoles = ['student', 'org', 'admin'].filter((item) => item !== role);
  const pageTitle = NAV[role].find(([key]) => key === state.page)[1];
  document.body.dataset.role = role;

  const content = pages[role][state.page]();
  const isWidePage = state.page === 'map' || (role === 'student' && state.page === 'home');
  const unread = unreadCount();

  const links = NAV[role].map(([key, label]) => {
    const bubble = key === 'notifications' && unread ? `<span class="count">${unread}</span>` : '';
    return `<a class="${key === state.page ? 'active' : ''}" onclick="navigate('${role}','${key}')">${label}${bubble}</a>`;
  }).join('');
  const testLinks = otherRoles.map((other) =>
    `<a onclick="navigate('${other}','home')">Open ${other} panel</a>`
  ).join('');

  $('#app').innerHTML = `
    <div class="app">
      <aside class="sidebar" id="sidebar">
        <div class="brand">Campus Event Companion<small>${PANEL_LABEL[role]}</small></div>
        ${links}
        <div class="test-access"><span>Test access</span>${testLinks}</div>
      </aside>

      <div class="main">
        <header class="topbar">
          <button class="menu-btn" aria-label="Menu" onclick="$('#sidebar').classList.toggle('open')">&#9776;</button>
          <b>${pageTitle}</b>
          <div class="user-menu">
            <button type="button" id="user-menu-toggle" class="user-chip user-menu-toggle"
                    aria-haspopup="menu" aria-expanded="false" aria-controls="user-menu"
                    onclick="toggleUserMenu()">
              ${avatar(user, 30)}${user.name}<span class="user-menu-chevron" aria-hidden="true">&#9662;</span>
            </button>
            <div id="user-menu" class="user-menu-dropdown" role="menu" hidden>
              <button type="button" role="menuitem" onclick="logout()">Log out</button>
            </div>
          </div>
        </header>
        <main class="page ${isWidePage ? 'wide' : ''}">${content}</main>
      </div>
    </div>`;

  if (state.page === 'map') initCampusMap();
}


function registerButton(event) {
  const alreadyRegistered = registrations.some(
    (r) => r.eventId === event.id && r.email === state.user.email
  );
  return alreadyRegistered
    ? badge('Registered', 'ok')
    : `<button class="btn" onclick="openRegistration(${event.id})">Register</button>`;
}

function studentHome() {
  const firstName = state.user.name.split(' ')[0];
  const categoryChips = CATEGORIES.map((category) =>
    `<button class="chip" onclick="browseCategory('${category}')">${category}</button>`
  ).join('');
  const orgNames = [...new Set([
    ...organizations.filter((org) => org.status === 'Approved').map((org) => org.name),
    ...liveEvents().map((event) => orgOf(event).name),
  ])];
  const orgChips = orgNames.map((name) => {
    const handlerName = JSON.stringify(name).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    return `<button class="chip" onclick="browseOrg(${handlerName})">${escapeHtml(name)}</button>`;
  }).join('');
  const upcoming = liveEvents().slice(0, 4).map((event) => eventRow(event, registerButton(event))).join('');

  return `
    <section class="home-banner">
      <h2>Welcome Back, ${firstName}!</h2>
      <p>Find something exciting happening on campus.</p>
    </section>

    <div class="home-grid">
      <section>
        <h3>Upcoming Events</h3>
        ${upcoming}
        <button class="btn secondary" onclick="browseCategory('All')">View all events</button>
      </section>

      <aside class="home-side">
        <div class="card"><h3>Categories</h3><div class="row mt-sm">${categoryChips}</div></div>
        <div class="card"><h3>Browse by Organization</h3><div class="row mt-sm">${orgChips}</div></div>
      </aside>
    </div>`;
}

function browseCategory(category) {
  state.category = category;
  state.orgFilter = 'All';
  navigate('student', 'explore');
}

function browseOrg(orgName) {
  state.orgFilter = orgName;
  state.category = 'All';
  navigate('student', 'explore');
}

function renderEventList() {
  const query = state.query.toLowerCase();
  const matches = liveEvents().filter((event) =>
    (state.category === 'All' || event.category === state.category) &&
    (state.orgFilter === 'All' || orgOf(event).name === state.orgFilter) &&
    event.title.toLowerCase().includes(query)
  );
  if (!matches.length) return '<p>No events match. Try another search, category or organization.</p>';
  return matches.map((event) => eventRow(event, registerButton(event))).join('');
}

function filterEvents() {
  state.query = $('#search-input').value;
  state.category = $('#category-select').value;
  state.orgFilter = $('#org-select').value;
  $('#event-list').innerHTML = renderEventList();
}

function studentExplore() {
  const option = (value, label, current) =>
    `<option value="${escapeHtml(value)}" ${value === current ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  const categoryOptions = ['All', ...CATEGORIES]
    .map((category) => option(category, category === 'All' ? 'All categories' : category, state.category)).join('');
  const orgNames = [...new Set([
    ...organizations.filter((org) => org.status === 'Approved').map((org) => org.name),
    ...liveEvents().map((event) => orgOf(event).name),
  ])];
  const orgOptions = ['All', ...orgNames]
    .map((name) => option(name, name === 'All' ? 'All organizations' : name, state.orgFilter)).join('');

  return `
    <div class="row">
      <input id="search-input" class="grow-2" placeholder="Search events"
             value="${escapeHtml(state.query)}" oninput="filterEvents()">
      <select id="category-select" class="grow" onchange="filterEvents()">${categoryOptions}</select>
      <select id="org-select" class="grow" onchange="filterEvents()">${orgOptions}</select>
    </div>
    <div id="event-list">${renderEventList()}</div>`;
}

function studentMyEvents() {
  const mine = registrations.filter((r) => r.email === state.user.email);
  if (!mine.length) {
    return '<p>You haven’t registered for any events yet. Open Explore Events to find one.</p>';
  }
  return mine.map((registration) => {
    const event = findEvent(registration.eventId);
    const lifecycle = lifecycleStatus(event);
    const actions = lifecycle === 'Upcoming'
      ? `<button class="btn" onclick="showTicket(${event.id})">Ticket</button>
         <button class="btn secondary" onclick="cancelRegistration(${event.id})">Cancel</button>`
      : '';
    return eventRow(event, `<div class="row">${badge(lifecycle, statusTone(lifecycle))}${actions}</div>`);
  }).join('');
}

function studentCalendar() {
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth() + state.calendarOffset, 1);
  const year = firstOfMonth.getFullYear();
  const month = firstOfMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const headings = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    .map((day) => `<div class="calendar-heading">${day}</div>`).join('');
  const blanks = '<div class="calendar-blank"></div>'.repeat(firstOfMonth.getDay());

  let days = '';
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const pills = liveEvents()
      .filter((event) => event.date === iso)
      .map((event) => `<span class="calendar-event">${event.title}</span>`).join('');
    days += `<div class="calendar-day">${day}${pills}</div>`;
  }

  return `
    <div class="row spread">
      <h2>${firstOfMonth.toLocaleString('en', { month: 'long' })} ${year}</h2>
      <div class="row">
        <button class="btn secondary" aria-label="Previous month" onclick="changeMonth(-1)">&lsaquo;</button>
        <button class="btn secondary" aria-label="Next month" onclick="changeMonth(1)">&rsaquo;</button>
      </div>
    </div>
    <div class="calendar mt-sm">${headings}${blanks}${days}</div>`;
}

function changeMonth(step) {
  state.calendarOffset += step;
  render();
}


function openRegistration(eventId) {
  const event = findEvent(eventId);
  const user = state.user;
  openModal(`
    ${event.image ? `<img class="event-cover modal-cover" alt="" src="${event.image}">` : ''}
    <h2>Register for ${event.title}</h2>
    <p>${event.date} · ${event.time} · ${event.venue}</p>
    <label>Full name</label><input value="${user.name}" readonly>
    <label>Student ID</label><input value="${user.studentId}" readonly>
    <label>Course</label><input value="${user.course}" readonly>
    <label>Email</label><input value="${user.email}" readonly>
    <div class="row mt-md">
      <button class="btn" onclick="confirmRegistration(${eventId})">Confirm registration</button>
      <button class="btn secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

async function confirmRegistration(eventId) {
  const event = findEvent(eventId);
  const button = $('#modal-root .modal .btn');
  if (button) {
    button.disabled = true;
    button.textContent = 'Saving...';
  }
  let registration;
  try {
    const result = await authRequest('event-registrations', { operation: 'register', eventId });
    registration = result.registration;
    registrations.push(registration);
  } catch (error) {
    toast(error.message);
    if (button && button.isConnected) {
      button.disabled = false;
      button.textContent = 'Confirm registration';
    }
    return;
  }
  const ticket = registration.ticket;
  notify(state.user.email, `Your registration for ${event.title} is confirmed.`, 'registrationConfirmations', { page: 'my', ref: 'event-' + eventId });
  notify(event.orgId, `${state.user.name} registered for ${event.title}.`, 'newRegistrations', { page: 'attendees', patch: { attendeeEventId: eventId } });

  openModal(`
    <div class="center">
      <h2>Registration successful</h2>
      <p>You’re registered for ${event.title}.</p>
      <div class="mt-md"><span class="qr-box" id="qr-box"></span></div>
      <p class="mt-sm">Ticket ${ticket}</p>
      <div class="row center mt-md">
        <button class="btn" onclick="closeModal(); navigate('student', 'my')">Go to my events</button>
      </div>
    </div>`);
  drawQr('qr-box', ticket);
}

function showTicket(eventId) {
  const event = findEvent(eventId);
  const registration = registrations.find(
    (r) => r.eventId === eventId && r.email === state.user.email
  );
  openModal(`
    <div class="center">
      <h2>${event.title}</h2>
      <div class="mt-md"><span class="qr-box" id="qr-box"></span></div>
      <p class="mt-sm">Ticket ${registration.ticket}</p>
      <p class="text-small">Show this code on the day of the event.</p>
      <div class="mt-sm"><button class="btn secondary" onclick="closeModal()">Close</button></div>
    </div>`);
  drawQr('qr-box', registration.ticket);
}

async function cancelRegistration(eventId) {
  const index = registrations.findIndex(
    (r) => r.eventId === eventId && r.email === state.user.email
  );
  if (index >= 0 && registrations[index].persistent) {
    try {
      await authRequest('event-registrations', { operation: 'cancel', eventId });
    } catch (error) {
      toast(error.message);
      return;
    }
  }
  if (index >= 0) registrations.splice(index, 1);
  toast('Registration cancelled');
  render();
}

function studentProfile() {
  const user = state.user;
  return profilePage('Student', [
    ['Full name', user.name], ['Student ID', user.studentId],
    ['Course', user.course], ['School email', user.email],
  ]);
}

function studentSettings() {
  return [
    settingsSection('Notifications', 'Choose what we tell you about.', [
      settingRow('registrationConfirmations', 'Registration confirmations', 'A message when your event registration is confirmed.'),
      settingRow('eventReminders', 'Event reminders', 'A reminder the day before an event you registered for.'),
      settingRow('eventChanges', 'Event changes and cancellations', 'Know right away when an organizer cancels an event.'),
      settingRow('orgAnnouncements', 'Organization announcements', 'News from the organizations behind the events.'),
      settingRow('emailNotifications', 'Email notifications', 'Also send these to your school email.'),
    ]),
    settingsSection('Privacy', 'Control who can see you.', [
      settingRow('profileVisible', 'Show my profile to organizers', 'Organizers see your name and course on their attendee list.'),
    ]),
    appearanceSection(), securitySection(), accountSection(),
  ].join('');
}

function orgDashboard() {
  const user = state.user;
  const current = orgEvents().filter((event) => event.status !== 'Archived');
  const totalRegistrations = current.reduce((sum, event) => sum + registrationCount(event.id), 0);
  const rows = current.map((event) => eventRow(event, badge(`${registrationCount(event.id)} registered`))).join('');

  return `
    <h2>Welcome Back, ${user.name}!</h2>
    <p>Org ID ${user.accessKey}</p>
    <div class="grid">
      ${statCard(current.length, 'Total events')}
      ${statCard(totalRegistrations, 'Registrations')}
      ${statCard(user.members, 'Members')}
    </div>
    <h3>Your Events</h3>
    ${rows}`;
}

function orgMyEvents() {
  const rows = orgEvents().map((event) => {
    const lifecycle = lifecycleStatus(event);
    const review = reviewLabel(event);
    const needsRevision = event.status === 'Rejected' || (event.status === 'Pending review' && event.revision);

    const actions = [];
    if (needsRevision) actions.push(`<button class="btn secondary" onclick="reviseEvent(${event.id})">Revise</button>`);
    if (lifecycle === 'Upcoming') actions.push(`<button class="btn danger" onclick="cancelEvent(${event.id})">Cancel</button>`);

    return [
      event.title, event.date, event.venue,
      `${registrationCount(event.id)} / ${event.capacity}`,
      badge(review, statusTone(review)),
      badge(lifecycle, statusTone(lifecycle)),
      `<div class="row nowrap">${actions.join('') || '—'}</div>`,
    ];
  });
  return dataTable(['Event', 'Date', 'Venue', 'Registered', 'Review', 'Status', 'Actions'], rows, orgEvents().map((event) => 'event-' + event.id));
}

function cancelEvent(eventId) {
  const event = findEvent(eventId);
  openModal(`
    <h2>Cancel “${event.title}”?</h2>
    <p>Registered students will be notified. This can’t be undone.</p>
    <div class="row mt-md">
      <button class="btn danger" onclick="confirmCancelEvent(${eventId})">Yes, cancel event</button>
      <button class="btn secondary" onclick="closeModal()">Keep event</button>
    </div>`);
}

async function confirmCancelEvent(eventId) {
  const event = findEvent(eventId);
  if (event.persistent) {
    try {
      await authRequest('event-management', { operation: 'cancel', databaseId: event.databaseId });
    } catch (error) {
      toast(error.message);
      return;
    }
  }
  event.cancelled = true;
  registrations
    .filter((registration) => registration.eventId === eventId)
    .forEach((registration) => {
      notify(registration.email, `“${event.title}” was cancelled by ${escapeHtml(orgOf(event).name)}.`, 'eventChanges', { page: 'my', ref: 'event-' + eventId });
    });
  closeModal();
  toast('Event cancelled');
  render();
}

function reviseEvent(eventId) {
  state.editingEventId = eventId;
  state.page = 'create';
  render();
  scrollTo(0, 0);
}

let eventImageDraft = { owner: -1, data: '' };

function uploadEventImage(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Please choose an image file');
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1000 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      eventImageDraft.data = canvas.toDataURL('image/jpeg', 0.8);
      refreshImagePreview();
    };
    img.onerror = () => toast('Could not read that image');
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  input.value = '';
}

function removeEventImage() {
  eventImageDraft.data = '';
  refreshImagePreview();
}

function refreshImagePreview() {
  const box = $('#image-preview');
  if (box) box.innerHTML = imagePreviewHtml();
}

const imagePreviewHtml = () => eventImageDraft.data
  ? `<img class="event-cover preview" alt="Event cover preview" src="${eventImageDraft.data}">
     <button type="button" class="btn secondary mt-sm" onclick="removeEventImage()">Remove image</button>`
  : '<p class="text-small">No image yet. A cover photo makes your event stand out.</p>';

function orgCreateEvent() {
  const editing = findEvent(state.editingEventId);
  if (eventImageDraft.owner !== state.editingEventId) {
    eventImageDraft = { owner: state.editingEventId, data: editing && editing.image ? editing.image : '' };
  }
  const [venue, ...roomParts] = editing ? editing.venue.split(', ') : [''];
  const selected = (isSelected) => (isSelected ? 'selected' : '');

  const venueOptions = locations.filter((place) => place.bookable !== false).map((place) =>
    `<option ${selected(editing && place.name === venue)}>${place.name}</option>`).join('');
  const categoryOptions = CATEGORIES.map((category) =>
    `<option ${selected(editing && category === editing.category)}>${category}</option>`).join('');

  return `
    <div class="card">
      <h3>${editing ? 'Revise Event' : 'Create Event'}</h3>
      ${editing ? `<p>Update the details the admin asked about, then send it back for review.</p>` : ''}
      <label for="new-title">Event title</label>
      <input id="new-title" value="${editing ? editing.title : ''}">
      <label for="new-date">Date</label>
      <input id="new-date" type="date" value="${editing ? editing.date : ''}">
      <label for="new-time-btn">Time</label>
      <input id="new-time" type="hidden" value="${editing ? to24Hour(editing.time) : '09:00'}">
      <button type="button" id="new-time-btn" class="time-btn" onclick="openClock()">
        <span id="new-time-text">${editing ? editing.time : '9:00 AM'}</span>${CLOCK_ICON}
      </button>
      <label for="new-venue">Venue</label>
      <select id="new-venue">${venueOptions}</select>
      <label for="new-room">Room or area (optional)</label>
      <input id="new-room" placeholder="Room 203" value="${roomParts.join(', ')}">
      <label for="new-category">Category</label>
      <select id="new-category">${categoryOptions}</select>
      <label for="new-description">Description</label>
      <textarea id="new-description" rows="3" placeholder="What is this event about?">${editing ? editing.description : ''}</textarea>
      <label for="new-capacity">Capacity</label>
      <input id="new-capacity" type="number" value="${editing ? editing.capacity : 100}">
      <label for="new-image">Event image (optional)</label>
      <input id="new-image" type="file" accept="image/*" class="file-input" onchange="uploadEventImage(this)">
      <div id="image-preview" class="image-preview">${imagePreviewHtml()}</div>
      <p class="mt-sm">An admin reviews every event before students can see it.</p>
      <div class="mt-sm"><button class="btn" onclick="submitEvent(this)">${editing ? 'Resubmit for Review' : 'Submit for Review'}</button></div>
    </div>`;
}

async function submitEvent(button) {
  const value = (id) => $('#' + id).value.trim();
  if (!value('new-title') || !value('new-date') || !value('new-description')) {
    return toast('Enter an event title, date, and description first');
  }

  const room = value('new-room');
  const details = {
    title: value('new-title'),
    category: $('#new-category').value,
    date: value('new-date'),
    time: to12Hour(value('new-time')),
    venue: $('#new-venue').value + (room ? ', ' + room : ''),
    capacity: Number(value('new-capacity')) || 100,
    description: value('new-description'),
    image: eventImageDraft.data || null,
  };

  const existing = findEvent(state.editingEventId);
  button.disabled = true;
  button.textContent = 'Saving...';
  try {
    let submittedEvent;
    if (!existing || existing.persistent) {
      const result = await authRequest('event-management', {
        operation: 'save',
        databaseId: existing ? existing.databaseId : undefined,
        ...details,
      });
      submittedEvent = normalizeDatabaseEvent(result.event);
      if (existing) Object.assign(existing, submittedEvent);
      else events.push(submittedEvent);
    } else {
      Object.assign(existing, details, { status: 'Pending review', revision: false });
      submittedEvent = existing;
    }

    notify('admin', `${existing ? 'Revised' : 'New'} event sent for review: ${submittedEvent.title} (${state.user.name}).`,
      'newSubmissions', { page: 'events', ref: 'event-' + submittedEvent.id });
    state.editingEventId = 0;
    eventImageDraft = { owner: -1, data: '' };
    toast('Submitted for admin review');
    state.page = 'events';
    render();
  } catch (error) {
    toast(error.message);
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = existing ? 'Resubmit for Review' : 'Submit for Review';
    }
  }
}


function orgAttendees() {
  const archived = isArchiveTab('attendees');
  const tabs = tabButtons('attendees', [['active', 'Active'], ['archive', 'Archive']]);
  const available = orgEvents().filter((event) => (event.status === 'Archived') === archived);
  const selected = available.find((event) => event.id === state.attendeeEventId) || available[0];

  if (!selected) return tabs + '<p>No events here yet.</p>';

  const attendees = registrations
    .map((registration, index) => ({ registration, index }))
    .filter(({ registration }) => registration.eventId === selected.id);
  const attendedCount = attendees.filter(({ registration }) => registration.status === 'Checked in').length;

  const options = available.map((event) =>
    `<option value="${event.id}" ${event.id === selected.id ? 'selected' : ''}>${event.title}</option>`
  ).join('');

  const rows = attendees.map(({ registration, index }) => {
    const checkedIn = registration.status === 'Checked in';
    const label = checkedIn ? 'Checked in' : (archived ? 'Absent' : 'Pending');
    const slider = `
      <label class="switch">
        <input type="checkbox" ${checkedIn ? 'checked' : ''} ${archived ? 'disabled' : ''}
               onchange="toggleCheckIn(${index})">
        <span></span>
      </label>${label}`;
    return [registration.name, registration.email, slider];
  });

  return `
    ${tabs}
    <div class="row">
      <select class="grow" onchange="selectAttendeeEvent(this)">${options}</select>
      ${archived ? '' : '<button class="btn" onclick="openScanner()">Scan QR</button>'}
      <button class="btn secondary" onclick="exportAttendees(${selected.id})">Export CSV</button>
    </div>
    <p class="mt-sm">${attendedCount} of ${attendees.length} attended</p>
    ${dataTable(['Name', 'Email', 'Status'], rows)}`;
}

function selectAttendeeEvent(select) {
  state.attendeeEventId = Number(select.value);
  render();
}

function toggleCheckIn(registrationIndex) {
  const registration = registrations[registrationIndex];
  registration.status = registration.status === 'Pending' ? 'Checked in' : 'Pending';
  render();
}

const setScanMessage = (text) => {
  const element = $('#scan-message');
  if (element) element.textContent = text;
};

let qrScanner = null;
let lastCode = '';
let lastTime = 0;

function openScanner() {
  $('#modal-root').innerHTML = `
    <div class="scan-screen">
      <div class="scan-top">
        <button class="btn" onclick="closeModal()">✕ Close</button>
        <b>Scan QR</b>
      </div>
      <div class="scan-body">
        <div id="my-qr-reader"></div>
        <p id="scan-message" class="scan-hint">Align the QR code inside the frame</p>
      </div>
      <details class="scan-manual">
        <summary>Enter code manually</summary>
        <div class="row nowrap">
          <input id="ticket-code" placeholder="CEC-2611-0001">
          <button class="btn no-wrap-btn" onclick="checkInByTicket($('#ticket-code').value)">Check in</button>
        </div>
      </details>
    </div>`;

  if (typeof Html5Qrcode === 'undefined') {
    return setScanMessage('Scanner did not load. Enter the code manually.');
  }

  qrScanner = new Html5Qrcode('my-qr-reader');
  qrScanner.start(
    { facingMode: 'environment' },
    {
      fps: 10,
      qrbox: (width, height) => {
        const size = Math.floor(Math.min(width, height) * 0.7);
        return { width: size, height: size };
      },
    },
    (text) => {
      const now = Date.now();
      if (text === lastCode && now - lastTime < 2500) return;
      lastCode = text;
      lastTime = now;
      if (navigator.vibrate) navigator.vibrate(80);
      checkInByTicket(text);
    },
    () => {}
  ).catch(() => setScanMessage('Camera blocked. Allow camera access, or enter the code manually.'));
}

function checkInByTicket(code) {
  const registration = registrations.find((r) => r.ticket === (code || '').trim());
  const isMyEvent = registration && orgEvents().some((event) => event.id === registration.eventId);

  if (!isMyEvent) {
    setScanMessage('Ticket not found for your events.');
    return false;
  }
  registration.status = 'Checked in';
  state.attendeeEventId = registration.eventId;
  state.tabs.attendees = 'active';
  closeModal();
  toast(`${registration.name} checked in`);
  render();
  return true;
}

function orgAnalytics() {
  const archived = isArchiveTab('analytics');
  const list = orgEvents().filter((event) => (event.status === 'Archived') === archived);
  const eventIds = list.map((event) => event.id);
  const relevant = registrations.filter((r) => eventIds.includes(r.eventId));
  const checkedIn = relevant.filter((r) => r.status === 'Checked in').length;
  const rate = relevant.length ? Math.round((checkedIn / relevant.length) * 100) : 0;
  const maxCount = Math.max(1, ...list.map((event) => registrationCount(event.id)));
  const bars = list.map((event) => barRow(event.title, registrationCount(event.id), maxCount)).join('');

  return `
    ${tabButtons('analytics', [['active', 'Active'], ['archive', 'Archive']])}
    <div class="grid">
      ${statCard(relevant.length, 'Total registrations')}
      ${statCard(checkedIn, 'Checked in')}
      ${statCard(rate + '%', 'Attendance rate')}
    </div>
    <div class="card"><h3>Registrations Per Event</h3>${bars || '<p>Nothing here yet.</p>'}</div>`;
}

function orgProfile() {
  const user = state.user;
  return profilePage('Organization', [
    ['Organization', user.name], ['Organization ID', user.accessKey],
    ['Course', user.course || 'General (All Courses)'], ['Members', user.members],
    ['Login email', user.email], ['Description', user.description || organizations.find((o) => o.orgId === user.accessKey).description],
  ]);
}

function orgSettings() {
  return [
    settingsSection('Notifications', 'Choose what we tell you about.', [
      settingRow('reviewUpdates', 'Event review updates', 'When the admin approves, rejects or puts your event on hold.'),
      settingRow('newRegistrations', 'New registrations', 'Each time a student registers for one of your events.'),
      settingRow('checkInAlerts', 'Check-in alerts', 'A message each time a student is checked in.'),
      settingRow('emailNotifications', 'Email notifications', 'Also send these to your organization email.'),
    ]),
    settingsSection('Privacy', 'Control what students can see about your organization.', [
      settingRow('publicOrgProfile', 'Public organization page', 'Students can open your organization from its events.'),
      settingRow('showMemberCount', 'Show member count', 'Display how many members you have.'),
    ]),
    appearanceSection(), securitySection(), accountSection(),
  ].join('');
}


function adminDashboard() {
  const firstName = state.user.name.split(' ')[0];
  return `
    <h2>Welcome Back, ${firstName}!</h2>
    <p>Admin dashboard</p>
    <div class="grid">
      ${statCard(userDirectory.length, 'Users')}
      ${statCard(organizations.filter((org) => org.status === 'Pending').length, 'Pending approvals')}
      ${statCard(liveEvents().length, 'Live events')}
      ${statCard(events.filter((event) => event.status === 'Pending review').length, 'Pending review')}
    </div>`;
}

function orgEmail(org) {
  return (org.orgId === 'ORG-ALPHA' ? 'org' : org.name.toLowerCase().replace(/[^a-z0-9]/g, '')) + EMAIL_DOMAIN;
}

function eventStatusLabel(event) {
  if (event.cancelled) return 'Cancelled';
  if (event.status === 'Live' || event.status === 'Archived') return event.status;
  return reviewLabel(event);
}

function adminOrganizations() {
  const ordered = organizations.map((org, index) => ({ org, index })).reverse()
    .sort((a, b) => (b.org.status === 'Pending') - (a.org.status === 'Pending'));
  return ordered.map(({ org, index }) => {
    const isPending = org.status === 'Pending';
    const list = events.filter((event) => event.orgId === org.orgId);
    const listIds = list.map((event) => event.id);
    const liveCount = list.filter((event) => event.status === 'Live' && !event.cancelled).length;
    const pendingCount = list.filter((event) => event.status === 'Pending review').length;
    const registered = registrations.filter((r) => listIds.includes(r.eventId)).length;

    const head = `
      <div class="row spread">
        <h3>${org.name}</h3>
        ${isPending ? '' : badge(org.status, statusTone(org.status))}
      </div>
      <p>${org.description || 'No description.'}</p>
      <p class="mt-sm">${badge('Course: ' + org.course, 'info')} Org ID ${org.orgId} · ${org.members} members</p>
      ${isPending ? `
        <div class="row mt-sm">
          <button class="btn success" onclick="event.stopPropagation(); setOrganizationStatus(${index}, 'Approved')">Approve</button>
          <button class="btn danger" onclick="event.stopPropagation(); setOrganizationStatus(${index}, 'Rejected')">Reject</button>
        </div>` : ''}`;

    const details = [
      ['Organization', org.name], ['Organization ID', org.orgId], ['Course', org.course],
      ['Members', org.members], ['Status', org.status], ['Login email', orgEmail(org)],
      ['Events', `${list.length} total · ${liveCount} live · ${pendingCount} pending`],
      ['Registrations', registered],
    ].map(([label, value]) => `<div class="detail"><p class="text-small">${label}</p><b>${value}</b></div>`).join('');

    const eventRows = list.length
      ? list.map((event) => `
          <div class="org-event">
            <div><b>${event.title}</b><p class="text-small">${event.date} · ${event.time} · ${event.venue}</p></div>
            ${badge(eventStatusLabel(event), statusTone(eventStatusLabel(event)))}
          </div>`).join('')
      : '<p>No events yet.</p>';

    const body = `
      <h3>About</h3>
      <p class="org-about">${org.description || 'No description.'}</p>
      <div class="grid details-grid">${details}</div>
      <h3>Events</h3>
      <div class="org-events">${eventRows}</div>`;

    return collapsible('org-' + org.orgId, head, body, 'card mt-sm org-card');
  }).join('');
}

async function setOrganizationStatus(index, status) {
  const org = organizations[index];
  if (org.registered) {
    try {
      await authRequest('organization-status', {
        orgId: org.orgId,
        status: status.toLowerCase(),
      });
    } catch (error) {
      toast(error.message);
      return;
    }
  }
  org.status = status;
  const directoryEntry = userDirectory.find((item) => item.role === 'Organization' && item.name === org.name);
  if (directoryEntry) directoryEntry.status = status === 'Approved' ? 'Active' : 'Offline';
  toast(`${org.name} ${status.toLowerCase()}`);
  render();
}

function reviewActions(event) {
  if (event.status === 'Live') return '<p class="decision ok">✓ Approved. This event is live for students.</p>';
  if (event.status === 'Rejected') return '<p class="decision bad">✕ Rejected. The organization was notified.</p>';
  if (event.status === 'Pending review' && event.revision) {
    return '<p class="decision warn">On hold. Waiting for the organization to revise and resubmit.</p>';
  }
  if (event.status !== 'Pending review') return '';
  return `<div class="row">
        <button class="btn success" onclick="setEventStatus(${event.id}, 'Live')">Approve</button>
        <button class="btn secondary" onclick="setEventStatus(${event.id}, 'Pending review')">Hold</button>
        <button class="btn danger" onclick="setEventStatus(${event.id}, 'Rejected')">Reject</button>
      </div>`;
}

function eventDetailCard(event) {
  const org = orgOf(event);
  const [venue, ...roomParts] = event.venue.split(', ');
  const details = [
    ['Organization', escapeHtml(org.name)], ['Course', escapeHtml(org.course)], ['Category', event.category],
    ['Date', event.date], ['Time', event.time], ['Venue', venue],
    ['Room', roomParts.join(', ') || 'None'], ['Capacity', event.capacity],
  ].map(([label, value]) => `<div><p class="text-small">${label}</p><b>${value}</b></div>`).join('');

  const review = reviewLabel(event);
  return `
    <div class="card mt-sm" data-ref="event-${event.id}">
      ${event.image ? `<img class="event-cover" alt="" src="${event.image}">` : ''}
      <div class="row spread">
        <h3>${event.title}</h3>
        <div class="row">
          ${badge(review, statusTone(review))}${event.cancelled ? badge('Cancelled', 'bad') : ''}
        </div>
      </div>
      <p>${event.description || 'No description.'}</p>
      <div class="grid details-grid">${details}</div>
      ${reviewActions(event)}
    </div>`;
}

function adminEventApprovals() {
  const rank = (event) => (event.status === 'Pending review' ? (event.revision ? 1 : 0) : 2);
  const reviewable = events
    .filter((event) => event.status !== 'Archived')
    .reverse()
    .sort((a, b) => rank(a) - rank(b));
  const waiting = reviewable.filter((event) => event.status === 'Pending review' && !event.revision).length;

  return `<p>${waiting} event${waiting === 1 ? '' : 's'} waiting for your review.</p>
    ${reviewable.map(eventDetailCard).join('')}`;
}

async function setEventStatus(eventId, status) {
  const event = findEvent(eventId);
  if (event.persistent) {
    try {
      const result = await authRequest('event-management', {
        operation: 'review',
        databaseId: event.databaseId,
        status,
      });
      Object.assign(event, normalizeDatabaseEvent(result.event));
    } catch (error) {
      toast(error.message);
      return;
    }
  }
  event.status = status;
  event.revision = status === 'Pending review';

  const messages = {
    'Live': `Good news! “${event.title}” was approved and is now live.`,
    'Pending review': `“${event.title}” is on hold. Please revise it and submit it again.`,
    'Rejected': `“${event.title}” was rejected by the admin.`,
  };
  notify(event.orgId, messages[status], 'reviewUpdates', { page: 'events', ref: 'event-' + event.id });
  toast(`Event ${status === 'Live' ? 'approved' : status === 'Rejected' ? 'rejected' : 'put on hold'}`);
  render();
}

function adminUsers() {
  const tableFor = (role) => dataTable(
    ['Name', 'Email', 'Status'],
    userDirectory
      .filter((user) => user.role === role)
      .map((user) => [user.name, user.email, badge(user.status, user.status === 'Active' ? 'ok' : '')])
  );
  return `
    <h3>Student Accounts</h3>${tableFor('Student')}
    <h3 class="mt-lg">Organization Accounts</h3>${tableFor('Organization')}`;
}

function adminReports() {
  const archived = isArchiveTab('reports');
  const list = events.filter((event) => (event.status === 'Archived') === archived);
  const eventIds = list.map((event) => event.id);
  const relevant = registrations.filter((r) => eventIds.includes(r.eventId));
  const checkedIn = relevant.filter((r) => r.status === 'Checked in').length;
  const maxCount = Math.max(1, ...list.map((event) => registrationCount(event.id)));
  const bars = list.map((event) => barRow(event.title, registrationCount(event.id), maxCount)).join('');

  return `
    ${tabButtons('reports', [['active', 'Active'], ['archive', 'Archive']])}
    <div class="grid">
      ${statCard(relevant.length, 'Total registrations')}
      ${statCard(checkedIn, 'Checked in')}
      ${statCard(list.length, 'Events')}
    </div>
    <div class="card"><h3>Registrations Per Event</h3>${bars || '<p>Nothing here yet.</p>'}</div>
    <div class="mt-md">
      <button class="btn" onclick="exportReportPdf(${archived})">Download Report (PDF)</button>
    </div>`;
}

function adminProfile() {
  const user = state.user;
  return profilePage('Super admin', [['Name', user.name], ['Role', 'Super admin'], ['Email', user.email]]);
}

function adminSettings() {
  return [
    settingsSection('Notifications', 'Choose what we tell you about.', [
      settingRow('newSubmissions', 'New event approvals', 'When an organization submits or resubmits an event.'),
      settingRow('newOrgSignups', 'New organization sign-ups', 'When an organization asks to join.'),
      settingRow('dailySummary', 'Daily summary email', 'One email each morning with everything waiting for review.'),
      settingRow('emailNotifications', 'Email notifications', 'Also send these to your admin email.'),
    ]),
    appearanceSection(), securitySection(), accountSection(),
  ].join('');
}


function profilePage(roleLabel, details) {
  const user = state.user;
  const rows = details.map(([label, value]) =>
    `<div class="detail"><p class="text-small">${label}</p><b>${value}</b></div>`
  ).join('');

  return `
    <div class="card event-row">
      ${avatar(user, 72)}
      <div><h2>${user.name}</h2><p>${roleLabel}</p><p>${user.email}</p></div>
    </div>

    <div class="card mt-sm">
      <h3>Profile Picture</h3>
      <label for="photo-input">Choose an image</label>
      <input id="photo-input" type="file" accept="image/*" onchange="uploadPhoto(this)">
      ${user.photo ? '<div class="mt-sm"><button class="btn secondary" onclick="removePhoto()">Remove photo</button></div>' : ''}
    </div>

    <div class="card mt-sm">
      <h3>Account Details</h3>
      <div class="grid details-grid">${rows}</div>
    </div>`;
}

function removePhoto() {
  delete state.user.photo;
  toast('Profile picture removed');
  render();
}


function settingRow(key, label, hint) {
  return `
    <div class="setting-row">
      <div><b>${label}</b><p>${hint}</p></div>
      <label class="switch">
        <input type="checkbox" ${state.settings[key] ? 'checked' : ''} onchange="toggleSetting('${key}')">
        <span></span>
      </label>
    </div>`;
}

function settingsSection(title, hint, rows) {
  return `
    <section class="card settings-card">
      <h3>${title}</h3>
      <p>${hint}</p>
      <div class="setting-list">${rows.join('')}</div>
    </section>`;
}

function appearanceSection() {
  const buttons = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([value, label]) =>
    `<button type="button" class="${state.theme === value ? 'on' : ''}" onclick="setTheme('${value}')">${label}</button>`
  ).join('');
  return settingsSection('Appearance', 'Pick how the app looks on this device.', [`<div class="tabs narrow">${buttons}</div>`]);
}

function securitySection() {
  const dots = '•'.repeat(Math.min(Math.max(state.user.password.length, 8), 16));
  const head = '<h3>Security</h3><p>Your password and sign-in protection.</p>';

  const passwordRow = `
    <div class="setting-row">
      <div><b>Password</b><p class="password-dots">${dots}</p></div>
      <button type="button" class="btn secondary" onclick="toggleOpen('change-password')">Change password</button>
    </div>`;

  const form = `
    <div class="collapsible ${openClass('change-password')}" data-open-key="change-password">
      <div class="collapsible-body"><div class="collapsible-inner"><div class="collapsible-content">
        <label for="password-old">Current password</label>
        <input id="password-old" type="password" autocomplete="current-password">
        <label for="password-new">New password</label>
        <input id="password-new" type="password" autocomplete="new-password">
        <label for="password-confirm">Confirm new password</label>
        <input id="password-confirm" type="password" autocomplete="new-password">
        <p class="mt-sm">Use at least 8 characters, and don’t reuse a password from another site.</p>
        <div class="row mt-sm">
          <button type="button" class="btn" onclick="changePassword()">Update Password</button>
          <button type="button" class="btn secondary" onclick="toggleOpen('change-password')">Cancel</button>
        </div>
      </div></div></div>
    </div>`;

  return collapsible('security', head, passwordRow + form, 'card settings-card');
}

function accountSection() {
  const row = `
    <div class="setting-row">
      <div><b>Signed in as</b><p>${state.user.email}</p></div>
    </div>`;
  return settingsSection('Account', 'Manage this session.', [row]);
}

function setTheme(theme) {
  state.theme = theme;
  if (theme === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = theme;
  render();
}

function toggleSetting(key) {
  state.settings[key] = !state.settings[key];
  toast(state.settings[key] ? 'Turned on' : 'Turned off');
}

function uploadPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Choose an image file');

  const reader = new FileReader();
  reader.onload = () => {
    const image = new Image();
    image.onload = () => {
      const size = 240;
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d').drawImage(
        image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size
      );
      state.user.photo = canvas.toDataURL('image/jpeg', 0.85);
      toast('Profile picture updated');
      render();
    };
    image.onerror = () => toast('Could not read that image');
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function changePassword() {
  const oldPassword = $('#password-old').value;
  const newPassword = $('#password-new').value;
  const confirmation = $('#password-confirm').value;

  if (oldPassword !== state.user.password) return toast('Current password is wrong');
  if (newPassword.length < 8) return toast('Use at least 8 characters for the new password');
  if (newPassword !== confirmation) return toast('New passwords don’t match');

  state.user.password = newPassword;
  state.open['change-password'] = false;
  toast('Password changed');
  render();
}

let comboIndex = -1;

function comboInput() {
  return $('#signup-2');
}

function comboMatches(showAll) {
  const query = comboInput().value.trim().toLowerCase();
  return showAll || !query ? STUDENT_COURSES : STUDENT_COURSES.filter((course) => course.toLowerCase().includes(query));
}

function comboOpen(showAll) {
  const list = $('#course-list');
  if (!list) return;
  const matches = comboMatches(showAll);
  comboIndex = -1;
  list.innerHTML = matches.length
    ? matches.map((course) =>
        `<li role="option" data-course="${course}" onmousedown="comboPick(event)">${course}</li>`).join('')
    : '<li class="combo-empty">No match. What you type will be used as your course.</li>';
  list.classList.add('open');
}

function comboClose() {
  const list = $('#course-list');
  if (list) list.classList.remove('open');
  comboIndex = -1;
}

function comboToggle() {
  const list = $('#course-list');
  if (list && list.classList.contains('open')) return comboClose();
  comboInput().focus();
  comboOpen(true);
}

function comboPick(event) {
  event.preventDefault();
  comboInput().value = event.currentTarget.dataset.course;
  comboClose();
}

function comboKey(event) {
  const list = $('#course-list');
  const items = list ? [...list.querySelectorAll('li[data-course]')] : [];
  if (event.key === 'Escape') return comboClose();
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!list.classList.contains('open')) return comboOpen(true);
    if (!items.length) return;
    comboIndex = (comboIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((item, index) => item.classList.toggle('active', index === comboIndex));
    items[comboIndex].scrollIntoView({ block: 'nearest' });
  } else if (event.key === 'Enter' && comboIndex >= 0 && items[comboIndex]) {
    event.preventDefault();
    comboInput().value = items[comboIndex].dataset.course;
    comboClose();
  }
}

let clock = { hour: 9, minute: 0, period: 'AM', mode: 'hour' };
let clockDragging = false;

function openClock() {
  const [hours24, minutes] = ($('#new-time').value || '09:00').split(':').map(Number);
  clock = { hour: hours24 % 12 || 12, minute: minutes, period: hours24 >= 12 ? 'PM' : 'AM', mode: 'hour' };

  openModal(`
    <h3>Select time</h3>
    <div class="clock-head">
      <button type="button" id="clock-hour" class="clock-part" onclick="setClockMode('hour')"></button>
      <span class="clock-colon">:</span>
      <button type="button" id="clock-minute" class="clock-part" onclick="setClockMode('minute')"></button>
      <div class="clock-period">
        <button type="button" id="clock-am" onclick="setClockPeriod('AM')">AM</button>
        <button type="button" id="clock-pm" onclick="setClockPeriod('PM')">PM</button>
      </div>
    </div>
    <div id="clock-wrap" class="clock-wrap"></div>
    <p class="center mt-sm text-small" id="clock-hint"></p>
    <div class="row mt-md" style="justify-content:flex-end">
      <button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn" onclick="confirmClock()">OK</button>
    </div>`);

  const overlay = $('#modal-root .overlay');
  if (overlay) overlay.removeAttribute('onclick');

  const wrap = $('#clock-wrap');
  wrap.addEventListener('pointerdown', clockDown);
  wrap.addEventListener('pointermove', clockMove);
  wrap.addEventListener('pointerup', clockUp);
  wrap.addEventListener('pointercancel', clockUp);
  drawClock();
}

function setClockMode(mode) {
  clock.mode = mode;
  drawClock();
}

function setClockPeriod(period) {
  clock.period = period;
  drawClock();
}

function drawClock() {
  const isHour = clock.mode === 'hour';
  const angle = isHour ? (clock.hour % 12) * 30 : clock.minute * 6;
  const radians = (angle * Math.PI) / 180;
  const handX = 120 + 86 * Math.sin(radians);
  const handY = 120 - 86 * Math.cos(radians);

  const labels = Array.from({ length: 12 }, (_, slot) => {
    const value = isHour ? (slot === 0 ? 12 : slot) : slot * 5;
    if (value === (isHour ? clock.hour : clock.minute)) return '';
    const slotRadians = (slot * 30 * Math.PI) / 180;
    const x = 120 + 86 * Math.sin(slotRadians);
    const y = 120 - 86 * Math.cos(slotRadians);
    return `<text class="clock-label" x="${x}" y="${y}">${isHour ? value : String(value).padStart(2, '0')}</text>`;
  }).join('');

  const shown = isHour ? clock.hour : String(clock.minute).padStart(2, '0');
  $('#clock-wrap').innerHTML = `
    <svg class="clock-svg" viewBox="0 0 240 240">
      <circle class="clock-face" cx="120" cy="120" r="116"/>
      <line class="clock-hand" x1="120" y1="120" x2="${handX}" y2="${handY}"/>
      <circle class="clock-center" cx="120" cy="120" r="4"/>
      <circle class="clock-knob" cx="${handX}" cy="${handY}" r="19"/>
      ${labels}
      <text class="clock-label on" x="${handX}" y="${handY}">${shown}</text>
    </svg>`;

  $('#clock-hour').textContent = String(clock.hour).padStart(2, '0');
  $('#clock-minute').textContent = String(clock.minute).padStart(2, '0');
  $('#clock-hour').classList.toggle('on', isHour);
  $('#clock-minute').classList.toggle('on', !isHour);
  $('#clock-am').classList.toggle('on', clock.period === 'AM');
  $('#clock-pm').classList.toggle('on', clock.period === 'PM');
  $('#clock-hint').textContent = isHour ? 'Tap or drag on the clock to set the hour.' : 'Now set the minutes.';
}

function clockPick(event) {
  const rect = $('#clock-wrap').getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  const angle = (((Math.atan2(dx, -dy) * 180) / Math.PI) + 360) % 360;
  if (clock.mode === 'hour') clock.hour = Math.round(angle / 30) % 12 || 12;
  else clock.minute = Math.round(angle / 6) % 60;
  drawClock();
}

function clockDown(event) {
  clockDragging = true;
  event.currentTarget.setPointerCapture(event.pointerId);
  clockPick(event);
}

function clockMove(event) {
  if (clockDragging) clockPick(event);
}

function clockUp() {
  if (!clockDragging) return;
  clockDragging = false;
  if (clock.mode === 'hour') setClockMode('minute');
}

function confirmClock() {
  const hours = (clock.hour % 12) + (clock.period === 'PM' ? 12 : 0);
  const value = `${String(hours).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')}`;
  $('#new-time').value = value;
  $('#new-time-text').textContent = to12Hour(value);
  closeModal();
}

let campusMap = null;

function renderMapPage() {
  return `
    <h2>Campus Map</h2>
    <p>Pick a location to zoom in and drop a pin on it. For rooms inside a building, the floor lights up. Drag to rotate, pinch or scroll to zoom.</p>

    <div class="card mt-sm">
      <div id="campus-map" class="map-canvas"></div>
      <div class="row mt-sm">
        <button class="btn secondary" onclick="pickLocation('')">Overview</button>
        <button class="btn secondary" onclick="campusMap && campusMap.topDown()">Top-down</button>
        <button class="btn secondary" id="rotate-btn" onclick="campusMap && campusMap.toggleRotate()">Auto-rotate</button>
      </div>
    </div>

    <section class="card mt-sm">
      <h3>Locations</h3>
      <div id="map-locations" class="location-grid">${renderLocationCards()}</div>
    </section>

    <section class="card mt-sm" id="map-events">${renderMapEvents()}</section>`;
}

function renderLocationCards() {
  return locations.map((place) => `
    <div class="card location-card ${place.name === state.selectedLocation ? 'active' : ''}" onclick="pickLocation('${place.name}')">
      <b>${place.name}</b><p>${place.building}</p>
    </div>`).join('');
}

function renderMapEvents() {
  const selected = locations.find((place) => place.name === state.selectedLocation);
  const shown = selected ? liveEvents().filter((event) => findLocation(event) === selected) : liveEvents();

  const tiles = shown.map((event) => `
    <div class="map-event">
      <b>${event.title}</b>
      <p>${event.date} · ${event.time}</p>
      <p>${event.venue}</p>
      ${selected ? '' : `<a class="link" onclick="pickLocation('${(findLocation(event) || {}).name || ''}')">Show on map</a>`}
    </div>`).join('');

  return `
    <div class="row spread">
      <h3>${selected ? 'Events at ' + selected.name : 'All Events'}</h3>
      ${selected ? '<button class="btn secondary" onclick="pickLocation(\'\')">Show all</button>' : ''}
    </div>
    <div class="event-grid">${tiles || '<p>No events here yet.</p>'}</div>`;
}

function pickLocation(name) {
  state.selectedLocation = name;
  const locationGrid = $('#map-locations');
  const eventsBox = $('#map-events');
  if (locationGrid) locationGrid.innerHTML = renderLocationCards();
  if (eventsBox) eventsBox.innerHTML = renderMapEvents();
  if (campusMap) campusMap.focus(name);

  const mapBox = $('#campus-map');
  if (name && mapBox) mapBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showEventOnMap(eventId) {
  const place = findLocation(findEvent(eventId));
  state.selectedLocation = place ? place.name : '';
  navigate(state.user.role, 'map');
}

function initCampusMap() {
  const container = $('#campus-map');
  if (!container) return;
  if (typeof THREE === 'undefined') {
    container.innerHTML = '<p class="mt-md">The 3D map could not load. Check your internet connection and refresh.</p>';
    return;
  }

  const width = container.clientWidth;
  const height = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 300);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  canvas.style.touchAction = 'none';
  container.appendChild(canvas);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa88a, 0.8));
  const sun = new THREE.DirectionalLight(0xffffff, 0.7);
  sun.position.set(10, 20, 8);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24 });
  scene.add(sun);

  const pickables = [];
  const bodies = {};
  const tops = {};

  function part(placeId, geometry, color, x, y, z, options = {}) {
    const material = new THREE.MeshLambertMaterial({ color });
    if (options.opacity) {
      material.transparent = true;
      material.opacity = options.opacity;
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = !options.flat;
    mesh.receiveShadow = true;
    mesh.userData.place = placeId;
    mesh.userData.baseColor = color;
    scene.add(mesh);
    if (placeId) pickables.push(mesh);
    if (options.body) (bodies[placeId] = bodies[placeId] || []).push(mesh);
    return mesh;
  }
  const box = (id, w, h, d, color, x, y, z, options) =>
    part(id, new THREE.BoxGeometry(w, h, d), color, x, y, z, options);
  const post = (id, x, z, postHeight, color = 0xeeeeee) =>
    part(id, new THREE.CylinderGeometry(0.08, 0.08, postHeight, 8), color, x, postHeight / 2, z);
  const flatPlane = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);

  function label(text, x, y, z) {
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 256;
    labelCanvas.height = 48;
    const context = labelCanvas.getContext('2d');
    context.fillStyle = 'rgba(27,35,51,.9)';
    context.fillRect(0, 0, 256, 48);
    context.fillStyle = '#fff';
    context.font = 'bold 26px sans-serif';
    context.textAlign = 'center';
    context.fillText(text, 128, 33);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(labelCanvas), depthTest: false,
    }));
    sprite.scale.set(1.8, 0.34, 1);
    sprite.position.set(x, y, z);
    scene.add(sprite);
  }

  function path(x1, z1, x2, z2, pathWidth = 0.9) {
    const mesh = part(null, flatPlane(Math.hypot(x2 - x1, z2 - z1), pathWidth), 0xdddad2,
      (x1 + x2) / 2, 0.02, (z1 + z2) / 2, { flat: true });
    mesh.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  }

  function addRoof(id, roof) {
    const [x, z, w, d] = roof.box;
    box(id, w, 0.1, d, 0x7fa6cc, x, roof.height, z, { opacity: 0.8 });
    roof.posts.forEach(([postX, postZ]) => post(id, postX, postZ, roof.height));
  }

  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  part(null, flatPlane(44, 44), 0xfffbd0, 0, 0, 0, { flat: true });
  [[-7.5, -8.5, 6, 6], [8.6, 8.6, 4, 3.4], [-7.3, 9.3, 5.4, 4.6]].forEach(([x, z, w, d]) => {
    part(null, flatPlane(w, d), 0xa7d46a, x, 0.01, z, { flat: true });
  });
  [
    [-0.8, 11.2, -0.8, 6.0],
    [-0.8, 10.6, -8.4, 10.6], [-8.4, 10.6, -8.4, 5.5],
    [-3.4, 6.1, -3.4, 2.4],
    [3.6, 6.1, 3.6, 5.5], [3.6, 5.5, 6.4, 5.5],
    [-2.2, -0.4, -2.2, -3.1],
    [0.8, -4.0, 4.7, -6.4], [4.7, -6.4, 9.0, -6.5],
  ].forEach(([x1, z1, x2, z2]) => path(x1, z1, x2, z2));

  const builders = {
    parking(id, place) {
      const [x, z, w, d] = place.box;
      const northSouth = d > w;
      const count = Math.floor((northSouth ? d : w) / 2.2) - 1;
      const carColors = [0xd64545, 0x3b82c4, 0xf2f2f2, 0x2f2f2f, 0xe2a93b];
      box(id, w, 0.06, d, 0x9aa0a6, x, 0.03, z, { flat: true, body: true });

      for (let i = -count; i <= count; i++) {
        const offset = i * 1.1;
        const color = carColors[Math.floor(random() * carColors.length)];
        const side = random() < 0.5 ? -1 : 1;
        if (northSouth) {
          box(id, w * 0.9, 0.02, 0.05, 0xffffff, x, 0.07, z + offset, { flat: true });
          box(id, 0.8, 0.3, 0.5, color, x + side * 0.6, 0.2, z + offset + 0.55);
        } else {
          box(id, 0.05, 0.02, d * 0.8, 0xffffff, x + offset, 0.07, z, { flat: true });
          box(id, 0.5, 0.3, 0.8, color, x + offset + 0.55, 0.2, z + side * 0.8);
        }
      }
      tops[id] = 0.4;
    },

    pe(id, place) {
      const [x, z, w, d] = place.box;
      box(id, w, 0.06, d, 0xe9cfa6, x, 0.03, z, { flat: true, body: true });
      box(id, w * 0.8, 0.02, 0.05, 0xffffff, x, 0.07, z, { flat: true });
      box(id, 0.05, 0.02, d * 0.8, 0xffffff, x, 0.07, z, { flat: true });
      if (place.roof) addRoof(id, place.roof);
      tops[id] = place.roof ? place.roof.height + 0.1 : 0.1;
    },

    gym(id, place) {
      const [x, z, w, d] = place.box;
      const wallHeight = 2;
      const domeTop = wallHeight + 0.35 + 1.3;
      box(id, w, wallHeight, d, 0x04699a, x, wallHeight / 2, z, { body: true });
      box(id, w + 0.04, 0.4, d + 0.04, 0xe3eef8, x, 0.9, z, { flat: true });
      box(id, 1.8, 1.5, 0.5, 0x0a85b8, x, 0.75, z + d / 2 + 0.2, { body: true });
      part(id, new THREE.CylinderGeometry(1.3, 1.3, 0.35, 24), 0x04699a, x, wallHeight + 0.17, z, { body: true });
      part(id, new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        0x0a78b4, x, wallHeight + 0.35, z, { body: true });
      part(id, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), 0xdddddd, x, domeTop + 0.45, z);
      box(id, 0.4, 0.22, 0.03, 0xd64545, x + 0.22, domeTop + 0.75, z, { flat: true });
      tops[id] = domeTop + 0.9;
    },

    tower(id, place) {
      const [x, z, w, d] = place.box;
      const wallFloors = place.rooftop ? place.floors - 1 : place.floors;
      const wallHeight = wallFloors * FLOOR_HEIGHT;
      box(id, w, wallHeight, d, 0x2a6aa0, x, wallHeight / 2, z, { body: true });
      for (let floor = 0; floor < wallFloors; floor++) {
        box(id, w + 0.04, 0.38, d + 0.04, 0xe3eef8, x, floor * FLOOR_HEIGHT + 0.5, z, { flat: true });
      }
      tops[id] = wallHeight;

      if (place.rooftop) {
        const roofY = wallHeight + FLOOR_HEIGHT;
        box(id, w + 0.1, 0.08, d + 0.1, 0x1f4f7a, x, wallHeight + 0.04, z, { flat: true, body: true });
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) =>
          post(id, x + sx * (w / 2 - 0.15), z + sz * (d / 2 - 0.15), roofY));
        box(id, w + 0.5, 0.1, d + 0.5, 0x9fb8d0, x, roofY + 0.05, z, { opacity: 0.9 });
        tops[id] = roofY + 0.1;
      }
    },

    gazebo(id, place) {
      const [x, z, w, d] = place.box;
      box(id, w, 0.1, d, 0xc9a66b, x, 0.05, z, { flat: true, body: true });
      for (let i = 0; i < 4; i++) {
        const postZ = z - d / 2 + 0.15 + (i * (d - 0.3)) / 3;
        post(id, x - w / 2 + 0.15, postZ, 1.5, 0xf4efe6);
        post(id, x + w / 2 - 0.15, postZ, 1.5, 0xf4efe6);
      }
      box(id, w + 0.3, 0.12, d + 0.3, 0x9b3d2e, x, 1.56, z, { body: true });
      tops[id] = 1.62;
    },

    court(id, place) {
      const [x, z, w, d] = place.box;
      const line = (lineW, lineD, lineX, lineZ) => box(id, lineW, 0.02, lineD, 0xffffff, lineX, 0.09, lineZ, { flat: true });
      box(id, w, 0.08, d, 0x6f86e8, x, 0.04, z, { flat: true, body: true });
      line(w - 0.2, 0.05, x, z - d / 2 + 0.1);
      line(w - 0.2, 0.05, x, z + d / 2 - 0.1);
      line(0.05, d - 0.2, x - w / 2 + 0.1, z);
      line(0.05, d - 0.2, x + w / 2 - 0.1, z);
      line(w - 0.2, 0.05, x, z);
      [-1, 1].forEach((side) => {
        const hoopZ = z + side * (d / 2 - 0.35);
        post(id, x, hoopZ, 1.2, 0x555555);
        box(id, 0.8, 0.5, 0.04, 0xffffff, x, 1.2, hoopZ - side * 0.05);
        part(id, new THREE.TorusGeometry(0.15, 0.02, 8, 16).rotateX(Math.PI / 2), 0xff7043, x, 1.0, hoopZ - side * 0.25);
      });
      tops[id] = 1.4;
    },

    chess(id, place) {
      const [x, z, w, d] = place.box;
      box(id, w, 0.06, d, 0xcfd6dd, x, 0.03, z, { flat: true, body: true });
      [-1, 0, 1].forEach((column) => [-1, 1].forEach((row) => {
        const tableX = x + column * 1.05;
        const tableZ = z + row * 0.8;
        box(id, 0.55, 0.3, 0.55, 0xf0e6d0, tableX, 0.21, tableZ);
        box(id, 0.25, 0.2, 0.25, 0x5b4636, tableX - 0.5, 0.16, tableZ);
        box(id, 0.25, 0.2, 0.25, 0x5b4636, tableX + 0.5, 0.16, tableZ);
      }));
      addRoof(id, place.roof);
      tops[id] = place.roof.height + 0.1;
    },

    admission(id, place) {
      const buildingHeight = 3 * FLOOR_HEIGHT;
      place.buildings.forEach(([x, z, w, d]) => {
        box(id, w, buildingHeight, d, 0x2a6aa0, x, buildingHeight / 2, z, { body: true });
        for (let floor = 0; floor < 3; floor++) {
          box(id, w + 0.04, 0.38, d + 0.04, 0xe3eef8, x, floor * FLOOR_HEIGHT + 0.5, z, { flat: true });
        }
        label('Admission', x, buildingHeight + 0.5, z);
      });
      tops[id] = buildingHeight;
    },

    plaza(id, place) {
      const [x, z, w, d] = place.box;
      const roofHeight = 3.3;
      box(id, w, 0.05, d, 0xdcd6c8, x, 0.025, z, { flat: true, body: true });
      box(id, w + 0.5, 0.12, d + 0.5, 0xbcd3ea, x, roofHeight, z, { opacity: 0.55 });
      [-4.1, -0.4, 2.4, 6.1].forEach((columnX) => {
        post(id, columnX, z - d / 2 + 0.1, roofHeight);
        post(id, columnX, z + d / 2 - 0.1, roofHeight);
      });
      tops[id] = roofHeight + 0.1;
    },

    backgate(id, place) {
      const [x, z, , d] = place.box;
      box(id, 0.9, 1.1, 0.9, 0xf0f0f0, x + 0.3, 0.55, z - d / 2 - 0.6, { body: true });
      box(id, 1.1, 0.1, 1.1, 0x2a6aa0, x + 0.3, 1.15, z - d / 2 - 0.6, { body: true });
      post(id, x - 0.6, z - d / 2 + 0.1, 1.6);
      post(id, x - 0.6, z + d / 2 - 0.1, 1.6);
      box(id, 0.15, 0.15, d, 0x2a6aa0, x - 0.6, 1.6, z, { body: true });
      tops[id] = 1.8;
    },

    entrance(id, place) {
      const [x, z, w] = place.box;
      post(id, x - w / 2, z, 1.7);
      post(id, x + w / 2, z, 1.7);
      box(id, w + 0.4, 0.2, 0.3, 0x2a6aa0, x, 1.7, z, { body: true });
      box(id, 3.2, 0.8, 1, 0xf0ece4, -3.35, 0.4, z);
      box(id, 6.7, 0.8, 1, 0xf0ece4, 3.42, 0.4, z);
      tops[id] = 1.9;
    },
  };

  Object.entries(campusPlaces).forEach(([id, place]) => {
    builders[place.kind](id, place);
    if (place.kind !== 'admission') label(place.label, place.box[0], tops[id] + 0.45, place.box[1]);
  });

  const footprints = Object.values(campusPlaces).map((place) => place.box);
  for (let i = 0; i < 70; i++) {
    const x = random() * 24 - 12;
    const z = random() * 25 - 12;
    const blocked = footprints.some(([bx, bz, w, d]) => Math.abs(bx - x) < w / 2 + 0.8 && Math.abs(bz - z) < d / 2 + 0.8);
    if (blocked) continue;
    part(null, new THREE.CylinderGeometry(0.08, 0.1, 0.5), 0x6b4a2b, x, 0.25, z);
    part(null, new THREE.SphereGeometry(0.5, 12, 10), 0x2e7d32, x, 0.85, z);
  }

  const floorMarker = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshLambertMaterial({ color: 0xffb020, transparent: true, opacity: 0.85 })
  );
  floorMarker.visible = false;
  scene.add(floorMarker);

  const red = new THREE.MeshLambertMaterial({ color: 0xe53935 });
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), red);
  pinHead.position.y = 0.5;
  const pin = new THREE.Group();
  pin.add(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 16).rotateX(Math.PI), red), pinHead);
  pin.visible = false;
  scene.add(pin);

  const view = { theta: 0.8, phi: 1.2, radius: 44, tx: 0, tz: 0 };
  const goal = { theta: 0.8, phi: 1, radius: 34, tx: 0, tz: 0 };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let autoRotate = false;

  const pointers = new Map();
  let dragDistance = 0;
  let lastPinchGap = 0;

  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    dragDistance = 0;
    lastPinchGap = 0;
  };

  canvas.onpointermove = (e) => {
    const previous = pointers.get(e.pointerId);
    if (!previous) return;
    const current = [e.clientX, e.clientY];

    if (pointers.size === 1) {
      goal.theta -= (current[0] - previous[0]) * 0.008;
      goal.phi = clamp(goal.phi - (current[1] - previous[1]) * 0.008, 0.05, 1.45);
      dragDistance += Math.abs(current[0] - previous[0]) + Math.abs(current[1] - previous[1]);
    }
    pointers.set(e.pointerId, current);

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (lastPinchGap) goal.radius = clamp(goal.radius * lastPinchGap / gap, 7, 48);
      lastPinchGap = gap;
      dragDistance = 99;
    }
  };

  canvas.onpointerup = canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    lastPinchGap = 0;
    const wasTap = e.type === 'pointerup' && dragDistance < 6;
    if (!wasTap) return;

    const bounds = canvas.getBoundingClientRect();
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(
      ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((e.clientY - bounds.top) / bounds.height) * 2 + 1
    ), camera);
    const hit = raycaster.intersectObjects(pickables)[0];
    if (!hit) return;
    const entry = locations.find((item) => item.place === hit.object.userData.place);
    if (entry) pickLocation(entry.name);
  };

  canvas.onwheel = (e) => {
    e.preventDefault();
    goal.radius = clamp(goal.radius * (1 + e.deltaY * 0.001), 7, 48);
  };

  window.onresize = () => {
    const newWidth = container.clientWidth;
    if (!newWidth) return;
    renderer.setSize(newWidth, container.clientHeight);
    camera.aspect = newWidth / container.clientHeight;
    camera.updateProjectionMatrix();
  };

  campusMap = {
    focus(name) {
      Object.values(bodies).flat().forEach((mesh) => mesh.material.color.setHex(mesh.userData.baseColor));
      floorMarker.visible = false;
      const entry = locations.find((item) => item.name === name);

      if (!entry) {
        pin.visible = false;
        Object.assign(goal, { tx: 0, tz: 0, radius: 34, phi: 1 });
        return;
      }

      const [x, z, w, d] = campusPlaces[entry.place].box;
      if (entry.floor) {
        floorMarker.scale.set(w + 0.1, FLOOR_HEIGHT - 0.1, d + 0.1);
        floorMarker.position.set(x, (entry.floor - 0.5) * FLOOR_HEIGHT, z);
        floorMarker.visible = true;
      } else {
        (bodies[entry.place] || []).forEach((mesh) => mesh.material.color.setHex(0xffb020));
      }
      pin.position.set(x, tops[entry.place] + 1.2, z);
      pin.visible = true;
      Object.assign(goal, { tx: x, tz: z, radius: Math.max(9, Math.max(w, d) * 1.1 + 5), phi: 0.9 });
    },
    topDown() {
      Object.assign(goal, { phi: 0.05, radius: 38, tx: 0, tz: 0 });
    },
    toggleRotate() {
      autoRotate = !autoRotate;
      $('#rotate-btn').textContent = autoRotate ? 'Stop rotating' : 'Auto-rotate';
    },
  };
  campusMap.focus(state.selectedLocation);

  (function animate() {
    if (!document.body.contains(canvas)) return;
    requestAnimationFrame(animate);

    if (autoRotate) goal.theta += 0.004;
    for (const key in view) view[key] += (goal[key] - view[key]) * 0.12;
    pin.rotation.y += 0.03;

    camera.position.set(
      view.tx + view.radius * Math.sin(view.phi) * Math.sin(view.theta),
      view.radius * Math.cos(view.phi),
      view.tz + view.radius * Math.sin(view.phi) * Math.cos(view.theta)
    );
    camera.lookAt(view.tx, 0.5, view.tz);
    renderer.render(scene, camera);
  })();
}


const pages = {
  student: {
    home: studentHome, explore: studentExplore, my: studentMyEvents, calendar: studentCalendar,
    notifications: notificationsPage, map: renderMapPage, profile: studentProfile, settings: studentSettings,
  },
  org: {
    home: orgDashboard, events: orgMyEvents, create: orgCreateEvent, attendees: orgAttendees,
    analytics: orgAnalytics, notifications: notificationsPage, map: renderMapPage,
    profile: orgProfile, settings: orgSettings,
  },
  admin: {
    home: adminDashboard, organizations: adminOrganizations, events: adminEventApprovals,
    users: adminUsers, reports: adminReports, notifications: notificationsPage, map: renderMapPage,
    profile: adminProfile, settings: adminSettings,
  },
};

async function initializeAuth() {
  try {
    const result = await authRequest('session');
    if (result.user) {
      state.user = normalizeAuthUser(result.user);
      try {
        if (state.user.role === 'student') {
          await syncStudentRegistrations();
        }
        if (state.user.role === 'admin') {
          await syncRegisteredOrganizations();
        }
        await syncDatabaseEvents(state.user.role);
      } catch (error) {
        toast(error.message);
      }
      render();
      return;
    }
    renderLogin();
  } catch (error) {
    renderLogin();
    $('#form-error').textContent = error.message;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAuth);
} else {
  initializeAuth();
}
