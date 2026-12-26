const adminPendingMediaFiles=new Map();

const STORAGE = {
  properties: "meirahgroup.properties",
  propertyCodeCounter: "meirahgroup.propertyCodeCounter",
  favorites: "meirahgroup.favorites",
  leads: "meirahgroup.leads",
  reservations: "meirahgroup.reservations",
  appointments: "meirahgroup.appointments",
  staff: "meirahgroup.staff",
  accessRoles: "meirahgroup.accessRoles",
  staffCategories: "meirahgroup.staffCategories",
  session: "meirahgroup.session",
  lang: "meirahgroup.lang",
  currency: "meirahgroup.currency",
  theme: "meirahgroup.theme",
  members: "meirahgroup.members",
  companyProfile: "meirahgroup.companyProfile",
};

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80";

const LANGUAGES = ["es", "en", "pt"];
const CURRENCIES = ["USD", "EUR", "DOP"];
const CURRENCY_RATES = {
  USD: 1,
  // Base currency: USD. Reference update: 2026-08-25.
  // EUR/USD: ECB reference rate (EUR 1 = USD 1.1662).
  // DOP/USD: Banco Central de la Republica Dominicana selling rate.
  EUR: 0.8572,
  DOP: 58.5044,
};
const CURRENCY_SYMBOLS = {
  USD: "$",
  EUR: "\u20AC",
  DOP: "$",
};
const BUSINESS_NAME = "Meirah Group";
const BUSINESS_PHONE_DISPLAY = "+1 (849) 595-5951";
const BUSINESS_WHATSAPP = "18495955951";
const DEFAULT_COMPANY_PROFILE = {
  name: BUSINESS_NAME,
  description: "Firma inmobiliaria para compra, venta y renta de propiedades con asesoría cercana.",
  coverage: "Jarabacoa, La Vega y República Dominicana.",
  services: "Compra, venta, renta corta y larga, promoción de propiedades, reservas, visitas y asesoría de inversión.",
  address: "Av. Federico Basilis, Jarabacoa, La Vega, RD",
  hours: "Lunes a viernes 9 a.m. - 5 p.m. | Sábados citas previas.",
  phone: BUSINESS_PHONE_DISPLAY,
  email: "contacto@meirahgroup.com",
  languages: "Español, English y Português.",
  reservationPolicy: "Las reservas están sujetas a disponibilidad y confirmación del equipo.",
  appointmentPolicy: "Las citas dependen de la disponibilidad del agente seleccionado.",
  faqs: "¿Qué servicios ofrecen?|Compra, venta, renta corta y larga, reservas, visitas y asesoría inmobiliaria.\n¿En qué zonas trabajan?|Jarabacoa, La Vega y otras zonas de República Dominicana.\n¿Puedo vender o alquilar mi propiedad?|Sí. Evaluamos la propiedad y la representamos con estrategia de precio, promoción y seguimiento.",
  additionalInfo: "",
};
const PROPERTY_CODE_WIDTH = 3;
const PROPERTY_ROUTE_PREFIX = "/propiedades/";
const STAFF_PERMISSION_DEFINITIONS = [
  { key: "manageProperties", label: "Propiedades" },
  { key: "viewAppointments", label: "Ver citas" },
  { key: "manageAppointments", label: "Gestionar citas" },
  { key: "viewLeads", label: "Leads" },
  { key: "manageStaff", label: "Usuarios y roles" },
  { key: "manageSchedules", label: "Horarios del equipo" },
  { key: "ownAppointments", label: "Citas propias" },
  { key: "ownAvailability", label: "Horario propio" },
];
const DEFAULT_ACCESS_ROLES = [
  { id: "ceo", name: "CEO", color: "#b78943", permissions: { manageProperties: true, viewAppointments: true, manageAppointments: true, viewLeads: true, manageStaff: true, manageSchedules: true, ownAppointments: true, ownAvailability: true } },
  { id: "developer", name: "Developer", color: "#5b6fd8", permissions: { manageProperties: true, viewAppointments: true, manageAppointments: true, viewLeads: true, manageStaff: true, manageSchedules: true, ownAppointments: true, ownAvailability: true } },
  { id: "advisor", name: "Asesor", color: "#2d9474", permissions: { manageProperties: false, viewAppointments: true, manageAppointments: false, viewLeads: false, manageStaff: false, manageSchedules: false, ownAppointments: true, ownAvailability: true } },
  { id: "operations", name: "Operaciones", color: "#c46f4e", permissions: { manageProperties: false, viewAppointments: true, manageAppointments: true, viewLeads: true, manageStaff: false, manageSchedules: true, ownAppointments: false, ownAvailability: false } },
  { id: "content", name: "Contenido", color: "#8b67a8", permissions: { manageProperties: true, viewAppointments: false, manageAppointments: false, viewLeads: false, manageStaff: false, manageSchedules: false, ownAppointments: false, ownAvailability: false } },
];
const DEFAULT_STAFF_CATEGORIES = [
  { id: "direction", name: "Dirección", color: "#b78943" },
  { id: "technology", name: "Tecnología", color: "#5b6fd8" },
  { id: "commercial", name: "Comercial", color: "#2d9474" },
  { id: "operations", name: "Operaciones", color: "#c46f4e" },
  { id: "creative", name: "Creativo", color: "#8b67a8" },
];
let accessRoles = loadAccessRoles();
let staffCategories = loadStaffCategories();
const APPOINTMENT_STATUSES = ["pending", "confirmed", "cancelled", "completed"];
const ACTIVE_APPOINTMENT_STATUSES = ["pending", "confirmed"];
const CRM_STAGES = [
  { id: "new", label: "Nuevo", icon: "sparkles" },
  { id: "qualified", label: "Calificado", icon: "badge-check" },
  { id: "visit", label: "Visita", icon: "calendar-check" },
  { id: "offer", label: "Oferta", icon: "hand-coins" },
  { id: "closed", label: "Cierre", icon: "trophy" },
];
const CRM_PRIORITIES = ["high", "medium", "low"];
const WEEKDAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const STAFF_SEED_VERSION = "10-custom-access-profiles";
const DEFAULT_STAFF = [
  {
    id: "staff-diego-cueto",
    name: "Diego Cueto",
    username: "diego.cueto",
    role: "developer",
    categoryId: "technology",
    permissions: defaultStaffPermissions("developer"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "meirahgroup@gmail.com",
    avatar: "",
    availability: {
      slotDuration: 60,
      weekly: {
        monday: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }],
        tuesday: [{ start: "09:00", end: "15:00" }],
        wednesday: [],
        thursday: [{ start: "10:00", end: "16:00" }],
        friday: [{ start: "09:00", end: "13:00" }],
        saturday: [{ start: "09:00", end: "12:00" }],
        sunday: [],
      },
      blockedDates: ["2026-06-18", "2026-06-25"],
      blockedSlots: [{ date: "2026-06-20", start: "10:00", end: "11:00", reason: "Reunión interna" }],
    },
  },
  {
    id: "staff-melissa-hawa",
    name: "Melissa Hawa",
    username: "melissa.hawa",
    role: "ceo",
    categoryId: "direction",
    permissions: defaultStaffPermissions("ceo"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "melissa@meirahgroup.com",
    avatar: "",
    availability: {
      slotDuration: 45,
      weekly: {
        monday: [{ start: "10:00", end: "16:00" }],
        tuesday: [{ start: "10:00", end: "13:00" }, { start: "14:00", end: "18:00" }],
        wednesday: [{ start: "10:00", end: "16:00" }],
        thursday: [{ start: "10:00", end: "13:00" }, { start: "14:00", end: "18:00" }],
        friday: [{ start: "10:00", end: "16:00" }],
        saturday: [],
        sunday: [],
      },
      blockedDates: [],
      blockedSlots: [],
    },
  },
  {
    id: "staff-juan-perez",
    name: "Juan Pérez",
    username: "juan.perez",
    role: "advisor",
    categoryId: "commercial",
    permissions: defaultStaffPermissions("advisor"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "juan.perez@meirahgroup.com",
    avatar: "",
    availability: {
      slotDuration: 60,
      weekly: {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      },
      blockedDates: [],
      blockedSlots: [],
    },
  },
  {
    id: "staff-laura-mendez",
    name: "Laura Méndez",
    username: "laura.mendez",
    role: "advisor",
    categoryId: "commercial",
    permissions: defaultStaffPermissions("advisor"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "laura.mendez@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
  {
    id: "staff-carlos-santana",
    name: "Carlos Santana",
    username: "carlos.santana",
    role: "advisor",
    categoryId: "commercial",
    permissions: defaultStaffPermissions("advisor"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "carlos.santana@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
  {
    id: "staff-sofia-rosario",
    name: "Sofía Rosario",
    username: "sofia.rosario",
    role: "operations",
    categoryId: "operations",
    permissions: defaultStaffPermissions("operations"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "sofia.rosario@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
  {
    id: "staff-mateo-guzman",
    name: "Mateo Guzmán",
    username: "mateo.guzman",
    role: "content",
    categoryId: "creative",
    permissions: defaultStaffPermissions("content"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "mateo.guzman@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
  {
    id: "staff-camila-reyes",
    name: "Camila Reyes",
    username: "camila.reyes",
    role: "content",
    categoryId: "creative",
    permissions: defaultStaffPermissions("content"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "camila.reyes@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
  {
    id: "staff-andres-pena",
    name: "Andrés Peña",
    username: "andres.pena",
    role: "operations",
    categoryId: "operations",
    permissions: defaultStaffPermissions("operations"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "andres.pena@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
  {
    id: "staff-valentina-cruz",
    name: "Valentina Cruz",
    username: "valentina.cruz",
    role: "developer",
    categoryId: "technology",
    permissions: defaultStaffPermissions("developer"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "valentina.cruz@meirahgroup.com",
    avatar: "",
    availability: { slotDuration: 60, weekly: {}, blockedDates: [], blockedSlots: [] },
  },
];
const VIDEO_SOURCE_PATTERN = /\.(mp4|webm|ogg|mov|m4v)(?:$|[?#])/i;
const JARABACOA_CENTER = { lat: 19.1218, lng: -70.6422 };
const DEFAULT_PROPERTY_COORDS = {
  "villa-altos-del-yaque": { lat: 19.1245, lng: -70.6408 },
  "casa-pinar-dorado": { lat: 19.1272, lng: -70.6344 },
  "apartamento-vista-real": { lat: 19.1291, lng: -70.6228 },
  "solar-manabao": { lat: 19.0698, lng: -70.7848 },
  "casa-la-confluencia": { lat: 19.0988, lng: -70.6503 },
  "villa-riverstone": { lat: 19.1456, lng: -70.6254 },
};
const RIVERSTONE_IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=82",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=82",
  "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=82",
];

const BASE_PROPERTIES = [
  {
    id: "villa-altos-del-yaque",
    title: "Villa Altos del Yaque",
    titleEn: "Altos del Yaque Villa",
    type: "Villa",
    operations: ["sale", "rent"],
    status: "sale",
    zone: "Jarabacoa Centro",
    price: 385000,
    rentNight: 320,
    beds: 4,
    baths: 4.5,
    area: 360,
    lot: 1250,
    featured: true,
    lat: DEFAULT_PROPERTY_COORDS["villa-altos-del-yaque"].lat,
    lng: DEFAULT_PROPERTY_COORDS["villa-altos-del-yaque"].lng,
    coords: { x: 34, y: 42 },
    distances: {
      Supermercado: "6 min",
      Banco: "8 min",
      Clinica: "10 min",
      Parque: "7 min",
    },
    description:
      "Villa de montaña con piscina, vista al valle, terraza social y distribución ideal para alquiler vacacional o residencia familiar.",
    descriptionEn:
      "Mountain villa with pool, valley views, social terrace, and a layout suited for vacation rental or family living.",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=82",
    ],
  },
  {
    id: "casa-pinar-dorado",
    title: "Casa Pinar Dorado",
    titleEn: "Pinar Dorado Home",
    type: "Casa",
    operations: ["rent"],
    status: "rent",
    zone: "Pinar Dorado",
    price: 0,
    rentNight: 185,
    beds: 3,
    baths: 2.5,
    area: 210,
    lot: 720,
    featured: true,
    lat: DEFAULT_PROPERTY_COORDS["casa-pinar-dorado"].lat,
    lng: DEFAULT_PROPERTY_COORDS["casa-pinar-dorado"].lng,
    coords: { x: 58, y: 34 },
    distances: {
      Supermercado: "4 min",
      Banco: "5 min",
      Clinica: "8 min",
      Parque: "3 min",
    },
    description:
      "Casa acogedora con patio, área de BBQ y acceso rápido al centro. Perfecta para estadías familiares de fin de semana.",
    descriptionEn:
      "Cozy home with yard, BBQ area, and quick access to town. Perfect for family weekend stays.",
    images: [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=82",
    ],
  },
  {
    id: "apartamento-vista-real",
    title: "Apartamento Vista Real",
    titleEn: "Vista Real Apartment",
    type: "Apartamento",
    operations: ["sale"],
    status: "sale",
    zone: "La Vega",
    price: 148000,
    rentNight: 0,
    beds: 2,
    baths: 2,
    area: 118,
    lot: 0,
    featured: false,
    lat: DEFAULT_PROPERTY_COORDS["apartamento-vista-real"].lat,
    lng: DEFAULT_PROPERTY_COORDS["apartamento-vista-real"].lng,
    coords: { x: 71, y: 58 },
    distances: {
      Supermercado: "3 min",
      Banco: "4 min",
      Clinica: "6 min",
      Parque: "9 min",
    },
    description:
      "Apartamento moderno con balcón, seguridad, parqueo techado y excelente acceso para quienes buscan vivir cerca de servicios.",
    descriptionEn:
      "Modern apartment with balcony, security, covered parking, and strong access to daily services.",
    images: [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600607688066-890987f18a86?auto=format&fit=crop&w=1400&q=82",
    ],
  },
  {
    id: "solar-manabao",
    title: "Solar Manabao Verde",
    titleEn: "Manabao Green Lot",
    type: "Terreno",
    operations: ["sale"],
    status: "sale",
    zone: "Manabao",
    price: 92000,
    rentNight: 0,
    beds: 0,
    baths: 0,
    area: 2200,
    lot: 2200,
    featured: true,
    lat: DEFAULT_PROPERTY_COORDS["solar-manabao"].lat,
    lng: DEFAULT_PROPERTY_COORDS["solar-manabao"].lng,
    coords: { x: 24, y: 68 },
    distances: {
      Supermercado: "14 min",
      Banco: "18 min",
      Clinica: "17 min",
      Parque: "12 min",
    },
    description:
      "Solar amplio con acceso vehicular, vista verde y vocación para proyecto de cabañas, villa privada o desarrollo familiar.",
    descriptionEn:
      "Large lot with vehicle access, green views, and strong potential for cabins, a private villa, or a family compound.",
    images: [
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=82",
    ],
  },
  {
    id: "casa-la-confluencia",
    title: "Casa La Confluencia",
    titleEn: "La Confluencia Home",
    type: "Casa",
    operations: ["sale"],
    status: "reserved",
    zone: "La Confluencia",
    price: 265000,
    rentNight: 0,
    beds: 3,
    baths: 3,
    area: 245,
    lot: 900,
    featured: false,
    lat: DEFAULT_PROPERTY_COORDS["casa-la-confluencia"].lat,
    lng: DEFAULT_PROPERTY_COORDS["casa-la-confluencia"].lng,
    coords: { x: 46, y: 74 },
    distances: {
      Supermercado: "9 min",
      Banco: "12 min",
      Clinica: "14 min",
      Parque: "5 min",
    },
    description:
      "Residencia de una planta con jardín, techos altos, oficina privada y cercanía a rutas de aventura.",
    descriptionEn:
      "Single-level residence with garden, high ceilings, private office, and proximity to adventure routes.",
    images: [
      "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=82",
      "https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format&fit=crop&w=1400&q=82",
    ],
  },
  {
    id: "villa-riverstone",
    title: "Villa Riverstone",
    titleEn: "Riverstone Villa",
    type: "Villa",
    operations: ["rent"],
    status: "rent",
    zone: "Buena Vista",
    price: 0,
    rentNight: 410,
    beds: 5,
    baths: 5,
    area: 430,
    lot: 1800,
    featured: true,
    lat: DEFAULT_PROPERTY_COORDS["villa-riverstone"].lat,
    lng: DEFAULT_PROPERTY_COORDS["villa-riverstone"].lng,
    coords: { x: 78, y: 31 },
    distances: {
      Supermercado: "11 min",
      Banco: "15 min",
      Clinica: "16 min",
      Parque: "9 min",
    },
    description:
      "Villa premium junto a zona verde, con jacuzzi, área de fogata y cocina abierta para grupos o escapadas corporativas.",
    descriptionEn:
      "Premium villa by a green area with jacuzzi, firepit, and open kitchen for groups or corporate retreats.",
    images: RIVERSTONE_IMAGES,
  },
];

const I18N = {
  es: {
    brandTag: "Bienes Raíces",
    navProperties: "Propiedades",
    navAppointment: "Agenda tu cita",
    navFinancing: "Calculadoras",
    navAbout: "Nosotros",
    navOwners: "Vende/Alquila",
    navContact: "Contacto",
    heroSlogan: "Tu Esencia • Tu Espacio • Tu Patrimonio",
    heroEyebrow: "Jarabacoa como base, República Dominicana como alcance",
    heroCopy:
      "Casas, villas, solares y propiedades de inversión con asesoría cercana, procesos claros y seguimiento real desde el primer mensaje hasta la entrega de llaves.",
    heroPrimary: "Explorar propiedades",
    heroSecondary: "Quiero asesoría",
    statProperties: "propiedades curadas",
    statFollow: "asesoría",
    statLang: "idiomas",
    statReviews: "Reseñas",
    filtersEyebrow: "Búsqueda inteligente",
    filtersTitle: "Encuentra tu propiedad",
    filterOperation: "Operación",
    filterType: "Tipo",
    filterZone: "Zona",
    filterMin: "Min. USD",
    filterMax: "Max. USD",
    filterBeds: "Habitaciones",
    filterArea: "m² min.",
    filterApply: "Filtrar",
    filterClear: "Limpiar",
    optionAll: "Todas",
    optionAllTypes: "Todos",
    optionAllZones: "Todas",
    optionSale: "Venta",
    optionRent: "Renta larga",
    optionNight: "Renta corta",
    optionAny: "Cualquiera",
    typeHouse: "Casa",
    typeApartment: "Apartamento",
    typeLand: "Terreno",
    typeFarm: "Finca",
    propertiesEyebrow: "Inventario destacado",
    propertiesTitle: "Propiedades disponibles",
    sortLabel: "Ordenar por",
    sortFeatured: "Destacados",
    sortPriceAsc: "Menor a mayor precio",
    sortPriceDesc: "Mayor a menor precio",
    sortAreaAsc: "Menor a mayor m²",
    sortAreaDesc: "Mayor a menor m²",
    sortRecent: "Recientes",
    favoritesButton: "Favoritos",
    appointmentEyebrow: "Atención personalizada",
    appointmentTitle: "Agenda tu cita",
    appointmentCopy:
      "Elige el motivo, la modalidad y el horario que mejor te convenga. El equipo recibirá todos los detalles para preparar la conversación antes de contactarte.",
    appointmentTypeTitle: "¿Qué necesitas?",
    appointmentTypeBuy: "Comprar",
    appointmentTypeSell: "Vender",
    appointmentTypeRent: "Alquilar",
    appointmentTypeInvest: "Invertir",
    appointmentTypeVisit: "Visitar propiedad",
    appointmentModeTitle: "Modalidad",
    appointmentModeCall: "Llamada",
    appointmentModeVideo: "Videollamada",
    appointmentModeInPerson: "Presencial",
    appointmentCalendarHint: "Los días deshabilitados no están disponibles para citas.",
    appointmentTimeEyebrow: "Disponibilidad",
    appointmentTimeTitle: "Selecciona un horario",
    appointmentSelectDate: "Primero selecciona una fecha.",
    appointmentAdvisor: "Agente",
    appointmentAdvisorGeneral: "Equipo Meirah Group",
    appointmentAdvisorInvestment: "Asesor de inversiones",
    appointmentName: "Nombre completo",
    appointmentNamePlaceholder: "Tu nombre completo",
    appointmentPhone: "Teléfono o WhatsApp",
    appointmentEmail: "Correo electrónico (opcional)",
    appointmentMessage: "Mensaje adicional",
    appointmentMessagePlaceholder: "Cuéntanos qué propiedad o tema deseas tratar",
    appointmentConfirm: "Solicitar cita",
    appointmentConfirmedEyebrow: "Cita registrada",
    appointmentConfirmedTitle: "Tu solicitud está lista",
    appointmentSendWhatsApp: "Enviar resumen por WhatsApp",
    appointmentBooked: "Ocupado",
    appointmentNoTimes: "No quedan horarios disponibles para este día y agente.",
    appointmentChooseDateError: "Selecciona una fecha disponible.",
    appointmentChooseTimeError: "Selecciona uno de los horarios disponibles.",
    appointmentConflictError: "Ese horario acaba de ocuparse. Selecciona otro.",
    appointmentSaved: "Cita guardada. Puedes enviar el resumen por WhatsApp.",
    appointmentAdvisorTitle: "Selecciona tu agente",
    appointmentAdvisorHint: "El calendario mostrará únicamente la disponibilidad del agente elegido.",
    appointmentNoStaff: "No hay agentes activos con disponibilidad configurada.",
    appointmentChooseStaffError: "Selecciona un agente para ver disponibilidad",
    appointmentPrivacyTitle: "Solicitud por WhatsApp",
    appointmentPrivacyCopy: "Envía el resumen por WhatsApp para que el equipo reciba tu solicitud.",
    appointmentScheduleTitle: "Selecciona fecha y hora",
    appointmentDetailsTitle: "Tus datos",
    appointmentDetailsCopy: "Completa tu información",
    appointmentSummaryTitle: "Resumen de tu cita",
    appointmentSelectAgentPlaceholder: "Selecciona un agente",
    appointmentBack: "Volver",
    staffLogout: "Cerrar sesión",
    staffAdminEyebrow: "Gestión interna",
    staffAdminTitle: "Equipo y disponibilidad",
    staffNew: "Crear usuario",
    staffName: "Nombre completo",
    staffUsername: "Usuario",
  staffPassword: "Estos perfiles aún se guardan localmente. Las cuentas requieren Supabase Auth.",
    staffRole: "Rol",
    staffRoleSuperAdmin: "Super admin",
    staffRoleAdvisor: "Agente",
    staffRoleAssistant: "Asistente",
    staffRoleEditor: "Editor",
    staffPhone: "Teléfono/WhatsApp",
    staffEmail: "Correo",
    staffAvatar: "Avatar opcional",
    staffAvatarFileMode: "Cargar archivo",
    staffAvatarHint: "Archivo máximo 10 MB.",
    staffAvatarEmpty: "Sin avatar",
    staffDuration: "Duración de cada cita",
    staffActive: "Usuario activo",
    staffAcceptsAppointments: "Acepta citas públicas",
    staffAvailabilityConfigured: "Disponibilidad configurada",
    staffWeeklyTitle: "Disponibilidad semanal",
    staffWeeklyHint: "Selecciona un día, define la jornada y marca hasta dos bloqueos internos.",
    staffBlockedDates: "Días bloqueados",
    staffBlockedDatesHint: "Usa fechas AAAA-MM-DD separadas por coma o línea.",
    staffPasswordShow: "Ver",
    staffPasswordHide: "Ocultar",
    staffSave: "Guardar usuario y horario",
    staffDelete: "Eliminar usuario",
    staffLoginEyebrow: "Acceso interno",
    staffLoginTitle: "Iniciar sesión",
    staffLoginCopy: "Acceso para colaboradores internos de Meirah Group.",
    staffLoginSubmit: "Entrar",
    appointmentAdminEyebrow: "Seguimiento",
    appointmentAdminTitle: "Citas con agentes",
    appointmentFilterStaff: "Agente",
    appointmentFilterDate: "Fecha",
    appointmentFilterStatus: "Estado",
    appointmentFilterMode: "Modalidad",
    appointmentStatusPending: "Pendiente",
    appointmentStatusConfirmed: "Confirmada",
    appointmentStatusCancelled: "Cancelada",
    appointmentStatusCompleted: "Completada",
    adminLeadsTitle: "Leads recientes",
    financeEyebrow: "Compra con claridad",
    financeTitle: "Calculadoras financieras",
    calculatorsTitle: "Calculadoras",
    mortgageTitle: "Calculadora hipotecaria",
    mortgageCardCopy: "Calcula tu pago mensual de la hipoteca.",
    refinanceTitle: "Calculadora de refinanciación",
    refinanceCardCopy: "Compara tu cuota actual contra una nueva tasa.",
    affordabilityTitle: "Calculadora de asequibilidad",
    affordabilityCardCopy: "Calcula el precio de casa que puedes permitirte.",
    rentBuyTitle: "Alquilar vs. comprar",
    rentBuyCardCopy: "Estima cuando tiene sentido comprar o alquilar.",
    homePrice: "Precio de la propiedad",
    downPayment: "Inicial",
    interestRate: "Tasa anual",
    loanYears: "Plazo en años",
    calculate: "Calcular",
    autopayTitle: "Auto-cobro para pagos a plazos",
    autopayCardCopy: "Genera un calendario de pagos recurrentes.",
    currentBalance: "Balance actual",
    currentRate: "Tasa actual",
    newRate: "Nueva tasa",
    remainingYears: "Años restantes",
    closingCosts: "Gastos de cierre",
    monthlyIncome: "Ingreso mensual",
    monthlyDebt: "Deudas mensuales",
    affordDown: "Inicial disponible",
    monthlyRent: "Alquiler mensual",
    yearsInHome: "Años en la propiedad",
    clientName: "Nombre del cliente",
    paymentAmount: "Monto mensual",
    paymentDay: "Día de cobro",
    paymentMonths: "Cantidad de pagos",
    scheduleAutopay: "Generar plan",
    reservationEyebrow: "Alquileres y estadías",
    reservationTitle: "reserva fácil con confirmación rápida",
    reservationCopy:
      "Disponibilidad de renta corta y larga, cálculo de cargos, seguimiento de procesos y solicitud para una experiencia fluida.",
    aboutEyebrow: "Nosotros",
    aboutTitle: "Espacios con propósito",
    aboutTextOne: "Acompañamos decisiones inmobiliarias claras, cercanas y enfocadas en tu patrimonio.",
    aboutTextTwo: "Claridad y seguimiento de principio a fin.",
    aboutTextThree: "Tu esencia. Tu espacio. Tu patrimonio.",
    visionEyebrow: "Visión",
    visionTitle: "Mirar a largo plazo",
    visionTextOne: "Ser una firma inmobiliaria confiable y moderna, reconocida por convertir decisiones patrimoniales en oportunidades duraderas.",
    visionTextTwo: "Crecemos junto a nuestros clientes, con relaciones cuidadas y visión de futuro.",
    missionEyebrow: "Misión",
    missionTitle: "Guiar con claridad",
    missionCopy: "Facilitamos cada compra, venta o renta con información clara, acompañamiento cercano y un proceso ordenado.",
    missionCopyTwo: "Buscamos que cada decisión se sienta segura y esté alineada con las metas de cada cliente.",
    valuesEyebrow: "Valores",
    valuesTitle: "Nuestros principios",
    valuesCopy: "Trabajamos con transparencia, cercanía y criterio profesional para que cada relación empiece y termine con confianza.",
    visionValueOne: "Confianza",
    visionValueTwo: "Estrategia",
    visionValueThree: "Patrimonio",
    valueOne: "Claridad",
    valueTwo: "Cercanía",
    valueThree: "Confianza",
    reviewsEyebrow: "Reseñas",
    reviewsTitle: "Referencias verificadas de clientes",
    reviewOne: "El equipo nos ayudó a comparar zonas, negociar y entender los costos reales antes de firmar.",
    reviewTwo: "Reservamos una villa para un fin de semana familiar. Todo fue rápido, claro y sin sorpresas.",
    reviewThree: "Vivo fuera del país y necesitaba alguien que respondiera con precisión. Meirah Group lo hizo fácil.",
    ownersEyebrow: "Para propietarios",
    ownersTitle: "Vendemos o alquilamos tu propiedad como tu agente inmobiliario",
    ownersCopy:
      "Si tienes una casa, villa, apartamento, terreno, finca o local, Meirah Group puede representarte con estrategia de precio, fotos, promoción, filtros de clientes, visitas, negociación y seguimiento hasta el cierre.",
    ownersPrimary: "Quiero vender o alquilar",
    ownersWhatsApp: "Evaluar por WhatsApp",
    ownersSaleTitle: "Representación para venta",
    ownersSaleCopy: "Análisis de precio, publicación, prospectos calificados, visitas y negociación.",
    ownersRentTitle: "Gestión para renta",
    ownersRentCopy: "Promoción para renta corta y larga, reservas, disponibilidad y perfilado de clientes.",
    ownersLandTitle: "Terrenos y fincas",
    ownersLandCopy: "Presentamos potencial de uso, accesos, servicios cercanos y datos clave de inversión.",
    ownersDocsTitle: "Preparación comercial",
    ownersDocsCopy: "Ordenamos fotos, descripción, documentos base y argumentos para vender con confianza.",
    blogEyebrow: "Blog y noticias",
    blogTitle: "Guías para comprar mejor",
    blogCta: "Pedir una guía personalizada",
    blogOneMeta: "Inversión",
    blogOneTitle: "Qué mirar antes de comprar una villa en zona turística",
    blogTwoMeta: "Financiamiento",
    blogTwoTitle: "Inicial, tasa y flujo: cómo estimar tu cuota mensual",
    blogThreeMeta: "Legal",
    blogThreeTitle: "Documentos básicos que debes validar antes de separar",
    contactEyebrow: "Hablemos",
    contactTitle: "Cuéntanos qué buscas y te contactamos",
    contactHours: "Lunes a viernes 9 a.m. - 5 p.m. | Sábados citas previas.",
    leadName: "Nombre",
    leadPhone: "Teléfono o WhatsApp",
    leadEmail: "Correo (opcional)",
    leadInterest: "Interés",
    leadBuy: "Comprar",
    leadRent: "Alquilar",
    leadSell: "Vender mi propiedad",
    leadInvest: "Invertir",
    leadMessage: "Mensaje",
    leadConsent: "Acepto que Meirah Group me contacte sobre mi solicitud.",
    leadSend: "Enviar solicitud",
    adminEyebrow: "Modo interno",
    adminTitle: "Panel interno Meirah Group",
    resetDemo: "Restaurar demo",
    adminSelect: "Editar propiedad",
    newProperty: "Nueva",
    deleteProperty: "Eliminar",
    adminName: "Nombre",
    adminType: "Tipo",
    adminOperation: "Operación",
    adminStatus: "Estado",
    adminPrice: "Precio venta",
    adminNight: "Precio noche",
    adminBeds: "Hab.",
    adminBaths: "Baños",
    adminArea: "m² construcción",
    adminLotArea: "m² terreno",
    adminZone: "Zona",
    adminImages: "Imágenes y videos de la propiedad",
    adminUploadLocal: "Cargar",
    adminUploadDrive: "Subir",
    adminUploadLink: "Enlace",
    adminDesc: "Descripción",
    saveProperty: "Guardar propiedad",
    adminInsights: "Pendientes recomendados",
    adminReserveTitle: "Calendario de reservas (admin)",
    adminReserveProperty: "Propiedad reservada",
    adminReserveStart: "Entrada",
    adminReserveEnd: "Salida",
    adminReserveSave: "Guardar reserva",
    adminReserveClear: "Limpiar reservas",
    adminReserveEmpty: "Sin reservas registradas para esta propiedad.",
    adminReserveSaved: "Reserva guardada en calendario admin.",
    adminReserveCleared: "Reservas limpiadas para esta propiedad.",
    backupTitle: "Respaldo local",
    backupCopy: "Guarda una copia de propiedades, reservas, citas, CRM y configuración de este navegador.",
    backupExport: "Exportar datos",
    backupImport: "Restaurar respaldo",
    missingOne: "Conectar pasarela local o Stripe para cargos reales y webhooks.",
    missingTwo: "Agregar CRM con seguimiento por etapa: nuevo, calificado, visita, oferta, cierre.",
    missingThree: "Subir documentos legales por propiedad: título, deslinde, impuestos y autorizaciones.",
    missingFour: "Crear panel de analíticas: leads, propiedades más vistas y tasa de reservas.",
    missingFive: "Activar SEO técnico con URLs por propiedad y schema inmobiliario.",
    footerTag: "Compra, venta y alquiler de propiedades",
    footerCopy:
      "Una firma que ayuda a las personas a encontrar espacios alineados con su esencia y construir patrimonio con propósito.",
    footerCompany: "Compañía",
    footerServices: "Servicios",
    footerSocials: "Redes sociales",
    footerContact: "Contacto",
    footerFinancing: "Calculadoras",
    aiAdvisory: "ChatBOT 24/7",
    memberEyebrow: "Acceso privado",
    memberTitle: "Preferencias de novedades",
    memberCopy:
      "Recibe alertas de nuevas propiedades, cambios de disponibilidad, oportunidades de inversión y publicaciones del blog antes de que se pierdan entre mensajes.",
    memberEmail: "Correo electrónico",
    memberRole: "Perfil",
    memberPartner: "Socio",
    memberInvestor: "Inversionista",
    memberOwner: "Propietario",
    memberBuyer: "Comprador interesado",
    notifyProperties: "Nuevas propiedades",
    notifyBlogs: "Blog y noticias",
    notifyUpdates: "Actualizaciones del mercado",
    memberSubmit: "Guardar preferencias",
    chatPlaceholder: "Escribe tu pregunta",
    footerReservations: "Reservas",
    footerOwners: "Vende o alquila con nosotros",
    footerManagement: "Administración de inventario",
    chatStatus: "Responde con datos del negocio",
    results: "propiedades encontradas",
    noResults: "No encontramos propiedades con esos filtros.",
    viewDetails: "Ver detalles",
    shareProperty: "Compartir",
    propertyCode: "Código",
    constructionArea: "construcción",
    landArea: "terreno",
    totalArea: "propiedad total",
    shareTitle: "Compartir propiedad",
    shareCopy: "Elige dónde deseas compartir este enlace.",
    shareCopyLink: "Copiar enlace",
    shareCopied: "Enlace copiado.",
    shareInstagramCopied: "Enlace copiado para compartir en Instagram",
    shareTikTokCopied: "Enlace copiado para compartir en TikTok",
    gallery: "Galería",
    reserve: "Reservar",
    ask: "Consultar",
    beds: "hab.",
    baths: "baños",
    area: "m²",
    perNight: "por noche",
    saleStatus: "En Venta",
    rentStatus: "En Alquiler",
    reservedStatus: "Reservado",
    soldStatus: "Vendido",
    monthlyEstimate: "Pago mensual estimado",
    financedAmount: "Monto financiado",
    totalInterest: "Interés estimado",
    currentPayment: "Pago actual",
    newPayment: "Nuevo pago",
    monthlySavings: "Ahorro mensual",
    breakEven: "Punto de equilibrio",
    maxHomePrice: "Precio máximo estimado",
    targetPayment: "Pago recomendado",
    buyCost: "Costo estimado de comprar",
    rentCost: "Costo estimado de alquilar",
    betterOption: "Opción sugerida",
    firstPayments: "Primeros pagos",
    modalBooking: "Reserva estimada",
    checkIn: "Entrada",
    checkOut: "Salida",
    guests: "Huéspedes",
    reservedDates: "Fechas reservadas",
    availabilityHint: "Rojo = ocupado",
    availabilityConflict: "Esas fechas ya están reservadas. Elige otro rango.",
    calculateStay: "Calcular estadía",
    sendReservation: "Solicitar reserva",
    nights: "noches",
    cleaning: "Limpieza",
    total: "Total",
    modalPayment: "Plan de pagos",
    additionalComments: "Comentarios adicionales",
    months: "Meses",
    annualRate: "Tasa anual",
    generate: "Generar",
    contactAdvisor: "Hablar con asesor",
  },
  en: {
    brandTag: "Real Estate",
    navProperties: "Properties",
    navAppointment: "Schedule your meeting",
    navFinancing: "Calculators",
    navAbout: "About",
    navOwners: "Sell/Rent",
    navContact: "Contact",
    heroSlogan: "Your Essence • Your Space • Your Wealth",
    heroEyebrow: "Based in Jarabacoa, serving the Dominican Republic",
    heroCopy:
      "Homes, villas, land, and investment properties with clear guidance, clean processes, and real follow-up from the first message to key handoff.",
    heroPrimary: "Explore properties",
    heroSecondary: "Get guidance",
    statProperties: "curated properties",
    statFollow: "advisory",
    statLang: "languages",
    statReviews: "verified references",
    filtersEyebrow: "Smart search",
    filtersTitle: "Find your property",
    filterOperation: "Operation",
    filterType: "Type",
    filterZone: "Area",
    filterMin: "Min. USD",
    filterMax: "Max. USD",
    filterBeds: "Bedrooms",
    filterArea: "min. sqm",
    filterApply: "Filter",
    filterClear: "Clear",
    optionAll: "All",
    optionAllTypes: "All",
    optionAllZones: "All",
    optionSale: "Sale",
    optionRent: "Long-term rent",
    optionNight: "Short-term rent",
    optionAny: "Any",
    typeHouse: "House",
    typeApartment: "Apartment",
    typeLand: "Land",
    typeFarm: "Farm",
    propertiesEyebrow: "Featured inventory",
    propertiesTitle: "Available properties",
    sortLabel: "Sort by",
    sortFeatured: "Featured",
    sortPriceAsc: "Lowest to highest price",
    sortPriceDesc: "Highest to lowest price",
    sortAreaAsc: "Lowest to highest sqm",
    sortAreaDesc: "Highest to lowest sqm",
    sortRecent: "Recent",
    favoritesButton: "Favorites",
    appointmentEyebrow: "Personalized service",
    appointmentTitle: "Schedule your meeting",
    appointmentCopy:
      "Choose the purpose, format, and time that work best for you. The team will receive the details before contacting you.",
    appointmentTypeTitle: "What do you need?",
    appointmentTypeBuy: "Buy",
    appointmentTypeSell: "Sell",
    appointmentTypeRent: "Rent",
    appointmentTypeInvest: "Investment",
    appointmentTypeVisit: "Property visit",
    appointmentModeTitle: "Meeting format",
    appointmentModeCall: "Phone call",
    appointmentModeVideo: "Video call",
    appointmentModeInPerson: "In person",
    appointmentCalendarHint: "Disabled days are not available for appointments.",
    appointmentTimeEyebrow: "Availability",
    appointmentTimeTitle: "Choose a time",
    appointmentSelectDate: "Select a date first.",
    appointmentAdvisor: "Agent",
    appointmentAdvisorGeneral: "Meirah Group team",
    appointmentAdvisorInvestment: "Investment advisor",
    appointmentName: "Full name",
    appointmentNamePlaceholder: "Your full name",
    appointmentPhone: "Phone or WhatsApp",
    appointmentEmail: "Email (optional)",
    appointmentMessage: "Additional message",
    appointmentMessagePlaceholder: "Tell us which property or topic you want to discuss",
    appointmentConfirm: "Request appointment",
    appointmentConfirmedEyebrow: "Appointment registered",
    appointmentConfirmedTitle: "Your request is ready",
    appointmentSendWhatsApp: "Send summary by WhatsApp",
    appointmentBooked: "Booked",
    appointmentNoTimes: "No times remain for this day and agent.",
    appointmentChooseDateError: "Select an available date.",
    appointmentChooseTimeError: "Select one of the available times.",
    appointmentConflictError: "That time was just booked. Choose another one.",
    appointmentSaved: "Appointment saved. You can send the summary by WhatsApp.",
    appointmentAdvisorTitle: "Choose your agent",
    appointmentAdvisorHint: "The calendar will only show the selected agent's real availability.",
    appointmentNoStaff: "No active agents have availability configured.",
    appointmentChooseStaffError: "Select an agent to view availability",
    appointmentPrivacyTitle: "WhatsApp request",
    appointmentPrivacyCopy: "Send the summary via WhatsApp so the team receives your request.",
    appointmentScheduleTitle: "Choose date and time",
    appointmentDetailsTitle: "Your details",
    appointmentDetailsCopy: "Complete your information",
    appointmentSummaryTitle: "Appointment summary",
    appointmentSelectAgentPlaceholder: "Select an agent",
    appointmentBack: "Back",
    staffLogout: "Sign out",
    staffAdminEyebrow: "Internal management",
    staffAdminTitle: "Team and availability",
    staffNew: "Create user",
    staffName: "Full name",
    staffUsername: "Username",
  staffPassword: "These profiles are still stored locally. Accounts require Supabase Auth.",
    staffRole: "Role",
    staffRoleSuperAdmin: "Super admin",
    staffRoleAdvisor: "Agent",
    staffRoleAssistant: "Assistant",
    staffRoleEditor: "Editor",
    staffPhone: "Phone/WhatsApp",
    staffEmail: "Email",
    staffAvatar: "Optional avatar",
    staffAvatarFileMode: "Upload file",
    staffAvatarHint: "Maximum file size 10 MB.",
    staffAvatarEmpty: "No avatar",
    staffDuration: "Appointment duration",
    staffActive: "Active user",
    staffAcceptsAppointments: "Accepts public appointments",
    staffAvailabilityConfigured: "Availability configured",
    staffWeeklyTitle: "Weekly availability",
    staffWeeklyHint: "Select a day, define work hours, and set up to two internal blocked windows.",
    staffBlockedDates: "Blocked dates",
    staffBlockedDatesHint: "Use YYYY-MM-DD dates separated by commas or lines.",
    staffPasswordShow: "Show",
    staffPasswordHide: "Hide",
    staffSave: "Save user and schedule",
    staffDelete: "Delete user",
    staffLoginEyebrow: "Internal access",
    staffLoginTitle: "Sign in",
    staffLoginCopy: "Access for Meirah Group internal collaborators.",
    staffLoginSubmit: "Sign in",
    appointmentAdminEyebrow: "Follow-up",
    appointmentAdminTitle: "Agent appointments",
    appointmentFilterStaff: "Agent",
    appointmentFilterDate: "Date",
    appointmentFilterStatus: "Status",
    appointmentFilterMode: "Format",
    appointmentStatusPending: "Pending",
    appointmentStatusConfirmed: "Confirmed",
    appointmentStatusCancelled: "Cancelled",
    appointmentStatusCompleted: "Completed",
    adminLeadsTitle: "Recent leads",
    financeEyebrow: "Buy with clarity",
    financeTitle: "Financial calculators for better decisions",
    calculatorsTitle: "Calculators",
    mortgageTitle: "Mortgage calculator",
    mortgageCardCopy: "Calculate your estimated monthly mortgage payment.",
    refinanceTitle: "Refinance calculator",
    refinanceCardCopy: "Compare your current payment with a new rate.",
    affordabilityTitle: "Affordability calculator",
    affordabilityCardCopy: "Estimate the home price you may be able to afford.",
    rentBuyTitle: "Rent vs. buy",
    rentBuyCardCopy: "Estimate when buying or renting makes more sense.",
    homePrice: "Property price",
    downPayment: "Down payment",
    interestRate: "Annual rate",
    loanYears: "Term in years",
    calculate: "Calculate",
    autopayTitle: "Auto-payment for installment plans",
    autopayCardCopy: "Generate a recurring payment schedule.",
    currentBalance: "Current balance",
    currentRate: "Current rate",
    newRate: "New rate",
    remainingYears: "Remaining years",
    closingCosts: "Closing costs",
    monthlyIncome: "Monthly income",
    monthlyDebt: "Monthly debt",
    affordDown: "Available down payment",
    monthlyRent: "Monthly rent",
    yearsInHome: "Years in property",
    clientName: "Client name",
    paymentAmount: "Monthly amount",
    paymentDay: "Billing day",
    paymentMonths: "Number of payments",
    scheduleAutopay: "Generate plan",
    reservationEyebrow: "Rentals and stays",
    reservationTitle: "easy booking with quick confirmation",
    reservationCopy:
      "Short and long stay availability, charge calculation, process follow-up, and request flow for a smoother experience.",
    aboutEyebrow: "About us",
    aboutTitle: "Spaces with purpose",
    aboutTextOne: "We guide clear, close, and value-focused real estate decisions.",
    aboutTextTwo: "Clear guidance from start to finish.",
    aboutTextThree: "Your essence. Your space. Your legacy.",
    visionEyebrow: "Vision",
    visionTitle: "Think long term",
    visionTextOne: "To be a trusted, modern real estate firm known for turning wealth decisions into lasting opportunities.",
    visionTextTwo: "We grow alongside our clients through thoughtful relationships and a forward-looking perspective.",
    missionEyebrow: "Mission",
    missionTitle: "Guide with clarity",
    missionCopy: "We make every purchase, sale, or rental easier with clear information, close guidance, and an organized process.",
    missionCopyTwo: "We want each decision to feel secure and aligned with every client's goals.",
    valuesEyebrow: "Values",
    valuesTitle: "Our principles",
    valuesCopy: "We work with transparency, closeness, and professional judgment so every relationship begins and ends with trust.",
    visionValueOne: "Trust",
    visionValueTwo: "Strategy",
    visionValueThree: "Legacy",
    valueOne: "Clarity",
    valueTwo: "Closeness",
    valueThree: "Trust",
    reviewsEyebrow: "Reviews",
    reviewsTitle: "Verified client references",
    reviewOne: "The team helped us compare areas, negotiate, and understand real costs before signing.",
    reviewTwo: "We booked a villa for a family weekend. Everything was fast, clear, and without surprises.",
    reviewThree: "I live abroad and needed precise answers. Meirah Group made it easy.",
    ownersEyebrow: "For owners",
    ownersTitle: "We sell or rent your property as your real estate agent",
    ownersCopy:
      "If you own a house, villa, apartment, land parcel, farm, or commercial space, Meirah Group can represent you with pricing strategy, photos, promotion, client filtering, showings, negotiation, and closing follow-up.",
    ownersPrimary: "I want to sell or rent",
    ownersWhatsApp: "Evaluate by WhatsApp",
    ownersSaleTitle: "Sales representation",
    ownersSaleCopy: "Price analysis, listing, qualified prospects, showings, and negotiation.",
    ownersRentTitle: "Rental management",
    ownersRentCopy: "Promotion for short- and long-term rentals, bookings, availability, and client profiling.",
    ownersLandTitle: "Land and farms",
    ownersLandCopy: "We present use potential, access, nearby services, and key investment details.",
    ownersDocsTitle: "Commercial preparation",
    ownersDocsCopy: "We organize photos, description, base documents, and selling arguments with confidence.",
    blogEyebrow: "Blog and news",
    blogTitle: "Guides to buy better",
    blogCta: "Request a custom guide",
    blogOneMeta: "Investment",
    blogOneTitle: "What to review before buying a villa in a tourism area",
    blogTwoMeta: "Financing",
    blogTwoTitle: "Down payment, rate, and cash flow: estimating your monthly payment",
    blogThreeMeta: "Legal",
    blogThreeTitle: "Basic documents to validate before reserving",
    contactEyebrow: "Let’s talk",
    contactTitle: "Tell us what you need and we will contact you",
    contactHours: "Monday to Friday 9 a.m. - 5 p.m. | Saturdays by appointment.",
    leadName: "Name",
    leadPhone: "Phone or WhatsApp",
    leadEmail: "Email (optional)",
    leadInterest: "Interest",
    leadBuy: "Buy",
    leadRent: "Rent",
    leadSell: "Sell my property",
    leadInvest: "Invest",
    leadMessage: "Message",
    leadConsent: "I agree that Meirah Group may contact me about my request.",
    leadSend: "Send request",
    adminEyebrow: "Internal mode",
    adminTitle: "Meirah Group internal panel",
    resetDemo: "Reset demo",
    adminSelect: "Edit property",
    newProperty: "New",
    deleteProperty: "Delete",
    adminName: "Name",
    adminType: "Type",
    adminOperation: "Operation",
    adminStatus: "Status",
    adminPrice: "Sale price",
    adminNight: "Nightly price",
    adminBeds: "Beds",
    adminBaths: "Baths",
    adminArea: "built sqm",
    adminLotArea: "land sqm",
    adminZone: "Area",
    adminImages: "Property images and videos",
    adminUploadLocal: "Load",
    adminUploadDrive: "Upload",
    adminUploadLink: "Link",
    adminDesc: "Description",
    saveProperty: "Save property",
    adminInsights: "Recommended next steps",
    adminReserveTitle: "Reservation calendar (admin)",
    adminReserveProperty: "Reserved property",
    adminReserveStart: "Check-in",
    adminReserveEnd: "Check-out",
    adminReserveSave: "Save booking",
    adminReserveClear: "Clear bookings",
    adminReserveEmpty: "No bookings saved for this property.",
    adminReserveSaved: "Booking saved in admin calendar.",
    adminReserveCleared: "Bookings cleared for this property.",
    backupTitle: "Local backup",
    backupCopy: "Save a copy of this browser's properties, bookings, appointments, CRM, and settings.",
    backupExport: "Export data",
    backupImport: "Restore backup",
    missingOne: "Connect a local gateway or Stripe for real charges and webhooks.",
    missingTwo: "Add CRM follow-up stages: new, qualified, showing, offer, closing.",
    missingThree: "Upload legal documents per property: title, survey, taxes, and authorizations.",
    missingFour: "Create analytics: leads, most viewed properties, and booking conversion.",
    missingFive: "Enable technical SEO with property URLs and real estate schema.",
    footerTag: "Buying, selling, and renting properties",
    footerCopy:
      "A firm that helps people find spaces aligned with their essence and build wealth with purpose.",
    footerCompany: "Company",
    footerServices: "Services",
    footerSocials: "Social media",
    footerContact: "Contact",
    footerFinancing: "Calculators",
    aiAdvisory: "ChatBOT 24/7",
    memberEyebrow: "Private access",
    memberTitle: "Updates preferences",
    memberCopy:
      "Receive alerts for new properties, availability changes, investment opportunities, and blog posts before they get lost between messages.",
    memberEmail: "Email",
    memberRole: "Profile",
    memberPartner: "Partner",
    memberInvestor: "Investor",
    memberOwner: "Owner",
    memberBuyer: "Interested buyer",
    notifyProperties: "New properties",
    notifyBlogs: "Blog and news",
    notifyUpdates: "Market updates",
    memberSubmit: "Save preferences",
    chatPlaceholder: "Write your question",
    footerReservations: "Bookings",
    footerOwners: "Sell or rent with us",
    footerManagement: "Inventory management",
    chatStatus: "Answers with business data",
    results: "properties found",
    noResults: "No properties match those filters.",
    viewDetails: "Details",
    shareProperty: "Share",
    propertyCode: "Code",
    constructionArea: "structure",
    landArea: "land",
    totalArea: "total area",
    shareTitle: "Share property",
    shareCopy: "Choose where you want to share this link.",
    shareCopyLink: "Copy link",
    shareCopied: "Link copied.",
    shareInstagramCopied: "Link copied to share on Instagram",
    shareTikTokCopied: "Link copied to share on TikTok",
    gallery: "Gallery",
    reserve: "Book",
    ask: "Ask",
    beds: "beds",
    baths: "baths",
    area: "sqm",
    perNight: "per night",
    saleStatus: "For Sale",
    rentStatus: "For Rent",
    reservedStatus: "Reserved",
    soldStatus: "Sold",
    monthlyEstimate: "Estimated monthly payment",
    financedAmount: "Financed amount",
    totalInterest: "Estimated interest",
    currentPayment: "Current payment",
    newPayment: "New payment",
    monthlySavings: "Monthly savings",
    breakEven: "Break-even point",
    maxHomePrice: "Estimated max home price",
    targetPayment: "Recommended payment",
    buyCost: "Estimated buying cost",
    rentCost: "Estimated renting cost",
    betterOption: "Suggested option",
    firstPayments: "First payments",
    modalBooking: "Stay estimate",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Guests",
    reservedDates: "Booked dates",
    availabilityHint: "Red = unavailable",
    availabilityConflict: "Those dates are already booked. Choose another range.",
    calculateStay: "Calculate stay",
    sendReservation: "Request booking",
    nights: "nights",
    cleaning: "Cleaning",
    total: "Total",
    modalPayment: "Payment plan",
    additionalComments: "Additional comments",
    months: "Months",
    annualRate: "Annual rate",
    generate: "Generate",
    contactAdvisor: "Talk to advisor",
  },
};

I18N.pt = {
  ...I18N.es,
  brandTag: "Imóveis",
  navProperties: "Imóveis",
  navAppointment: "Agende sua reunião",
  navFinancing: "Calculadoras",
  navAbout: "Sobre nós",
  navOwners: "Venda/Alugue",
  navContact: "Contato",
  heroSlogan: "Sua Essência • Seu Espaço • Seu Patrimônio",
  heroEyebrow: "Jarabacoa como base, República Dominicana como alcance",
  heroCopy:
    "Casas, villas, terrenos e propriedades de investimento com assessoria próxima, processos claros e acompanhamento real desde a primeira mensagem até a entrega das chaves.",
  heroPrimary: "Explorar imóveis",
  heroSecondary: "Quero assessoria",
  statProperties: "imóveis selecionados",
  statFollow: "assessoria",
  statLang: "idiomas",
  filtersEyebrow: "Busca inteligente",
  filtersTitle: "Encontre seu imóvel",
  filterOperation: "Operação",
  filterType: "Tipo",
  filterZone: "Zona",
  filterBeds: "Quartos",
  filterApply: "Filtrar",
  filterClear: "Limpar",
  optionSale: "Venda",
  optionRent: "Aluguel longo",
  optionNight: "Aluguel curto",
  typeHouse: "Casa",
  typeApartment: "Apartamento",
  typeLand: "Terreno",
  typeFarm: "Fazenda",
  propertiesEyebrow: "Inventário em destaque",
  propertiesTitle: "Imóveis disponíveis",
  appointmentEyebrow: "Atendimento personalizado",
  appointmentTitle: "Agende sua reunião",
  appointmentCopy:
    "Escolha o motivo, a modalidade e o horário mais conveniente. A equipe receberá todos os detalhes antes de entrar em contato.",
  appointmentTypeTitle: "O que você precisa?",
  appointmentTypeBuy: "Comprar",
  appointmentTypeSell: "Vender",
  appointmentTypeRent: "Alugar",
  appointmentTypeInvest: "Investir",
  appointmentTypeVisit: "Visitar imóvel",
  appointmentModeTitle: "Modalidade",
  appointmentModeCall: "Ligação",
  appointmentModeVideo: "Videochamada",
  appointmentModeInPerson: "Presencial",
  appointmentCalendarHint: "Os dias desativados não estão disponíveis para reuniões.",
  appointmentTimeEyebrow: "Disponibilidade",
  appointmentTimeTitle: "Selecione um horário",
  appointmentSelectDate: "Primeiro selecione uma data.",
  appointmentAdvisor: "Agente",
  appointmentAdvisorGeneral: "Equipe Meirah Group",
  appointmentAdvisorInvestment: "Assessor de investimentos",
  appointmentName: "Nome completo",
  appointmentNamePlaceholder: "Seu nome completo",
  appointmentPhone: "Telefone ou WhatsApp",
  appointmentEmail: "E-mail (opcional)",
  appointmentMessage: "Mensagem adicional",
  appointmentMessagePlaceholder: "Conte qual imóvel ou assunto deseja tratar",
  appointmentConfirm: "Solicitar reunião",
  appointmentConfirmedEyebrow: "Reunião registrada",
  appointmentConfirmedTitle: "Sua solicitação está pronta",
  appointmentSendWhatsApp: "Enviar resumo por WhatsApp",
  appointmentBooked: "Ocupado",
  appointmentNoTimes: "Não há horários disponíveis para este dia e agente.",
  appointmentChooseDateError: "Selecione uma data disponível.",
  appointmentChooseTimeError: "Selecione um dos horários disponíveis.",
  appointmentConflictError: "Esse horário acabou de ser ocupado. Escolha outro.",
  appointmentSaved: "Reunião salva. Você pode enviar o resumo pelo WhatsApp.",
  appointmentAdvisorTitle: "Selecione seu agente",
  appointmentAdvisorHint: "O calendário mostrará somente a disponibilidade real do agente escolhido.",
  appointmentNoStaff: "Não há agentes ativos com disponibilidade configurada.",
  appointmentChooseStaffError: "Selecione um agente para ver a disponibilidade",
  appointmentPrivacyTitle: "Solicitação por WhatsApp",
  appointmentPrivacyCopy: "Envie o resumo pelo WhatsApp para que a equipe receba sua solicitação.",
  appointmentScheduleTitle: "Selecione data e horário",
  appointmentDetailsTitle: "Seus dados",
  appointmentDetailsCopy: "Complete suas informações",
  appointmentSummaryTitle: "Resumo da sua reunião",
  appointmentSelectAgentPlaceholder: "Selecione um agente",
  appointmentBack: "Voltar",
  staffLogout: "Sair",
  staffAdminEyebrow: "Gestão interna",
  staffAdminTitle: "Equipe e disponibilidade",
  staffNew: "Criar usuário",
  staffName: "Nome completo",
  staffUsername: "Usuário",
  staffPassword: "Estes perfis ainda são armazenados localmente. As contas exigem Supabase Auth.",
  staffRole: "Função",
  staffRoleSuperAdmin: "Super admin",
  staffRoleAdvisor: "Agente",
  staffRoleAssistant: "Assistente",
  staffRoleEditor: "Editor",
  staffPhone: "Telefone/WhatsApp",
  staffEmail: "E-mail",
  staffAvatar: "Avatar opcional",
  staffAvatarFileMode: "Carregar arquivo",
  staffAvatarHint: "Arquivo máximo de 10 MB.",
  staffAvatarEmpty: "Sem avatar",
  staffDuration: "Duração de cada reunião",
  staffActive: "Usuário ativo",
  staffAcceptsAppointments: "Aceita reuniões públicas",
  staffAvailabilityConfigured: "Disponibilidade configurada",
  staffWeeklyTitle: "Disponibilidade semanal",
  staffWeeklyHint: "Selecione um dia, defina a jornada e marque até dois bloqueios internos.",
  staffBlockedDates: "Datas bloqueadas",
  staffBlockedDatesHint: "Use datas AAAA-MM-DD separadas por vírgulas ou linhas.",
  staffPasswordShow: "Ver",
  staffPasswordHide: "Ocultar",
  staffSave: "Salvar usuário e horário",
  staffDelete: "Excluir usuário",
  staffLoginEyebrow: "Acesso interno",
  staffLoginTitle: "Entrar",
  staffLoginCopy: "Acesso para colaboradores internos da Meirah Group.",
  staffLoginSubmit: "Entrar",
  appointmentAdminEyebrow: "Acompanhamento",
  appointmentAdminTitle: "Reuniões com agentes",
  appointmentFilterStaff: "Agente",
  appointmentFilterDate: "Data",
  appointmentFilterStatus: "Status",
  appointmentFilterMode: "Modalidade",
  appointmentStatusPending: "Pendente",
  appointmentStatusConfirmed: "Confirmada",
  appointmentStatusCancelled: "Cancelada",
  appointmentStatusCompleted: "Concluída",
  adminLeadsTitle: "Leads recentes",
  financeEyebrow: "Compre com clareza",
  financeTitle: "Calculadoras financeiras",
  mortgageTitle: "Calculadora hipotecária",
  mortgageCardCopy: "Calcule o pagamento mensal da hipoteca.",
  affordabilityTitle: "Calculadora de acessibilidade",
  affordabilityCardCopy: "Calcule o preço de casa que você pode pagar.",
  rentBuyTitle: "Alugar vs. comprar",
  rentBuyCardCopy: "Estime quando faz sentido comprar ou alugar.",
  calculate: "Calcular",
  sortLabel: "Ordenar por",
  sortFeatured: "Destaques",
  sortPriceAsc: "Menor para maior preço",
  sortPriceDesc: "Maior para menor preço",
  sortAreaAsc: "Menor para maior m²",
  sortAreaDesc: "Maior para menor m²",
  sortRecent: "Recentes",
  reservationTitle: "reserva fácil com confirmação rápida",
  reservationCopy:
    "Disponibilidade para aluguel curto e longo, cálculo de encargos, acompanhamento do processo e solicitação para uma experiência fluida.",
  aboutEyebrow: "Sobre nós",
  aboutTitle: "Espaços com propósito",
  aboutTextOne: "Guiamos decisões imobiliárias claras, próximas e focadas no seu patrimônio.",
  aboutTextTwo: "Clareza e acompanhamento do início ao fim.",
  aboutTextThree: "Sua essência. Seu espaço. Seu patrimônio.",
  visionEyebrow: "Visão",
  visionTitle: "Pensar no longo prazo",
  visionTextOne: "Ser uma imobiliária confiável e moderna, reconhecida por transformar decisões patrimoniais em oportunidades duradouras.",
  visionTextTwo: "Crescemos junto aos nossos clientes, com relações cuidadas e visão de futuro.",
  missionEyebrow: "Missão",
  missionTitle: "Guiar com clareza",
  missionCopy: "Facilitamos cada compra, venda ou aluguel com informações claras, acompanhamento próximo e um processo organizado.",
  missionCopyTwo: "Buscamos que cada decisão seja segura e esteja alinhada aos objetivos de cada cliente.",
  valuesEyebrow: "Valores",
  valuesTitle: "Nossos princípios",
  valuesCopy: "Trabalhamos com transparência, proximidade e critério profissional para que cada relação comece e termine com confiança.",
  visionValueOne: "Confiança",
  visionValueTwo: "Estratégia",
  visionValueThree: "Patrimônio",
  valueOne: "Clareza",
  valueTwo: "Proximidade",
  valueThree: "Confiança",
  ownersEyebrow: "Para proprietários",
  ownersTitle: "Vendemos ou alugamos seu imóvel como seu agente imobiliário",
  ownersPrimary: "Quero vender ou alugar",
  ownersWhatsApp: "Avaliar por WhatsApp",
  blogEyebrow: "Blog e notícias",
  blogTitle: "Guias para comprar melhor",
  contactTitle: "Conte-nos o que você procura e entraremos em contato",
  contactHours: "Segunda a sexta, 9h - 17h | Sábados com agendamento prévio.",
  leadName: "Nome",
  leadPhone: "Telefone ou WhatsApp",
  leadEmail: "E-mail (opcional)",
  leadInterest: "Interesse",
  leadBuy: "Comprar",
  leadRent: "Alugar",
  leadSell: "Vender meu imóvel",
  leadInvest: "Investir",
  leadMessage: "Mensagem",
  leadSend: "Enviar solicitação",
  adminTitle: "Painel interno Meirah Group",
  adminImages: "Imagens e vídeos do imóvel",
  adminUploadLocal: "Carregar",
  adminUploadDrive: "Subir",
  adminUploadLink: "Link",
  adminReserveTitle: "Calendário de reservas (admin)",
  adminReserveProperty: "Imóvel reservado",
  adminReserveStart: "Entrada",
  adminReserveEnd: "Saída",
  adminReserveSave: "Salvar reserva",
  adminReserveClear: "Limpar reservas",
  adminReserveEmpty: "Sem reservas registradas para este imóvel.",
  adminReserveSaved: "Reserva salva no calendário admin.",
  adminReserveCleared: "Reservas limpas para este imóvel.",
  adminArea: "m² construídos",
  adminLotArea: "m² terreno",
  footerTag: "Compra, venda e aluguel de imóveis",
  footerCopy: "Uma empresa que ajuda as pessoas a encontrar espaços alinhados com sua essência e construir patrimônio com propósito.",
  footerFinancing: "Calculadoras",
  footerReservations: "Reservas",
  footerOwners: "Venda ou alugue conosco",
  chatStatus: "Responde com dados do negócio",
  chatPlaceholder: "Escreva sua pergunta",
  results: "imóveis encontrados",
  noResults: "Não encontramos imóveis com esses filtros.",
  viewDetails: "Ver detalhes",
  shareProperty: "Compartilhar",
  propertyCode: "Código",
  shareTitle: "Compartilhar imóvel",
  shareCopy: "Escolha onde deseja compartilhar este link.",
  shareCopyLink: "Copiar link",
  shareCopied: "Link copiado.",
  shareInstagramCopied: "Link copiado para compartilhar no Instagram",
  shareTikTokCopied: "Link copiado para compartilhar no TikTok",
  reserve: "Reservar",
  ask: "Consultar",
  beds: "quartos",
  baths: "banheiros",
  constructionArea: "construção",
  landArea: "terreno",
  totalArea: "área total",
  perNight: "por noite",
  saleStatus: "À venda",
  rentStatus: "Para aluguel",
  reservedStatus: "Reservado",
  soldStatus: "Vendido",
  calculateStay: "Calcular estadia",
  reservedDates: "Datas reservadas",
  availabilityHint: "Vermelho = indisponível",
  availabilityConflict: "Essas datas já estão reservadas. Escolha outro período.",
  sendReservation: "Solicitar reserva",
  additionalComments: "Comentários adicionais",
  contactAdvisor: "Falar com assessor",
  aiAdvisory: "ChatBOT 24/7",
  memberEyebrow: "Acesso privado",
  memberTitle: "Preferências de novidades",
  memberCopy:
    "Receba alertas de novos imóveis, mudanças de disponibilidade, oportunidades de investimento e posts do blog.",
  memberEmail: "E-mail",
  memberRole: "Perfil",
  memberPartner: "Sócio",
  memberInvestor: "Investidor",
  memberOwner: "Proprietário",
  memberBuyer: "Comprador interessado",
  notifyProperties: "Novos imóveis",
  notifyBlogs: "Blog e notícias",
  notifyUpdates: "Atualizações do mercado",
  memberSubmit: "Salvar preferências",
};

// Portuguese starts from the Spanish dictionary above; these overrides keep every
// public and internal label in Portuguese instead of falling back to Spanish.
Object.assign(I18N.pt, {
  statReviews: "avaliações",
  filterMin: "Mín. USD",
  filterMax: "Máx. USD",
  filterArea: "m² mín.",
  optionAll: "Todos",
  optionAllTypes: "Todos",
  optionAllZones: "Todas",
  optionAny: "Qualquer",
  favoritesButton: "Favoritos",
  calculatorsTitle: "Calculadoras",
  refinanceTitle: "Calculadora de refinanciamento",
  refinanceCardCopy: "Compare sua parcela atual com uma nova taxa.",
  homePrice: "Preço do imóvel",
  downPayment: "Entrada",
  interestRate: "Taxa anual",
  loanYears: "Prazo em anos",
  autopayTitle: "Cobrança automática para pagamentos parcelados",
  autopayCardCopy: "Gere um calendário de pagamentos recorrentes.",
  currentBalance: "Saldo atual",
  currentRate: "Taxa atual",
  newRate: "Nova taxa",
  remainingYears: "Anos restantes",
  closingCosts: "Custos de fechamento",
  monthlyIncome: "Renda mensal",
  monthlyDebt: "Dívidas mensais",
  affordDown: "Entrada disponível",
  monthlyRent: "Aluguel mensal",
  yearsInHome: "Anos no imóvel",
  clientName: "Nome do cliente",
  paymentAmount: "Valor mensal",
  paymentDay: "Dia de cobrança",
  paymentMonths: "Quantidade de pagamentos",
  scheduleAutopay: "Gerar plano",
  reservationEyebrow: "Aluguéis e estadias",
  contactEyebrow: "Vamos conversar",
  leadConsent: "Concordo que a Meirah Group entre em contato sobre minha solicitação.",
  adminEyebrow: "Modo interno",
  adminSelect: "Editar imóvel",
  newProperty: "Novo",
  deleteProperty: "Excluir",
  adminName: "Nome",
  adminType: "Tipo",
  adminOperation: "Operação",
  adminStatus: "Status",
  adminPrice: "Preço de venda",
  adminNight: "Preço por noite",
  adminBeds: "Quartos",
  adminBaths: "Banheiros",
  adminZone: "Zona",
  adminDesc: "Descrição",
  saveProperty: "Salvar imóvel",
  resetDemo: "Restaurar demonstração",
  adminInsights: "Próximos passos recomendados",
  backupTitle: "Backup local",
  backupCopy: "Guarde uma cópia dos imóveis, reservas, reuniões, CRM e configurações deste navegador.",
  backupExport: "Exportar dados",
  backupImport: "Restaurar backup",
  missingOne: "Conecte um gateway local ou Stripe para cobranças reais e webhooks.",
  missingTwo: "Adicione etapas de CRM: novo, qualificado, visita, oferta e fechamento.",
  missingThree: "Envie documentos legais por imóvel: título, levantamento, impostos e autorizações.",
  missingFour: "Crie análises de leads, imóveis mais vistos e conversão de reservas.",
  missingFive: "Ative SEO técnico com URLs de imóveis e schema imobiliário.",
  footerCompany: "Empresa",
  footerServices: "Serviços",
  footerSocials: "Redes sociais",
  footerContact: "Contato",
  footerManagement: "Gestão de inventário",
  blogCta: "Peça um guia personalizado",
  blogOneMeta: "Investimento",
  blogOneTitle: "O que avaliar antes de comprar uma villa em uma área turística",
  blogTwoMeta: "Financiamento",
  blogTwoTitle: "Entrada, taxa e fluxo: como estimar sua parcela mensal",
  blogThreeMeta: "Jurídico",
  blogThreeTitle: "Documentos básicos para validar antes de reservar",
  ownersCopy:
    "Se você tem uma casa, villa, apartamento, terreno, fazenda ou espaço comercial, a Meirah Group pode representá-lo com estratégia de preço, fotos, divulgação, seleção de clientes, visitas, negociação e acompanhamento até o fechamento.",
  ownersSaleTitle: "Representação para venda",
  ownersSaleCopy: "Análise de preço, divulgação, clientes qualificados, visitas e negociação.",
  ownersRentTitle: "Gestão de aluguel",
  ownersRentCopy: "Divulgação para aluguéis de curto e longo prazo, reservas, disponibilidade e seleção de clientes.",
  ownersLandTitle: "Terrenos e fazendas",
  ownersLandCopy: "Apresentamos potencial de uso, acessos, serviços próximos e dados-chave de investimento.",
  ownersDocsTitle: "Preparação comercial",
  ownersDocsCopy: "Organizamos fotos, descrição, documentos básicos e argumentos para vender com confiança.",
  reviewsEyebrow: "Avaliações",
  reviewsTitle: "Referências verificadas de clientes",
  reviewOne: "A equipe nos ajudou a comparar regiões, negociar e entender os custos reais antes de assinar.",
  reviewTwo: "Reservamos uma villa para um fim de semana em família. Tudo foi rápido, claro e sem surpresas.",
  reviewThree: "Moro fora do país e precisava de alguém que respondesse com precisão. A Meirah Group facilitou tudo.",
  gallery: "Galeria",
  modalBooking: "Estimativa de estadia",
  modalPayment: "Plano de pagamentos",
  checkIn: "Entrada",
  checkOut: "Saída",
  guests: "Hóspedes",
  monthlyEstimate: "Parcela mensal estimada",
  financedAmount: "Valor financiado",
  totalInterest: "Juros estimados",
  currentPayment: "Parcela atual",
  newPayment: "Nova parcela",
  monthlySavings: "Economia mensal",
  breakEven: "Ponto de equilíbrio",
  maxHomePrice: "Preço máximo estimado",
  targetPayment: "Parcela recomendada",
  buyCost: "Custo estimado de compra",
  rentCost: "Custo estimado de aluguel",
  betterOption: "Opção sugerida",
  firstPayments: "Primeiros pagamentos",
  months: "Meses",
  annualRate: "Taxa anual",
  generate: "Gerar",
  contactAdvisor: "Falar com um assessor",
  area: "m²",
  nights: "noites",
  cleaning: "Limpeza",
  total: "Total",
});

let state = {
  lang: LANGUAGES.includes(localStorage.getItem(STORAGE.lang)) ? localStorage.getItem(STORAGE.lang) : "es",
  currency: CURRENCIES.includes(localStorage.getItem(STORAGE.currency)) ? localStorage.getItem(STORAGE.currency) : "USD",
  theme: localStorage.getItem(STORAGE.theme) === "dark" ? "dark" : "light",
  properties: loadProperties(),
  accessRoles,
  staffCategories,
  staff: loadStaff(),
  companyProfile: loadCompanyProfile(),
  session: null,
  favorites: new Set(JSON.parse(localStorage.getItem(STORAGE.favorites) || "[]")),
  showFavorites: false,
};
state.session = loadStaffSession(state.staff);

const propertyGalleryTimers = new Map();
let modalGalleryTimer = null;
let appointmentCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedAppointmentDate = "";
let selectedAppointmentTime = "";
let lastConfirmedAppointment = null;
let openAppointmentSelector = "";
let openSurfaceSelect = "";
let staffBlockedSlotsDraft = [];
let selectedStaffScheduleDay = WEEKDAY_KEYS[0];
let staffWeeklyDraft = {};
const modalFocusOrigins = new WeakMap();

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const DISABLED_FINANCE_CALCULATORS = new Set(["autopay"]);

function openAccessibleModal(modal, focusSelector = "button, [href], input, select, textarea") {
  if (!modal) return;
  if (document.activeElement instanceof HTMLElement) modalFocusOrigins.set(modal, document.activeElement);
  modal.hidden = false;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => $(focusSelector, modal)?.focus({ preventScroll: true }));
}

function closeAccessibleModal(modal) {
  if (!modal) return;
  modal.hidden = true;
  if (!$$(".modal:not([hidden])").length) document.body.classList.remove("modal-open");
  const origin = modalFocusOrigins.get(modal);
  if (origin && document.contains(origin)) requestAnimationFrame(() => origin.focus({ preventScroll: true }));
}

function trapModalFocus(event) {
  if (event.key !== "Tab") return false;
  const modal = $$(".modal:not([hidden])").at(-1);
  if (!modal) return false;
  const focusable = $$(
    "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
    modal
  ).filter((element) => !element.hidden && element.getClientRects().length);
  if (!focusable.length) return false;
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

function emptyWeeklyAvailability() {
  return Object.fromEntries(WEEKDAY_KEYS.map((day) => [day, []]));
}

function emptyStaffDayDraft() {
  return {
    active: false,
    start: "09:00",
    end: "17:00",
    blocks: [
      { start: "", end: "" },
      { start: "", end: "" },
    ],
  };
}

function emptyStaffWeeklyDraft() {
  return Object.fromEntries(WEEKDAY_KEYS.map((day) => [day, emptyStaffDayDraft()]));
}

function normalizeTimeRange(range) {
  if (!range || typeof range !== "object") return null;
  const start = /^\d{2}:\d{2}$/.test(range.start || "") ? range.start : "";
  const end = /^\d{2}:\d{2}$/.test(range.end || "") ? range.end : "";
  if (!start || !end || start >= end) return null;
  return { start, end };
}

function weekdayShortLabel(day) {
  return localized({
    es: {
      monday: "Lun",
      tuesday: "Mar",
      wednesday: "Mié",
      thursday: "Jue",
      friday: "Vie",
      saturday: "Sáb",
      sunday: "Dom",
    },
    en: {
      monday: "Mon",
      tuesday: "Tue",
      wednesday: "Wed",
      thursday: "Thu",
      friday: "Fri",
      saturday: "Sat",
      sunday: "Sun",
    },
    pt: {
      monday: "Seg",
      tuesday: "Ter",
      wednesday: "Qua",
      thursday: "Qui",
      friday: "Sex",
      saturday: "Sáb",
      sunday: "Dom",
    },
  })[day];
}

function formatStaffPhone(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 15);
  if (!digits) return "";
  if (digits.length <= 3) return `+${digits}`;
  const countryLength = digits.length > 10 ? digits.length - 10 : 1;
  const country = digits.slice(0, countryLength);
  const remaining = digits.slice(countryLength);
  const area = remaining.slice(0, 3);
  const prefix = remaining.slice(3, 6);
  const line = remaining.slice(6, 10);
  let output = `+${country}`;
  if (area) output += ` (${area}`;
  if (area.length === 3) output += ")";
  if (prefix) output += ` ${prefix}`;
  if (line) output += `-${line}`;
  return output.trim();
}

function avatarPreviewMarkup(value, name = "") {
  if (!value) {
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase();
    return `
      <span class="avatar-fallback">${escapeHtml(initials || "MG")}</span>
      <div>
        <strong>${escapeHtml(text("staffAvatarEmpty"))}</strong>
        <p>${escapeHtml(localized({
          es: "Sube una imagen para verla antes de guardar.",
          en: "Upload an image to preview it before saving.",
          pt: "Envie uma imagem para visualizá-la antes de salvar.",
        }))}</p>
      </div>
    `;
  }
  return `
    <img src="${escapeHtml(value)}" alt="${escapeHtml(name || "Avatar")}" />
    <div>
      <strong>${escapeHtml(name || "Avatar")}</strong>
      <p>${escapeHtml(localized({
        es: "Vista previa del colaborador.",
        en: "Staff preview.",
        pt: "Pré-visualização do colaborador.",
      }))}</p>
    </div>
  `;
}

function refreshStaffAvatarPreview() {
  const preview = $("#staffAvatarPreview");
  if (!preview) return;
  preview.innerHTML = avatarPreviewMarkup($("#staffAvatarInput")?.value || "", $("#staffNameInput")?.value || "");
}

function setStaffAvatarValue(value = "") {
  const normalized = String(value || "").trim();
  const hiddenInput = $("#staffAvatarInput");
  if (hiddenInput) hiddenInput.value = normalized;
  refreshStaffAvatarPreview();
}

async function resizeStaffAvatarFile(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const preview = new Image();
    preview.onload = () => resolve(preview);
    preview.onerror = reject;
    preview.src = dataUrl;
  });
  const canvas = document.createElement("canvas");
  const maxSide = 640;
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

function upgradeDefaultStaffProfiles(staff) {
  return staff.map((member) => {
    if (member.id !== "staff-diego-cueto") return member;
    const updated = { ...member };
    if (!updated.name || /^diego cueto( hawa)?$/i.test(updated.name)) updated.name = "Diego Cueto";
    if (!updated.username || /^(diego|diego cueto|diego c\. hawa)$/i.test(updated.username)) updated.username = "diego.cueto";
    if (!updated.email || /^(?:diego@meirahgroup\.com|diegocuetohawa05@hotmail\.com)$/i.test(updated.email)) {
      updated.email = "meirahgroup@gmail.com";
    }
    return normalizeStaffMember(updated);
  });
}

function normalizeAccessRole(role, index = 0) {
  const permissions = Object.fromEntries(
    STAFF_PERMISSION_DEFINITIONS.map(({ key }) => [key, role?.permissions?.[key] === true])
  );
  return {
    id: String(role?.id || `role-${Date.now()}-${index}`).replace(/[^a-z0-9_-]/gi, "-").toLowerCase(),
    name: repairMojibakeText(String(role?.name || `Rol ${index + 1}`)).trim(),
    color: /^#[0-9a-f]{6}$/i.test(role?.color || "") ? role.color : "#1e2e47",
    permissions,
  };
}

function loadAccessRoles() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.accessRoles) || "null");
    const roles = Array.isArray(saved) && saved.length ? saved : DEFAULT_ACCESS_ROLES;
    const normalized = roles.map(normalizeAccessRole);
    localStorage.setItem(STORAGE.accessRoles, JSON.stringify(normalized));
    return normalized;
  } catch {
    return structuredClone(DEFAULT_ACCESS_ROLES).map(normalizeAccessRole);
  }
}

function saveAccessRoles(roles = accessRoles) {
  accessRoles = roles.map(normalizeAccessRole);
  if (typeof state !== "undefined") state.accessRoles = accessRoles;
  localStorage.setItem(STORAGE.accessRoles, JSON.stringify(accessRoles));
}

function normalizeStaffCategory(category, index = 0) {
  return {
    id: String(category?.id || `category-${Date.now()}-${index}`).replace(/[^a-z0-9_-]/gi, "-").toLowerCase(),
    name: repairMojibakeText(String(category?.name || `Categoría ${index + 1}`)).trim(),
    color: /^#[0-9a-f]{6}$/i.test(category?.color || "") ? category.color : "#c89952",
  };
}

function loadStaffCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.staffCategories) || "null");
    const categories = Array.isArray(saved) && saved.length ? saved : DEFAULT_STAFF_CATEGORIES;
    const normalized = categories.map(normalizeStaffCategory);
    localStorage.setItem(STORAGE.staffCategories, JSON.stringify(normalized));
    return normalized;
  } catch {
    return structuredClone(DEFAULT_STAFF_CATEGORIES).map(normalizeStaffCategory);
  }
}

function saveStaffCategories(categories = staffCategories) {
  staffCategories = categories.map(normalizeStaffCategory);
  if (typeof state !== "undefined") state.staffCategories = staffCategories;
  localStorage.setItem(STORAGE.staffCategories, JSON.stringify(staffCategories));
}

function defaultStaffPermissions(role) {
  const definition = accessRoles.find((item) => item.id === role) || accessRoles[0] || DEFAULT_ACCESS_ROLES[0];
  return structuredClone(definition.permissions);
}

function normalizeStaffRole(role) {
  const legacyRoles = {
    super_admin: "ceo",
    admin: "ceo",
    agent: "advisor",
    asesor: "advisor",
    assistant: "operations",
    asistente: "operations",
    editor: "content",
  };
  const normalized = legacyRoles[role] || role;
  return accessRoles.some((item) => item.id === normalized) ? normalized : "advisor";
}

function normalizeStaffMember(member, index = 0) {
  const weekly = emptyWeeklyAvailability();
  WEEKDAY_KEYS.forEach((day) => {
    weekly[day] = (Array.isArray(member?.availability?.weekly?.[day]) ? member.availability.weekly[day] : [])
      .map(normalizeTimeRange)
      .filter(Boolean)
      .sort((a, b) => a.start.localeCompare(b.start));
  });

  const role = normalizeStaffRole(member?.role);
  const hasWeeklyAvailability = WEEKDAY_KEYS.some((day) => weekly[day].length > 0);
  const permissions = {
    ...defaultStaffPermissions(role),
    ...(member?.permissions && typeof member.permissions === "object" ? member.permissions : {}),
  };

  return {
    id: String(member?.id || `staff-${Date.now()}-${index}`),
    name: repairMojibakeText(String(member?.name || `Usuario ${index + 1}`)),
    username: String(member?.username || `usuario${index + 1}`).trim(),
    role,
    categoryId: staffCategories.some((category) => category.id === member?.categoryId)
      ? member.categoryId
      : role === "ceo"
        ? "direction"
        : role === "developer"
          ? "technology"
          : role === "content"
            ? "creative"
            : role === "operations"
              ? "operations"
              : "commercial",
    permissions,
    active: member?.active !== false,
    acceptsAppointments:
      typeof member?.acceptsAppointments === "boolean"
        ? member.acceptsAppointments
        : role === "advisor" && hasWeeklyAvailability,
    availabilityConfigured:
      typeof member?.availabilityConfigured === "boolean"
        ? member.availabilityConfigured
        : role === "advisor" && hasWeeklyAvailability,
    phone: String(member?.phone || BUSINESS_WHATSAPP).replace(/\D/g, "") || BUSINESS_WHATSAPP,
    email: String(member?.email || "").trim(),
    avatar: String(member?.avatar || "").trim(),
    availability: {
      slotDuration: [30, 45, 60, 90].includes(Number(member?.availability?.slotDuration))
        ? Number(member.availability.slotDuration)
        : 60,
      weekly,
      blockedDates: [...new Set(Array.isArray(member?.availability?.blockedDates) ? member.availability.blockedDates : [])]
        .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
        .sort(),
      blockedSlots: (Array.isArray(member?.availability?.blockedSlots) ? member.availability.blockedSlots : [])
        .map((slot) => {
          const range = normalizeTimeRange(slot);
          if (!range || !/^\d{4}-\d{2}-\d{2}$/.test(slot.date || "")) return null;
          return { date: slot.date, ...range, reason: repairMojibakeText(String(slot.reason || "")) };
        })
        .filter(Boolean),
    },
  };
}

function loadStaff() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.staff) || "null");
    const savedSeedVersion = localStorage.getItem("meirahgroup.staffSeedVersion");
    const legacyDefaultIds = ["staff-meirah-team", "staff-diego-cueto", "staff-laura-mendez"];
    const isLegacyDefault =
      Array.isArray(saved) &&
      saved.length === legacyDefaultIds.length &&
      legacyDefaultIds.every((id) => saved.some((member) => member?.id === id));
    const source =
      savedSeedVersion === STAFF_SEED_VERSION && Array.isArray(saved) && saved.length && !isLegacyDefault
        ? saved
        : structuredClone(DEFAULT_STAFF);
    const staff = upgradeDefaultStaffProfiles(source.map(normalizeStaffMember));
    localStorage.setItem(STORAGE.staff, JSON.stringify(staff));
    localStorage.setItem("meirahgroup.staffSeedVersion", STAFF_SEED_VERSION);
    return staff;
  } catch {
    const staff = upgradeDefaultStaffProfiles(structuredClone(DEFAULT_STAFF).map(normalizeStaffMember));
    localStorage.setItem(STORAGE.staff, JSON.stringify(staff));
    localStorage.setItem("meirahgroup.staffSeedVersion", STAFF_SEED_VERSION);
    return staff;
  }
}

function saveStaff(staff = state.staff) {
  state.staff = upgradeDefaultStaffProfiles(staff.map(normalizeStaffMember));
  localStorage.setItem(STORAGE.staff, JSON.stringify(state.staff));
}

function loadCompanyProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.companyProfile) || "{}");
    return { ...DEFAULT_COMPANY_PROFILE, ...(saved && typeof saved === "object" ? saved : {}) };
  } catch {
    return { ...DEFAULT_COMPANY_PROFILE };
  }
}

function saveCompanyProfile(profile) {
  state.companyProfile = { ...DEFAULT_COMPANY_PROFILE, ...profile };
  localStorage.setItem(STORAGE.companyProfile, JSON.stringify(state.companyProfile));
}

function loadStaffSession(staff = []) {
  try {
    localStorage.removeItem(STORAGE.session);
    const session = JSON.parse(sessionStorage.getItem(STORAGE.session) || "null");
    if (!session?.staffId) return null;
    const member = staff.find((item) => item.id === session.staffId && item.active);
    return member ? { staffId: member.id, createdAt: session.createdAt || new Date().toISOString() } : null;
  } catch {
    return null;
  }
}

function saveStaffSession(member) {
  state.session = member ? { staffId: member.id, createdAt: new Date().toISOString() } : null;
  localStorage.removeItem(STORAGE.session);
  if (state.session) sessionStorage.setItem(STORAGE.session, JSON.stringify(state.session));
  else sessionStorage.removeItem(STORAGE.session);
}

function normalizeSupabaseStaff(profile, directory, fallback = {}) {
  return normalizeStaffMember({
    ...fallback,
    id: profile.id,
    name: profile.full_name,
    username: fallback.username || String(profile.email || "").split("@")[0],
    email: profile.email,
    role: profile.role,
    categoryId: profile.category_id,
    permissions: profile.permissions || {},
    active: profile.active === true,
    mustChangePassword: profile.must_change_password === true,
    avatar: directory?.avatar_url || fallback.avatar || "",
    acceptsAppointments: directory?.accepts_appointments === true,
    availabilityConfigured: directory?.availability_configured === true,
    availability: directory?.availability || fallback.availability || {},
  });
}

async function restoreSupabaseStaffSession() {
  const client = window.meirahSupabase;
  if (!client) {
    state.session = null;
    return;
  }
  try {
    const { data: { session } = {} } = await client.auth.getSession();
    if (!session?.user?.id) {
      state.session = null;
      sessionStorage.removeItem(STORAGE.session);
      return;
    }
    const { data: profile, error } = await client
      .from("staff_profiles")
      .select("id,full_name,email,role,category_id,permissions,active,must_change_password,phone")
      .eq("id", session.user.id)
      .maybeSingle();
    if (error || !profile?.active) {
      await client.auth.signOut({ scope: "local" });
      state.session = null;
      sessionStorage.removeItem(STORAGE.session);
      return;
    }
    let authenticatedProfile = profile;
    const authenticatedEmail = String(session.user.email || "").trim().toLowerCase();
    if (authenticatedEmail && authenticatedEmail !== String(profile.email || "").trim().toLowerCase()) {
      const { data: updatedProfile, error: profileUpdateError } = await client
        .from("staff_profiles")
        .update({ email: authenticatedEmail })
        .eq("id", profile.id)
        .select("id,full_name,email,role,category_id,permissions,active,must_change_password,phone")
        .maybeSingle();
      if (profileUpdateError || !updatedProfile) {
        console.error("Staff profile email sync failed", profileUpdateError);
      } else {
        authenticatedProfile = updatedProfile;
      }
    }
    const fallback = state.staff.find((item) => item.email.toLowerCase() === String(profile.email).toLowerCase()) || {};
    const { data: directory } = await client
      .from("staff_directory")
      .select("avatar_url,accepts_appointments,availability_configured,availability")
      .eq("id", authenticatedProfile.id)
      .maybeSingle();
    const member = normalizeSupabaseStaff(authenticatedProfile, directory, fallback);
    state.staff = [...state.staff.filter((item) => item.id !== member.id && item.email.toLowerCase() !== member.email.toLowerCase()), member];
    state.session = { staffId: member.id, createdAt: new Date().toISOString() };
    sessionStorage.setItem(STORAGE.session, JSON.stringify(state.session));
  } catch (error) {
    console.error("Staff session restore failed", error);
    state.session = null;
  }
}

function currentStaffMember() {
  return state.staff.find((member) => member.id === state.session?.staffId && member.active) || null;
}

function hasStaffRole(...roles) {
  return roles.includes(currentStaffMember()?.role);
}

function hasStaffPermission(permission) {
  const member = currentStaffMember();
  if (!member) return false;
  const role = state.accessRoles.find((item) => item.id === member.role);
  return role ? role.permissions?.[permission] === true : member.permissions?.[permission] === true;
}

function isManagementRole(member = currentStaffMember()) {
  if (!member) return false;
  const role = state.accessRoles.find((item) => item.id === member.role);
  return role?.permissions?.manageStaff === true;
}

function propertyCodeNumber(value) {
  const numeric = Number.parseInt(String(value || "").replace(/\D/g, ""), 10);
  return Number.isInteger(numeric) && numeric > 0 ? numeric : 0;
}

function formatPropertyCode(value) {
  return String(Math.max(0, propertyCodeNumber(value))).padStart(PROPERTY_CODE_WIDTH, "0");
}

function slugifyPropertyTitle(value) {
  return String(value || "propiedad")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ñ/gi, (letter) => (letter === "Ñ" ? "N" : "n"))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "propiedad";
}

function createPropertySlug(title, code) {
  return `${slugifyPropertyTitle(title)}-${formatPropertyCode(code)}`;
}

function storedPropertyCodeCounter() {
  return propertyCodeNumber(localStorage.getItem(STORAGE.propertyCodeCounter));
}

function syncPropertyCodeCounter(value) {
  const nextValue = Math.max(storedPropertyCodeCounter(), propertyCodeNumber(value));
  localStorage.setItem(STORAGE.propertyCodeCounter, String(nextValue));
  return nextValue;
}

function allocatePropertyCode() {
  const existingMaximum = Math.max(0, ...(state?.properties || []).map((property) => propertyCodeNumber(property.code)));
  const nextValue = Math.max(storedPropertyCodeCounter(), existingMaximum) + 1;
  syncPropertyCodeCounter(nextValue);
  return formatPropertyCode(nextValue);
}

function loadProperties() {
  const localDemoMode = ["localhost", "127.0.0.1"].includes(window.location.hostname) || window.location.protocol === "file:";
  if (!localDemoMode) return [];
  const saved = localStorage.getItem(STORAGE.properties);
  if (!saved) {
    const properties = normalizeProperties(structuredClone(BASE_PROPERTIES));
    localStorage.setItem(STORAGE.properties, JSON.stringify(properties));
    return properties;
  }

  try {
    const parsed = JSON.parse(saved);
    const properties = Array.isArray(parsed)
      ? normalizeProperties(parsed)
      : normalizeProperties(structuredClone(BASE_PROPERTIES));
    localStorage.setItem(STORAGE.properties, JSON.stringify(properties));
    return properties;
  } catch {
    const properties = normalizeProperties(structuredClone(BASE_PROPERTIES));
    localStorage.setItem(STORAGE.properties, JSON.stringify(properties));
    return properties;
  }
}

function repairMojibakeText(value) {
  if (typeof value !== "string" || !/(?:Ã.|Â)/.test(value)) return value;
  try {
    const bytes = Uint8Array.from(value, (character) => character.charCodeAt(0) & 255);
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return value;
  }
}

function normalizePropertyType(type) {
  const normalized = repairMojibakeText(String(type || "")).trim();
  if (normalized === "Solar") return "Terreno";
  return normalized || "Casa";
}

function isValidCoordinate(value) {
  return Number.isFinite(Number(value));
}

function legacyCoordsToLatLng(coords = {}) {
  const x = Number(coords.x);
  const y = Number(coords.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return {
    lat: JARABACOA_CENTER.lat + (50 - y) * 0.001,
    lng: JARABACOA_CENTER.lng + (x - 50) * 0.0012,
  };
}

function fallbackPropertyCoordinates(property, index = 0) {
  if (DEFAULT_PROPERTY_COORDS[property.id]) return DEFAULT_PROPERTY_COORDS[property.id];
  const fromLegacyCoords = legacyCoordsToLatLng(property.coords);
  if (fromLegacyCoords) return fromLegacyCoords;
  const angle = index * 1.7;
  return {
    lat: JARABACOA_CENTER.lat + Math.sin(angle) * 0.018,
    lng: JARABACOA_CENTER.lng + Math.cos(angle) * 0.018,
  };
}

function normalizeProperties(list) {
  const usedCodes = new Set();
  let nextCode = Math.max(
    storedPropertyCodeCounter(),
    ...list.map((property) => propertyCodeNumber(property.code))
  );

  return list.map((property, index) => {
    let codeNumber = propertyCodeNumber(property.code);
    if (!codeNumber || usedCodes.has(codeNumber)) {
      do {
        nextCode += 1;
      } while (usedCodes.has(nextCode));
      codeNumber = nextCode;
    }
    usedCodes.add(codeNumber);
    nextCode = Math.max(nextCode, codeNumber);
    const code = formatPropertyCode(codeNumber);
    const normalizedMedia = (Array.isArray(property.images) ? property.images : [])
      .map(normalizeMediaItem)
      .filter(Boolean)
      .map((item) => item.src);
    const fallbackCoords = fallbackPropertyCoordinates(property, index);
    const isRemoteRecord = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(property.id || ""));
    const normalized = {
      ...property,
      code,
      slug: property.slug || createPropertySlug(property.title, code),
      title: repairMojibakeText(property.title),
      titleEn: repairMojibakeText(property.titleEn),
      type: normalizePropertyType(property.type),
      zone: repairMojibakeText(property.zone),
      description: repairMojibakeText(property.description),
      descriptionEn: repairMojibakeText(property.descriptionEn),
      area: Number(property.area) || 0,
      lot: Number(property.lot) || 0,
      lat: isValidCoordinate(property.lat) ? Number(property.lat) : isRemoteRecord ? null : fallbackCoords.lat,
      lng: isValidCoordinate(property.lng) ? Number(property.lng) : isRemoteRecord ? null : fallbackCoords.lng,
      images: normalizedMedia.length ? normalizedMedia : [DEFAULT_IMAGE],
    };
    syncPropertyCodeCounter(codeNumber);
    return normalized;
  });
}

async function hydratePublishedInventory() {
  const client = window.meirahSupabase;
  if (!client) return;
  try {
    const { data, error } = await client
      .from("properties")
      .select("*,property_offers(*),property_media(*)")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (error) throw error;
    if (!Array.isArray(data) || !data.length) return;

    const remote = data.map((row) => {
      const offers = (row.property_offers || []).filter((offer) => offer.status === "available");
      const sale = offers.find((offer) => offer.operation === "sale");
      const monthly = offers.find((offer) => offer.operation === "rent_month");
      const nightly = offers.find((offer) => offer.operation === "rent_night");
      const media = [...(row.property_media || [])]
        .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
        .map((item) => ({
          type: item.media_type,
          src: item.source_url || client.storage.from("property-media").getPublicUrl(item.storage_path).data.publicUrl,
          alt: item.alt_text || row.title,
          isCover: item.is_cover,
        }));
      const operations = [sale ? "sale" : "", monthly || nightly ? "rent" : ""].filter(Boolean);
      const primaryOffer = sale || monthly || nightly;
      return {
        id: row.id,
        code: row.code,
        slug: row.slug,
        title: row.title,
        titleEn: row.title_en,
        description: row.description,
        descriptionEn: row.description_en,
        zone: row.zone,
        type: row.property_type,
        beds: row.beds,
        baths: row.baths,
        maxGuests: row.max_guests,
        parkingSpaces: row.parking_spaces,
        amenities: Array.isArray(row.amenities) ? row.amenities : [],
        area: row.built_area,
        lot: row.land_area,
        lat: row.latitude,
        lng: row.longitude,
        featured: false,
        operations,
        status: sale ? "sale" : "rent",
        price: Number(sale?.amount || monthly?.amount || 0),
        rentMonth: Number(monthly?.amount || 0),
        rentNight: Number(nightly?.amount || 0),
        currency: primaryOffer?.currency || "USD",
        images: media.length ? media : [DEFAULT_IMAGE],
      };
    });
    state.properties = normalizeProperties(remote);
    populateZoneOptions();
    renderProperties();
    renderReservationPreview();
    handlePropertyRoute();
  } catch (error) {
    console.error("Published inventory could not be loaded from Supabase", error);
  }
}

async function hydrateAdminInventory() {
  const client=window.meirahSupabase;
  if(!client||detectPageMode()!=="admin")return;
  const {data,error}=await client.from("properties").select("*,property_offers(*),property_media(*)").order("created_at",{ascending:false});
  if(error)throw error;
  state.properties=normalizeProperties((data||[]).map(row=>{
    const offers=row.property_offers||[], sale=offers.find(x=>x.operation==="sale"), monthly=offers.find(x=>x.operation==="rent_month"), nightly=offers.find(x=>x.operation==="rent_night");
    const media=[...(row.property_media||[])].sort((a,b)=>Number(a.sort_order)-Number(b.sort_order)).map(x=>x.source_url||client.storage.from("property-media").getPublicUrl(x.storage_path).data.publicUrl);
    const primary=sale||monthly||nightly;
    return {id:row.id,code:row.code,slug:row.slug,title:row.title,titleEn:row.title_en,description:row.description,descriptionEn:row.description_en,zone:row.zone,type:row.property_type,beds:row.beds||0,baths:Number(row.baths||0),maxGuests:row.max_guests,parkingSpaces:row.parking_spaces,amenities:Array.isArray(row.amenities)?row.amenities:[],area:Number(row.built_area||row.land_area||0),lot:Number(row.land_area||0),lat:row.latitude,lng:row.longitude,featured:false,operations:[sale?"sale":"",monthly||nightly?"rent":""].filter(Boolean),status:primary?.status==="reserved"?"reserved":primary?.status==="closed"?"sold":sale?"sale":"rent",price:Number(sale?.amount||monthly?.amount||0),rentMonth:Number(monthly?.amount||0),rentNight:Number(nightly?.amount||0),currency:primary?.currency||"USD",images:media,published:row.published===true,nightOnly:Boolean(nightly&&!monthly)};
  }));
  populateZoneOptions();renderProperties();renderReservationPreview();setupAdmin();
}

async function persistAdminPropertyToSupabase(property) {
  const client=window.meirahSupabase;if(!client)throw new Error("Supabase no está conectado.");
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const propertyId=uuid.test(property.id)?property.id:crypto.randomUUID();
  const previous=await client.from("property_media").select("storage_path,source_url").eq("property_id",propertyId);
  if(previous.error)throw previous.error;
  const uploaded=[];
  try {
    const mediaRows=[],persistedSources=[];
    for(const [sortOrder,source] of getAdminImages().entries()){
      const file=adminPendingMediaFiles.get(source);let storagePath,sourceUrl=null;
      if(file){
        const suffix=String(file.name||"media").split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"bin";
        storagePath=`${propertyId}/${crypto.randomUUID()}.${suffix}`;
        const result=await client.storage.from("property-media").upload(storagePath,file,{cacheControl:"31536000",contentType:file.type,upsert:false});
        if(result.error)throw result.error;uploaded.push(storagePath);
      } else {
        const marker="/storage/v1/object/public/property-media/",at=source.indexOf(marker);
        if(at>=0)storagePath=decodeURIComponent(source.slice(at+marker.length).split("?")[0]);
        else {sourceUrl=source;storagePath=`external/${crypto.randomUUID()}`;}
      }
      mediaRows.push({property_id:propertyId,storage_path:storagePath,source_url:sourceUrl,media_type:file?.type.startsWith("video/")||isVideoSource(source)?"video":"image",sort_order:sortOrder,alt_text:property.title,is_cover:sortOrder===0});
      persistedSources.push(sourceUrl || client.storage.from("property-media").getPublicUrl(storagePath).data.publicUrl);
    }
    const row={id:propertyId,code:property.code,slug:property.slug,title:property.title,title_en:property.titleEn||property.title,description:property.description||"",description_en:property.descriptionEn||property.description||"",zone:property.zone,property_type:property.type,beds:Number(property.beds)||0,baths:Number(property.baths)||0,built_area:property.type==="Terreno"?null:Number(property.area)||null,land_area:Number(property.lot)||null,max_guests:Number(property.maxGuests)||null,parking_spaces:Number(property.parkingSpaces)||null,amenities:Array.isArray(property.amenities)?property.amenities:[],latitude:isValidCoordinate(property.lat)?Number(property.lat):null,longitude:isValidCoordinate(property.lng)?Number(property.lng):null,published:property.published===true,updated_at:new Date().toISOString()};
    const saved=await client.from("properties").upsert(row).select("id").single();if(saved.error)throw saved.error;
    const status=property.status==="reserved"?"reserved":property.status==="sold"?"closed":"available",offers=[];
    if(property.operations.includes("sale")&&Number(property.price)>0)offers.push({property_id:propertyId,operation:"sale",currency:property.currency||"USD",amount:Number(property.price),status});
    if(property.operations.includes("rent")&&Number(property.rentMonth)>0&&!property.nightOnly)offers.push({property_id:propertyId,operation:"rent_month",currency:property.currency||"USD",amount:Number(property.rentMonth),status});
    if(property.operations.includes("rent")&&Number(property.rentNight)>0)offers.push({property_id:propertyId,operation:"rent_night",currency:property.currency||"USD",amount:Number(property.rentNight),status});
    if(property.published&&!offers.length)throw new Error("Agrega un precio válido antes de publicar.");
    const oldOffers=await client.from("property_offers").delete().eq("property_id",propertyId);if(oldOffers.error)throw oldOffers.error;
    if(offers.length){const inserted=await client.from("property_offers").insert(offers);if(inserted.error)throw inserted.error;}
    const oldMedia=await client.from("property_media").delete().eq("property_id",propertyId);if(oldMedia.error)throw oldMedia.error;
    if(mediaRows.length){const inserted=await client.from("property_media").insert(mediaRows);if(inserted.error)throw inserted.error;}
    const oldPaths=(previous.data||[]).map(x=>x.storage_path).filter(x=>x&&!x.startsWith("external/"));
    if(oldPaths.length){const cleanup=await client.storage.from("property-media").remove(oldPaths);if(cleanup.error)console.warn("Old media cleanup failed",cleanup.error);}
    adminPendingMediaFiles.clear();return {...property,id:propertyId,images:persistedSources};
  } catch(error){if(uploaded.length)await client.storage.from("property-media").remove(uploaded);throw error;}
}

async function deleteAdminPropertyFromSupabase(propertyId) {
  const client=window.meirahSupabase,media=await client.from("property_media").select("storage_path").eq("property_id",propertyId);
  if(media.error)throw media.error;
  const deleted=await client.from("properties").delete().eq("id",propertyId);if(deleted.error)throw deleted.error;
  const paths=(media.data||[]).map(x=>x.storage_path).filter(x=>x&&!x.startsWith("external/"));
  if(paths.length)await client.storage.from("property-media").remove(paths);
}

function saveProperties() {
  state.properties=normalizeProperties(state.properties);
  localStorage.setItem(STORAGE.properties,JSON.stringify(state.properties));
}

function saveFavorites() {
  localStorage.setItem(STORAGE.favorites, JSON.stringify([...state.favorites]));
}

function text(key) {
  return I18N[state.lang]?.[key] || I18N.es[key] || key;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function propertyRouteBase() {
  const pathname = window.location.pathname || "/";
  const routeIndex = pathname.indexOf(PROPERTY_ROUTE_PREFIX);
  if (routeIndex >= 0) return pathname.slice(0, routeIndex).replace(/\/$/, "");
  if (/\/[^/]+\.[a-z0-9]+$/i.test(pathname)) return pathname.replace(/\/[^/]+$/, "").replace(/\/$/, "");
  return pathname.replace(/\/$/, "");
}

function detectPageMode() {
  const pathname = (window.location.pathname || "").toLowerCase();
  if (pathname.includes(PROPERTY_ROUTE_PREFIX) || pathname.endsWith("/propiedades.html")) return "properties";
  if (pathname.endsWith("/calculadoras.html")) return "calculators";
  if (pathname.endsWith("/contacto.html")) return "contact";
  if (pathname.endsWith("/admin.html")) return "admin";
  return document.body.dataset.pageMode || "home";
}

function homePagePath() {
  if (window.location.protocol === "file:") return "index.html";
  const pathname = window.location.pathname || "/";
  if (pathname.includes(PROPERTY_ROUTE_PREFIX)) {
    const base = propertyRouteBase();
    return base ? `${base}/` : "/";
  }
  if (pathname.toLowerCase().match(/\/(propiedades|calculadoras|contacto|admin)\.html$/i)) {
    return pathname.replace(/(propiedades|calculadoras|contacto|admin)\.html$/i, "");
  }
  return pathname.toLowerCase().endsWith("/index.html") ? pathname.replace(/index\.html$/i, "") : pathname || "/";
}

function propertiesPagePath() {
  if (window.location.protocol === "file:") return "propiedades.html";
  const base = propertyRouteBase();
  return `${base || ""}/propiedades.html`.replace(/\/{2,}/g, "/");
}

function calculatorsPagePath() {
  if (window.location.protocol === "file:") return "calculadoras.html";
  const base = propertyRouteBase();
  return `${base || ""}/calculadoras.html`.replace(/\/{2,}/g, "/");
}

function contactPagePath() {
  if (window.location.protocol === "file:") return "contacto.html";
  const base = propertyRouteBase();
  return `${base || ""}/contacto.html`.replace(/\/{2,}/g, "/");
}

function adminPagePath() {
  if (window.location.protocol === "file:") return "admin.html";
  const base = propertyRouteBase();
  return `${base || ""}/admin.html`.replace(/\/{2,}/g, "/");
}

function pageLink(targetPage, hash = "") {
  const base = {
    home: homePagePath(),
    properties: propertiesPagePath(),
    calculators: calculatorsPagePath(),
    contact: contactPagePath(),
    admin: adminPagePath(),
  }[targetPage] || homePagePath();
  return hash ? `${base}${hash}` : base;
}

function propertyRoutePath(property) {
  return `${propertyRouteBase()}${PROPERTY_ROUTE_PREFIX}${property.slug}`.replace(/\/{2,}/g, "/");
}

function propertyShareUrl(property) {
  if (/^https?:$/.test(window.location.protocol)) {
    return new URL(propertyRoutePath(property), window.location.origin).href;
  }
  const base = window.location.href.split(/[?#]/)[0];
  return `${base}#propiedad=${encodeURIComponent(property.slug)}`;
}

function propertyFromCurrentRoute() {
  const routeMatch = window.location.pathname.match(/\/propiedades\/([^/?#]+)/i);
  const hashMatch = window.location.hash.match(/^#propiedad=([^&]+)/i);
  const slug = routeMatch?.[1] || (hashMatch?.[1] ? decodeURIComponent(hashMatch[1]) : "");
  return slug ? state.properties.find((property) => property.slug === slug) : null;
}

function propertyShareText(property) {
  const price = propertyPriceLabel(property);
  return [
    getTitle(property),
    `${text("propertyCode")}: ${property.code}`,
    `${localized({ es: "Ubicación", en: "Location", pt: "Localização" })}: ${property.zone}`,
    `${localized({ es: "Precio", en: "Price", pt: "Preço" })}: ${price}`,
    propertyShareUrl(property),
  ].join("\n");
}

async function copyTextToClipboard(value) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function openShareFallback(property) {
  const modal = $("#shareModal");
  modal.dataset.propertyId = property.id;
  $("#shareModalProperty").innerHTML = `
    <strong>${escapeHtml(getTitle(property))}</strong>
    <span>${text("propertyCode")} ${escapeHtml(property.code)} · ${escapeHtml(property.zone)}</span>
  `;
  openAccessibleModal(modal, "[data-close-share]");
  if (window.lucide) window.lucide.createIcons();
}

function closeShareFallback() {
  const modal = $("#shareModal");
  modal.dataset.propertyId = "";
  closeAccessibleModal(modal);
}

async function shareProperty(property) {
  const url = propertyShareUrl(property);
  const shareData = { title: `${getTitle(property)} · ${property.code}`, text: propertyShareText(property), url };
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  openShareFallback(property);
}

async function handleShareChannel(channel, property) {
  const url = propertyShareUrl(property);
  const shareText = propertyShareText(property);
  if (channel === "whatsapp") {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
    return;
  }
  if (channel === "facebook") {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
    return;
  }
  if (channel === "x") {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
    return;
  }
  await copyTextToClipboard(url);
  const message = channel === "instagram"
    ? text("shareInstagramCopied")
    : channel === "tiktok"
      ? text("shareTikTokCopied")
      : text("shareCopied");
  showToast(message);
}

function isVideoSource(source = "") {
  if (typeof source !== "string") return false;
  const value = source.trim().toLowerCase();
  return value.startsWith("data:video/") || VIDEO_SOURCE_PATTERN.test(value);
}

function normalizeMediaItem(entry) {
  if (!entry) return null;
  if (typeof entry === "string") {
    const source = repairMojibakeText(entry).trim();
    if (!source) return null;
    return { type: isVideoSource(source) ? "video" : "image", src: source };
  }

  if (typeof entry === "object") {
    const source = repairMojibakeText(String(entry.src || entry.url || "")).trim();
    if (!source) return null;
    const forcedType = entry.type === "video" || entry.type === "image" ? entry.type : null;
    return { type: forcedType || (isVideoSource(source) ? "video" : "image"), src: source };
  }

  return null;
}

function getPropertyMediaItems(property) {
  const rawItems = Array.isArray(property?.images) ? property.images : [];
  const normalized = rawItems.map(normalizeMediaItem).filter(Boolean);
  return normalized.length ? normalized : [{ type: "image", src: DEFAULT_IMAGE }];
}

function getPropertyImageSources(property) {
  return getPropertyMediaItems(property)
    .filter((item) => item.type === "image")
    .map((item) => item.src);
}

function getPropertyCoverImage(property) {
  const images = getPropertyImageSources(property);
  return images[0] || DEFAULT_IMAGE;
}

function formatCurrency(value) {
  const currency = CURRENCIES.includes(state.currency) ? state.currency : "USD";
  const converted = (Number(value) || 0) * CURRENCY_RATES[currency];
  const symbol = CURRENCY_SYMBOLS[currency] || "$";
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(converted);
  return `${currency} ${symbol}${formatted}`;
}

function formatNumber(value, decimals = 0) {
  const number = Number(value) || 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(number);
}

function parseNumericInput(value) {
  const sanitized = String(value ?? "").replace(/,/g, "").trim();
  const number = Number(sanitized);
  return Number.isFinite(number) ? number : 0;
}

function setupFormattedNumericInputs() {
  $$("input[data-format-number]").forEach((input) => {
    input.addEventListener("focus", () => {
      const current = parseNumericInput(input.value);
      if (input.value.trim() === "") return;
      input.value = String(current);
    });

    input.addEventListener("blur", () => {
      if (input.value.trim() === "") return;
      const current = parseNumericInput(input.value);
      input.value = formatNumber(current, 0);
    });

    if (input.value.trim() !== "") {
      input.value = formatNumber(parseNumericInput(input.value), 0);
    }
  });
}

function formatSpecValue(value) {
  const number = Number(value) || 0;
  return Number.isInteger(number) ? formatNumber(number, 0) : formatNumber(number, 1);
}

function getPropertyTotalArea(property) {
  return Number(property?.lot) || Number(property?.area) || 0;
}

function renderModalPropertySpecs(property) {
  const specs = [];
  const isTerrain = normalizePropertyType(property.type) === "Terreno";
  const totalArea = getPropertyTotalArea(property);
  const structureArea = Number(property.area) || 0;

  if ((Number(property.beds) || 0) > 0) {
    specs.push({
      value: formatSpecValue(property.beds),
      label: text("beds"),
      icon: "bed-double",
    });
  }

  if ((Number(property.baths) || 0) > 0) {
    specs.push({
      value: formatSpecValue(property.baths),
      label: text("baths"),
      icon: "bath",
    });
  }

  if (totalArea > 0) {
    specs.push({
      value: `${formatSpecValue(totalArea)} m²`,
      label: text("landArea"),
      icon: "map",
    });
  }

  if (!isTerrain && structureArea > 0) {
    specs.push({
      value: `${formatSpecValue(structureArea)} m²`,
      label: text("constructionArea"),
      icon: "building-2",
    });
  }

  const detailedSpecs = specs.map((spec, index) => {
    const shouldSpanFull = isTerrain && specs.length === 1;
    const classes = shouldSpanFull ? " property-spec-full" : "";
    return `
      <span class="${classes.trim()}">
        <strong>${escapeHtml(spec.value)}</strong>
        <small class="property-spec-icon" title="${escapeHtml(spec.label)}" aria-label="${escapeHtml(spec.label)}">
          <i data-lucide="${escapeHtml(spec.icon || "dot")}"></i>
        </small>
      </span>
    `;
  });

  return detailedSpecs
    .map(
      (markup) => markup
    )
    .join("");
}

function toUsd(value) {
  const currency = CURRENCIES.includes(state.currency) ? state.currency : "USD";
  const normalized = typeof value === "string" ? value.replace(/[^0-9.-]/g, "") : value;
  return (Number(normalized) || 0) / CURRENCY_RATES[currency];
}

function formatDate(date) {
  const locales = {
    es: "es-DO",
    en: "en-US",
    pt: "pt-BR",
  };
  return new Intl.DateTimeFormat(locales[state.lang] || "es-DO", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function setBookingDateConstraints(form) {
  if (!form) return;
  const checkInInput = $("input[name='checkIn']", form);
  const checkOutInput = $("input[name='checkOut']", form);
  if (!checkInInput || !checkOutInput) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = formatDateInput(today);
  checkInInput.min = todayIso;
  if (!checkInInput.value || checkInInput.value < todayIso) {
    checkInInput.value = todayIso;
  }

  const checkInDate = parseDateOnly(checkInInput.value) || today;
  const nextDay = new Date(checkInDate);
  nextDay.setDate(nextDay.getDate() + 1);
  const minCheckOut = formatDateInput(nextDay);
  checkOutInput.min = minCheckOut;
  if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
    checkOutInput.value = minCheckOut;
  }
}

function getTitle(property) {
  return state.lang === "en" ? property.titleEn || property.title : property.title;
}

function getDescription(property) {
  return state.lang === "en" ? property.descriptionEn || property.description : property.description;
}

function statusLabel(status) {
  const labels = {
    sale: text("saleStatus"),
    rent: text("rentStatus"),
    reserved: text("reservedStatus"),
    sold: text("soldStatus"),
  };
  return labels[status] || status;
}

function typeLabel(type) {
  const normalizedType = normalizePropertyType(type);
  if (state.lang === "en") {
    return {
      Casa: "House",
      Apartamento: "Apartment",
      Terreno: "Land",
      Finca: "Farm",
      Villa: "Villa",
    }[normalizedType] || normalizedType;
  }
  if (state.lang === "pt") {
    return {
      Casa: "Casa",
      Apartamento: "Apartamento",
      Terreno: "Terreno",
      Finca: "Fazenda",
      Villa: "Villa",
    }[normalizedType] || normalizedType;
  }
  return normalizedType;
}

function shouldShowReservation(property) {
  return property.operations.includes("rent") && property.rentNight > 0 && !["reserved", "sold"].includes(property.status);
}

function primaryPrice(property, operation = $("#filterOperation")?.value || "all") {
  if (operation === "night") return property.rentNight || 0;
  if (operation === "rent") return property.rentMonth || 0;
  if (property.operations.includes("sale") && property.price) return property.price;
  return property.rentNight || property.rentMonth || 0;
}

function propertyPriceLabel(property) {
  const operation = $("#filterOperation")?.value || "all";
  const period = operation === "rent" || (operation !== "night" && !property.price && !property.rentNight) ? localized({es:" / mes",en:" / month",pt:" / mês"}) : operation === "night" || !property.price ? localized({es:" / noche",en:" / night",pt:" / noite"}) : "";
  return formatCurrency(primaryPrice(property)) + period;
}

function propertySortArea(property) {
  return getPropertyTotalArea(property);
}

function propertyRecentValue(property) {
  const codeValue = Number.parseInt(String(property?.code || "").replace(/\D/g, ""), 10);
  if (Number.isFinite(codeValue) && codeValue > 0) return codeValue;
  const createdAtValue = Date.parse(property?.createdAt || "");
  if (Number.isFinite(createdAtValue)) return createdAtValue;
  return 0;
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  $$("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (I18N[state.lang]?.[key] || I18N.es[key]) node.textContent = text(key);
  });
  $$("[data-i18n-placeholder]").forEach((node) => {
    const key = node.dataset.i18nPlaceholder;
    if (I18N[state.lang]?.[key] || I18N.es[key]) node.placeholder = text(key);
  });
  $("#languageToggleValue").textContent = state.lang.toUpperCase();
  $("#languageToggle").setAttribute("aria-label", `${text("brandTag")} - ES, EN, PT`);
  $("#chatInput").placeholder = text("chatPlaceholder");
  applyDocumentLanguageMetadata();
  applyAccessibilityTranslations();
  syncHeaderSelectStates();
  applyCurrencyLabels();
  setupSurfaceSelects();
  if (window.lucide) window.lucide.createIcons();
}

function applyDocumentLanguageMetadata() {
  const pageMode = document.body.dataset.pageMode || "home";
  const metadata = localized({
    es: {
      home: ["Meirah Group | Bienes Raíces en República Dominicana", "Meirah Group: propiedades, asesoría inmobiliaria y oportunidades de inversión en República Dominicana."],
      properties: ["Propiedades | Meirah Group", "Explora propiedades seleccionadas por Meirah Group para comprar, vender o alquilar."],
      calculators: ["Calculadoras financieras | Meirah Group", "Calculadoras de hipoteca, refinanciación, asequibilidad y alquiler versus compra."],
      contact: ["Contacto | Meirah Group", "Contacta a Meirah Group o agenda una cita con uno de nuestros agentes."],
    },
    en: {
      home: ["Meirah Group | Real Estate in the Dominican Republic", "Meirah Group: properties, real estate guidance, and investment opportunities in the Dominican Republic."],
      properties: ["Properties | Meirah Group", "Explore Meirah Group's curated properties to buy, sell, or rent."],
      calculators: ["Financial Calculators | Meirah Group", "Mortgage, refinance, affordability, and rent versus buy calculators."],
      contact: ["Contact | Meirah Group", "Contact Meirah Group or schedule a meeting with one of our agents."],
    },
    pt: {
      home: ["Meirah Group | Imóveis na República Dominicana", "Meirah Group: imóveis, assessoria imobiliária e oportunidades de investimento na República Dominicana."],
      properties: ["Imóveis | Meirah Group", "Explore imóveis selecionados pela Meirah Group para comprar, vender ou alugar."],
      calculators: ["Calculadoras financeiras | Meirah Group", "Calculadoras de hipoteca, refinanciamento, acessibilidade e alugar versus comprar."],
      contact: ["Contato | Meirah Group", "Entre em contato com a Meirah Group ou agende uma reunião com um de nossos agentes."],
    },
  });
  const [title, description] = metadata[pageMode] || metadata.home;
  document.title = title;
  let descriptionMeta = document.querySelector('meta[name="description"]');
  if (!descriptionMeta) {
    descriptionMeta = document.createElement("meta");
    descriptionMeta.name = "description";
    document.head.appendChild(descriptionMeta);
  }
  descriptionMeta.content = description;
}

function applyAccessibilityTranslations() {
  const labels = localized({
    es: {
      home: "Inicio de Meirah Group", navigation: "Navegación principal", aboutMenu: "Opciones de nosotros",
      calculatorMenu: "Opciones de calculadoras", contactMenu: "Opciones de contacto", language: "Cambiar idioma",
      currency: "Cambiar moneda", admin: "Modo interno", indicators: "Indicadores", calculators: "Calculadoras",
      privacy: "Información de privacidad", previousMonth: "Mes anterior", nextMonth: "Mes siguiente",
      preferences: "Preferencias de notificación", removeAvatar: "Quitar avatar", openChat: "Abrir chatbot",
      chatbot: "Chatbot Meirah Group", closeChat: "Cerrar chat", send: "Enviar", close: "Cerrar",
      purpose: "Misión, visión y valores", values: "Valores de Meirah Group",
    },
    en: {
      home: "Meirah Group home", navigation: "Main navigation", aboutMenu: "About options",
      calculatorMenu: "Calculator options", contactMenu: "Contact options", language: "Change language",
      currency: "Change currency", admin: "Internal mode", indicators: "Key indicators", calculators: "Calculators",
      privacy: "Privacy information", previousMonth: "Previous month", nextMonth: "Next month",
      preferences: "Notification preferences", removeAvatar: "Remove avatar", openChat: "Open chatbot",
      chatbot: "Meirah Group chatbot", closeChat: "Close chat", send: "Send", close: "Close",
      purpose: "Mission, vision, and values", values: "Meirah Group values",
    },
    pt: {
      home: "Início da Meirah Group", navigation: "Navegação principal", aboutMenu: "Opções sobre nós",
      calculatorMenu: "Opções de calculadoras", contactMenu: "Opções de contato", language: "Alterar idioma",
      currency: "Alterar moeda", admin: "Modo interno", indicators: "Indicadores", calculators: "Calculadoras",
      privacy: "Informações de privacidade", previousMonth: "Mês anterior", nextMonth: "Próximo mês",
      preferences: "Preferências de notificação", removeAvatar: "Remover avatar", openChat: "Abrir chatbot",
      chatbot: "Chatbot da Meirah Group", closeChat: "Fechar chat", send: "Enviar", close: "Fechar",
      purpose: "Missão, visão e valores", values: "Valores da Meirah Group",
    },
  });
  const assignments = [
    [".brand", labels.home], [".main-nav", labels.navigation], [".nav-dropdown-menu[data-nav-dropdown='about']", labels.aboutMenu],
    [".nav-dropdown-menu[data-nav-dropdown='financing']", labels.calculatorMenu], [".nav-dropdown-menu[data-nav-dropdown='contact']", labels.contactMenu],
    ["#languageToggle", labels.language], ["#currencyToggle", labels.currency], ["#adminToggle", labels.admin],
    [".trust-band", labels.indicators], [".calculator-menu", labels.calculators], [".appointment-note-card", labels.privacy],
    ["#appointmentPrevMonth", labels.previousMonth], ["#appointmentNextMonth", labels.nextMonth], [".member-options", labels.preferences],
    ["#staffAvatarClear", labels.removeAvatar], ["#chatToggle", labels.openChat], ["#chatPanel", labels.chatbot],
    ["#chatClose", labels.closeChat], [".chat-form button[type='submit']", labels.send], ["[data-close-modal]", labels.close],
    ["[data-close-staff-login]", labels.close], ["[data-close-share]", labels.close], [".purpose-section", labels.purpose],
    [".purpose-values", labels.values],
  ];
  assignments.forEach(([selector, label]) => $$(selector).forEach((node) => node.setAttribute("aria-label", label)));
}

function applyCurrencyLabels() {
  $("#currencyToggleValue").textContent = state.currency;
  const minLabel = $("[data-i18n='filterMin']");
  const maxLabel = $("[data-i18n='filterMax']");
  if (minLabel) minLabel.textContent = `Min. ${state.currency}`;
  if (maxLabel) maxLabel.textContent = `Max. ${state.currency}`;
  const minInput = $("#filterMin");
  const maxInput = $("#filterMax");
  const symbol = CURRENCY_SYMBOLS[state.currency] || "$";
  $$("input[data-format-number]").forEach(input => {
    const label = input.closest("label")?.querySelector("span");
    if (!label) return;
    const base = label.textContent.replace(/ \((USD|EUR|DOP)\)$/, "");
    label.textContent = base + " (" + state.currency + ")";
  });
  if (minInput) minInput.placeholder = `${state.currency} ${symbol}100,000.00`;
  if (maxInput) maxInput.placeholder = `${state.currency} ${symbol}450,000.00`;
}

function syncHeaderSelectStates() {
  $$("[data-lang-option]").forEach((option) => {
    const selected = option.dataset.langOption === state.lang;
    option.classList.toggle("is-active", selected);
    option.setAttribute("aria-pressed", selected ? "true" : "false");
  });
  $$("[data-currency-option]").forEach((option) => {
    const selected = option.dataset.currencyOption === state.currency;
    option.classList.toggle("is-active", selected);
    option.setAttribute("aria-pressed", selected ? "true" : "false");
  });
}

function customSelectTargets() {
  return [
    "#filterOperation",
    "#filterType",
    "#filterZone",
    "#filterBeds",
    "#sortProperties",
    "#memberRole",
    "#leadInterest",
  ]
    .map((selector) => $(selector))
    .filter(Boolean);
}

const DISCLOSURE_TRANSITION_MS = 180;

function setDisclosureState(menu, isOpen) {
  if (!menu) return;
  window.clearTimeout(menu._disclosureCloseTimer);

  if (isOpen) {
    menu.hidden = false;
    window.requestAnimationFrame(() => {
      if (!menu.hidden) menu.classList.add("is-revealed");
    });
    return;
  }

  menu.classList.remove("is-revealed");
  menu._disclosureCloseTimer = window.setTimeout(() => {
    if (!menu.classList.contains("is-revealed")) menu.hidden = true;
  }, DISCLOSURE_TRANSITION_MS);
}

function closeSurfaceSelects(exceptId = "") {
  $$("[data-surface-select]").forEach((shell) => {
    const isOpen = shell.dataset.surfaceSelect === exceptId;
    shell.classList.toggle("is-open", isOpen);
    const toggle = $("[data-surface-select-toggle]", shell);
    const menu = $("[data-surface-select-menu]", shell);
    if (toggle) toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    setDisclosureState(menu, isOpen);
  });
  openSurfaceSelect = exceptId;
}

function syncSurfaceSelect(selectOrId) {
  const select = typeof selectOrId === "string" ? $(selectOrId.startsWith("#") ? selectOrId : `#${selectOrId}`) : selectOrId;
  if (!select) return;

  let shell = select.closest("[data-surface-select]");
  if (!shell) {
    shell = document.createElement("div");
    shell.className = "surface-select-shell";
    shell.dataset.surfaceSelect = select.id;
    select.parentNode.insertBefore(shell, select);
    shell.appendChild(select);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "surface-select-toggle";
    toggle.dataset.surfaceSelectToggle = "";
    toggle.setAttribute("aria-haspopup", "listbox");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<span data-surface-select-value></span><i data-lucide="chevron-down"></i>';

    const menu = document.createElement("div");
    menu.className = "surface-select-menu";
    menu.dataset.surfaceSelectMenu = "";
    menu.hidden = true;

    shell.append(toggle, menu);

    toggle.addEventListener("click", () => {
      const shouldOpen = openSurfaceSelect !== select.id;
      closeSurfaceSelects(shouldOpen ? select.id : "");
    });

    select.addEventListener("change", () => syncSurfaceSelect(select));
    select.classList.add("surface-select-native");
  }

  const toggle = $("[data-surface-select-toggle]", shell);
  const valueNode = $("[data-surface-select-value]", shell);
  const menu = $("[data-surface-select-menu]", shell);
  const selectedOption = select.options[select.selectedIndex] || select.options[0];
  if (valueNode) valueNode.textContent = selectedOption?.textContent?.trim() || "";

  menu.innerHTML = [...select.options]
    .map((option) => `
      <button
        class="surface-select-option${option.selected ? " is-active" : ""}"
        type="button"
        data-surface-option="${escapeHtml(option.value)}"
        ${option.disabled ? "disabled" : ""}
      >
        <strong>${escapeHtml(option.textContent.trim())}</strong>
      </button>
    `)
    .join("");

  $$("[data-surface-option]", menu).forEach((button) => {
    button.addEventListener("click", () => {
      select.value = button.dataset.surfaceOption;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      closeSurfaceSelects();
    });
  });

  toggle?.setAttribute("aria-label", `${select.id}-${selectedOption?.textContent?.trim() || ""}`);
  shell.classList.toggle("is-open", openSurfaceSelect === select.id);
  setDisclosureState(menu, openSurfaceSelect === select.id);
}

function setupSurfaceSelects() {
  customSelectTargets().forEach((select) => syncSurfaceSelect(select));
  if (window.lucide) window.lucide.createIcons();
}

function closeHeaderMenus() {
  $$("[data-header-dropdown]").forEach((dropdown) => {
    dropdown.classList.remove("is-open");
    const toggle = $(".header-select-toggle", dropdown);
    const menu = $(".header-dropdown-menu", dropdown);
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    setDisclosureState(menu, false);
  });
}

function toggleHeaderMenu(name) {
  const dropdown = $(`[data-header-dropdown="${name}"]`);
  if (!dropdown) return;
  const menu = $(".header-dropdown-menu", dropdown);
  const toggle = $(".header-select-toggle", dropdown);
  const shouldOpen = !dropdown.classList.contains("is-open");
  closeHeaderMenus();
  dropdown.classList.toggle("is-open", shouldOpen);
  if (toggle) toggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
  setDisclosureState(menu, shouldOpen);
}

function applyPageMode() {
  const pageMode = detectPageMode();
  document.body.dataset.pageMode = pageMode;

  const onHome = pageMode === "home";
  const onProperties = pageMode === "properties";
  const onCalculators = pageMode === "calculators";
  const onContact = pageMode === "contact";
  const onAdmin = pageMode === "admin";

  const linkMap = {
    navAboutLink: onHome ? "#about" : pageLink("home", "#about"),
    navReviewsLink: onHome ? "#reviews" : pageLink("home", "#reviews"),
    navBlogLink: onHome ? "#blog" : pageLink("home", "#blog"),
    navPropertiesLink: onProperties ? "#properties" : pageLink("properties", "#properties"),
    navFinancingLink: onCalculators ? "#financing" : pageLink("calculators", "#financing"),
    navContactLink: onContact ? "#contact" : pageLink("contact", "#contact"),
    navAppointmentLink: onContact ? "#appointments" : pageLink("contact", "#appointments"),
    navContactMenuLink: onContact ? "#contact" : pageLink("contact", "#contact"),
  };

  Object.entries(linkMap).forEach(([id, href]) => {
    const node = $(`#${id}`);
    if (node) node.setAttribute("href", href);
  });

  const footerLinkMap = [
    [".site-footer .footer-brand", onHome ? "#top" : pageLink("home", "#top")],
    [".site-footer a[href=\"#about\"]", onHome ? "#about" : pageLink("home", "#about")],
    [".site-footer a[href=\"#properties\"]", onProperties ? "#properties" : pageLink("properties", "#properties")],
    [".site-footer a[href=\"#financing\"]", onCalculators ? "#financing" : pageLink("calculators", "#financing")],
    [".site-footer a[href=\"#reservations\"]", onProperties ? "#reservations" : pageLink("properties", "#reservations")],
    [".site-footer a[href=\"#owners\"]", onProperties ? "#owners" : pageLink("properties", "#owners")],
    [".site-footer a[href=\"#appointments\"]", onContact ? "#appointments" : pageLink("contact", "#appointments")],
    [".site-footer a[href=\"#contact\"]", onContact ? "#contact" : pageLink("contact", "#contact")],
    [".site-footer a[href=\"#adminPanel\"]", onAdmin ? "#adminPanel" : pageLink("admin", "#adminPanel")],
  ];

  footerLinkMap.forEach(([selector, href]) => {
    $$(selector).forEach((node) => {
      node.setAttribute("href", href);
    });
  });

  $$("[data-nav-calculator]").forEach((node) => {
    node.setAttribute("href", onCalculators ? "#financing" : pageLink("calculators", "?tool=" + node.dataset.navCalculator + "#financing"));
  });
}

function reorderPrimarySections() {
  const main = $("main");
  const trustBand = $(".trust-band", main);
  const about = $("#about");
  const appointments = $("#appointments");
  const contact = $("#contact");
  const members = $("#members");
  const pageMode = document.body.dataset.pageMode;

  if (trustBand && about && trustBand.nextElementSibling !== about) {
    trustBand.insertAdjacentElement("afterend", about);
  }

  if (!contact || !appointments) return;

  if (pageMode === "contact") {
    if (contact.nextElementSibling !== appointments) {
      contact.insertAdjacentElement("afterend", appointments);
    }
    if (members && appointments.nextElementSibling !== members) {
      appointments.insertAdjacentElement("afterend", members);
    }
    return;
  }

  if (contact.previousElementSibling !== appointments) {
    contact.insertAdjacentElement("beforebegin", appointments);
  }
}

function getAppBasePath() {
  if (window.location.protocol === "file:") return "";
  const pathname = window.location.pathname || "/";
  const propertyIndex = pathname.indexOf(PROPERTY_ROUTE_PREFIX);
  if (propertyIndex >= 0) {
    return pathname.slice(0, propertyIndex + 1) || "/";
  }
  if (pathname.endsWith(".html")) {
    return pathname.slice(0, pathname.lastIndexOf("/") + 1) || "/";
  }
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

function resolveStaticAssetPath(assetPath) {
  const cleanPath = String(assetPath || "").replace(/^\/+/, "");
  if (!cleanPath) return "";
  if (window.location.protocol === "file:") return cleanPath;
  return new URL(cleanPath, `${window.location.origin}${getAppBasePath()}`).href;
}

function syncStaticAssets() {
  $$("[data-asset-path]").forEach((asset) => {
    const targetPath = resolveStaticAssetPath(asset.dataset.assetPath);
    if (!targetPath) return;
    if (asset.tagName === "LINK") {
      asset.href = targetPath;
    } else if ("src" in asset) {
      asset.src = targetPath;
    }
  });
}

function syncSiteFavicon() {
  const favicon = $("#siteFavicon");
  if (!favicon) return;
  const targetPath =
    state.theme === "dark" ? favicon.dataset.faviconDark || favicon.dataset.faviconLight : favicon.dataset.faviconLight;
  if (!targetPath) return;
  favicon.href = resolveStaticAssetPath(targetPath);
}

function syncBrandLogos() {
  $$("[data-logo-light][data-logo-dark]").forEach((logo) => {
    const primaryPath = state.theme === "dark" ? logo.dataset.logoDark : logo.dataset.logoLight;
    const secondaryPath = state.theme === "dark" ? logo.dataset.logoLight : logo.dataset.logoDark;
    const fallbackPath = logo.dataset.logoFallback;
    logo.onerror = () => {
      if (secondaryPath && logo.src !== resolveStaticAssetPath(secondaryPath)) {
        logo.src = resolveStaticAssetPath(secondaryPath);
        return;
      }
      if (fallbackPath && logo.src !== resolveStaticAssetPath(fallbackPath)) {
        logo.onerror = null;
        logo.src = resolveStaticAssetPath(fallbackPath);
        return;
      }
      logo.onerror = null;
    };
    logo.src = resolveStaticAssetPath(primaryPath);
  });
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  syncSiteFavicon();
  syncStaticAssets();
  syncBrandLogos();
  const themeToggle = $("#themeToggle");
  if (!themeToggle) return;
  themeToggle.innerHTML = state.theme === "dark" ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
  themeToggle.setAttribute(
    "aria-label",
    localized({
      es: state.theme === "dark" ? "Activar modo claro" : "Activar modo oscuro",
      en: state.theme === "dark" ? "Enable light mode" : "Enable dark mode",
      pt: state.theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro",
    })
  );
  if (window.lucide) window.lucide.createIcons();
}

function populateZoneOptions() {
  const zoneSelect = $("#filterZone");
  const selected = zoneSelect.value || "all";
  const zones = [...new Set(state.properties.map((property) => property.zone).filter(Boolean))].sort();
  zoneSelect.innerHTML = `<option value="all">${text("optionAllZones")}</option>${zones
    .map((zone) => `<option value="${escapeHtml(zone)}">${escapeHtml(zone)}</option>`)
    .join("")}`;
  zoneSelect.value = zones.includes(selected) ? selected : "all";
  syncSurfaceSelect(zoneSelect);
}

function getFilteredProperties() {
  const operation = $("#filterOperation").value;
  const type = $("#filterType").value;
  const zone = $("#filterZone").value;
  const min = $("#filterMin").value ? toUsd($("#filterMin").value) : 0;
  const max = $("#filterMax").value ? toUsd($("#filterMax").value) : Infinity;
  const beds = Number($("#filterBeds").value) || 0;
  const area = Number($("#filterArea").value) || 0;
  const sort = $("#sortProperties").value;

  let properties = state.properties.filter((property) => {
    if (state.showFavorites && !state.favorites.has(property.id)) return false;
    if (operation === "night" && !property.rentNight) return false;
    if (operation === "rent" && !property.rentMonth) return false;
    if (operation !== "all" && operation !== "night" && !property.operations.includes(operation)) return false;
    if (type !== "all" && property.type !== type) return false;
    if (zone !== "all" && property.zone !== zone) return false;
    const filterPrice = primaryPrice(property, operation);
    if (filterPrice < min) return false;
    if (filterPrice > max) return false;
    if (property.beds < beds) return false;
    if (propertySortArea(property) < area) return false;
    return true;
  });

  properties = properties.slice().sort((a, b) => {
    if (sort === "price-asc") return primaryPrice(a) - primaryPrice(b);
    if (sort === "price-desc") return primaryPrice(b) - primaryPrice(a);
    if (sort === "area-asc") return propertySortArea(a) - propertySortArea(b);
    if (sort === "area-desc") return propertySortArea(b) - propertySortArea(a);
    if (sort === "recent") return propertyRecentValue(b) - propertyRecentValue(a);
    return Number(b.featured) - Number(a.featured);
  });

  return properties;
}

function renderProperties() {
  const grid = $("#propertyGrid");
  const properties = getFilteredProperties();
  $("#resultsSummary").textContent = properties.length
    ? `${formatNumber(properties.length)} ${text("results")}`
    : text("noResults");

  grid.innerHTML = properties.map(renderPropertyCard).join("");
  setupPropertyImageHovers();
  if (window.lucide) window.lucide.createIcons();
}

function swapPropertyImage(media, imageSources, nextIndex) {
  const images = $$(".property-image", media);
  if (images.length < 2 || imageSources.length < 2) return;

  const activeSlot = Number(media.dataset.activeSlot || 0);
  const nextSlot = activeSlot === 0 ? 1 : 0;
  images[nextSlot].src = imageSources[nextIndex];
  images[nextSlot].setAttribute("aria-hidden", "false");
  images[activeSlot].setAttribute("aria-hidden", "true");

  requestAnimationFrame(() => {
    images[nextSlot].classList.add("active");
    images[activeSlot].classList.remove("active");
  });

  media.dataset.activeSlot = String(nextSlot);
  media.dataset.imageIndex = String(nextIndex);
}

function resetPropertyImage(media, imageSources) {
  if (!imageSources.length) return;
  if (Number(media.dataset.imageIndex || 0) === 0) return;
  swapPropertyImage(media, imageSources, 0);
}

function setupPropertyImageHovers() {
  propertyGalleryTimers.forEach((timer) => clearInterval(timer));
  propertyGalleryTimers.clear();

  $$("[data-property-gallery]").forEach((media) => {
    const property = state.properties.find((item) => item.id === media.dataset.propertyGallery);
    if (!property) return;

    const cardVideo = $(".property-video", media);
    if (cardVideo) {
      media.addEventListener("mouseenter", () => {
        cardVideo.play().catch(() => {});
      });
      media.addEventListener("mouseleave", () => {
        cardVideo.pause();
      });
      return;
    }

    const imageSources = getPropertyImageSources(property);
    if (imageSources.length < 2) return;

    media.addEventListener("mouseenter", () => {
      if (propertyGalleryTimers.has(media)) return;
      const timer = setInterval(() => {
        const currentIndex = Number(media.dataset.imageIndex || 0);
        const nextIndex = (currentIndex + 1) % imageSources.length;
        swapPropertyImage(media, imageSources, nextIndex);
      }, 1900);
      propertyGalleryTimers.set(media, timer);
    });

    media.addEventListener("mouseleave", () => {
      const timer = propertyGalleryTimers.get(media);
      if (timer) clearInterval(timer);
      propertyGalleryTimers.delete(media);
      resetPropertyImage(media, imageSources);
    });
  });
}

function renderPropertyCardMedia(property) {
  const mediaItems = getPropertyMediaItems(property);
  const first = mediaItems[0];

  if (first.type === "video") {
    const poster = getPropertyCoverImage(property);
    return `
      <video
        class="property-video active"
        src="${escapeHtml(first.src)}"
        ${poster ? `poster="${escapeHtml(poster)}"` : ""}
        muted
        loop
        playsinline
        preload="metadata"
      ></video>
    `;
  }

  const imageSources = getPropertyImageSources(property);
  const image = imageSources[0] || DEFAULT_IMAGE;
  const secondImage = imageSources[1] || image;
  return `
    <img class="property-image active" src="${escapeHtml(image)}" alt="${escapeHtml(getTitle(property))}" loading="lazy" />
    <img class="property-image" src="${escapeHtml(secondImage)}" alt="${escapeHtml(getTitle(property))}" loading="lazy" aria-hidden="true" />
  `;
}

function renderPropertyCard(property) {
  const isFavorite = state.favorites.has(property.id);
  const price = propertyPriceLabel(property);
  const rentButton = $("#filterOperation")?.value !== "rent" && shouldShowReservation(property)
    ? `<button class="button button-light" type="button" data-open-property="${property.id}" data-focus-booking="true">
        <i data-lucide="calendar-check"></i><span>${text("reserve")}</span>
      </button>`
      : `<a class="button button-light" href="https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(
        localized({
          es: `Hola ${BUSINESS_NAME}, quiero consultar ${getTitle(property)}.`,
          en: `Hello ${BUSINESS_NAME}, I would like to inquire about ${getTitle(property)}.`,
          pt: `Olá ${BUSINESS_NAME}, gostaria de consultar ${getTitle(property)}.`,
        })
      )}" target="_blank" rel="noreferrer"><i data-lucide="message-circle"></i><span>${text("ask")}</span></a>`;

  return `
    <article class="property-card">
      <div class="property-media" data-property-gallery="${property.id}" data-image-index="0" data-active-slot="0">
        ${renderPropertyCardMedia(property)}
        <div class="badge-row">
          <span class="badge ${escapeHtml(property.status)}">${statusLabel(property.status)}</span>
          <button class="favorite-button ${isFavorite ? "active" : ""}" type="button" data-favorite="${
            property.id
          }" aria-label="${escapeHtml(text("favoritesButton"))}">
            <i data-lucide="heart"></i>
          </button>
        </div>
      </div>
      <div class="property-body">
        <h3>${escapeHtml(getTitle(property))}</h3>
        <p class="property-zone">${escapeHtml(property.zone)} · ${escapeHtml(typeLabel(property.type))} · ${text("propertyCode")} ${escapeHtml(property.code)}</p>
        <p class="property-price"><strong>${price}</strong></p>
        <div class="property-specs property-specs-detailed">
          ${renderModalPropertySpecs(property)}
        </div>
        <p>${escapeHtml(getDescription(property))}</p>
        <div class="property-actions">
          <button class="button button-primary" type="button" data-open-property="${property.id}">
            <i data-lucide="home"></i><span>${text("viewDetails")}</span>
          </button>
          ${rentButton}
          <button class="button button-light property-share-button" type="button" data-share-property="${property.id}">
            <i data-lucide="share-2"></i><span>${text("shareProperty")}</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

function updateFavoriteCount() {
  $("#favoriteCount").textContent = state.favorites.size;
  $("#showFavorites").classList.toggle("button-primary", state.showFavorites);
  $("#showFavorites").classList.toggle("button-light", !state.showFavorites);
}

function renderReservationPreview() {
  const rentals = state.properties.filter(shouldShowReservation).slice(0, 2);
  $("#reservationPreview").innerHTML = rentals
    .map(
      (property) => `
      <button class="mini-stay" type="button" data-open-property="${property.id}" data-focus-booking="true">
        <img src="${escapeHtml(getPropertyCoverImage(property))}" alt="${escapeHtml(getTitle(property))}" loading="lazy" />
        <div>
          <h3>${escapeHtml(getTitle(property))}</h3>
          <p>${formatCurrency(property.rentNight)}</p>
        </div>
      </button>
    `
    )
    .join("");
}

function calculateMortgage(price, down, annualRate, years) {
  const principal = Math.max(price - down, 0);
  const months = Math.max(years * 12, 1);
  const monthlyRate = annualRate / 100 / 12;
  const payment = monthlyRate
    ? (principal * monthlyRate * (1 + monthlyRate) ** months) / ((1 + monthlyRate) ** months - 1)
    : principal / months;
  return {
    principal,
    payment,
    interest: payment * months - principal,
  };
}

function renderMortgage() {
  const price = toUsd($("#homePrice").value);
  const down = toUsd($("#downPayment").value);
  const rate = Number($("#interestRate").value) || 0;
  const years = Number($("#loanYears").value) || 1;
  const result = calculateMortgage(price, down, rate, years);
  $("#mortgageOutput").innerHTML = `
    <strong>${text("monthlyEstimate")}: ${formatCurrency(result.payment)}</strong><br />
    ${text("financedAmount")}: ${formatCurrency(result.principal)}<br />
    ${text("totalInterest")}: ${formatCurrency(Math.max(result.interest, 0))}
  `;
}

function getLoanFromPayment(payment, annualRate, years) {
  const months = Math.max(years * 12, 1);
  const monthlyRate = annualRate / 100 / 12;
  if (!monthlyRate) return payment * months;
  return (payment * ((1 + monthlyRate) ** months - 1)) / (monthlyRate * (1 + monthlyRate) ** months);
}

function renderRefinance() {
  const balance = toUsd($("#currentBalance").value);
  const currentRate = Number($("#currentRate").value) || 0;
  const newRate = Number($("#newRate").value) || 0;
  const years = Number($("#remainingYears").value) || 1;
  const closingCosts = toUsd($("#closingCosts").value);
  const current = calculateMortgage(balance, 0, currentRate, years);
  const refinanced = calculateMortgage(balance + closingCosts, 0, newRate, years);
  const savings = current.payment - refinanced.payment;
  const breakEvenMonths = savings > 0 ? Math.ceil(closingCosts / savings) : 0;
  const breakEvenText = savings > 0
    ? `${formatNumber(breakEvenMonths)} ${state.lang === "es" ? "meses" : "months"}`
    : state.lang === "es"
      ? "Sin ahorro mensual"
      : "No monthly savings";

  $("#refinanceOutput").innerHTML = `
    <strong>${text("monthlySavings")}: ${formatCurrency(Math.max(savings, 0))}</strong><br />
    ${text("currentPayment")}: ${formatCurrency(current.payment)}<br />
    ${text("newPayment")}: ${formatCurrency(refinanced.payment)}<br />
    ${text("breakEven")}: ${breakEvenText}
  `;
}

function renderAffordability() {
  const income = toUsd($("#monthlyIncome").value);
  const debt = toUsd($("#monthlyDebt").value);
  const down = toUsd($("#affordDown").value);
  const rate = Number($("#affordRate").value) || 0;
  const years = Number($("#affordYears").value) || 1;
  const targetPayment = Math.max(income * 0.32 - debt, 0);
  const loan = getLoanFromPayment(targetPayment, rate, years);
  const maxPrice = loan + down;

  $("#affordabilityOutput").innerHTML = `
    <strong>${text("maxHomePrice")}: ${formatCurrency(maxPrice)}</strong><br />
    ${text("targetPayment")}: ${formatCurrency(targetPayment)}<br />
    ${text("financedAmount")}: ${formatCurrency(loan)}
  `;
}

function renderRentBuy() {
  const rent = toUsd($("#monthlyRent").value);
  const price = toUsd($("#compareHomePrice").value);
  const down = toUsd($("#compareDownPayment").value);
  const rate = Number($("#compareRate").value) || 0;
  const years = Number($("#yearsInHome").value) || 1;
  const months = years * 12;
  const mortgage = calculateMortgage(price, down, rate, 20);
  const rentCost = rent * months;
  const closingCosts = price * 0.03;
  const maintenance = price * 0.01 * years;
  const appreciation = price * ((1.03) ** years - 1);
  const paymentMonths = Math.min(months, 240);
  let balance = mortgage.principal;
  let totalPaid = 0;
  for (let month = 0; month < paymentMonths; month++) {
    const interest = balance * rate / 1200;
    const payment = Math.min(mortgage.payment, balance + interest);
    balance = Math.max(0, balance + interest - payment);
    totalPaid += payment;
  }
  const principalBuilt = mortgage.principal - balance;
  const buyCost = down + totalPaid + closingCosts + maintenance - appreciation - principalBuilt;
  const buyWins = buyCost <= rentCost;
  const suggestion = buyWins
    ? state.lang === "es"
      ? "Comprar puede tener más sentido"
      : "Buying may make more sense"
    : state.lang === "es"
      ? "Alquilar puede ser más flexible"
      : "Renting may be more flexible";

  $("#rentBuyOutput").innerHTML = `
    <strong>${text("betterOption")}: ${suggestion}</strong><br />
    ${text("buyCost")}: ${formatCurrency(Math.max(buyCost, 0))}<br />
    ${text("rentCost")}: ${formatCurrency(rentCost)}<br />
    ${text("monthlyEstimate")}: ${formatCurrency(mortgage.payment)}
  `;
}

function renderFinanceCalculators() {
  renderMortgage();
  renderRefinance();
  renderAffordability();
  renderRentBuy();
}

function buildPaymentRows(amount, months, day) {
  const rows = [];
  const today = new Date();
  for (let i = 1; i <= Math.min(months, 6); i += 1) {
    const date = new Date(today.getFullYear(), today.getMonth() + i, Math.min(day, 28));
    rows.push({ date, amount });
  }
  return rows;
}

function renderAutopaySchedule(container, amount, months, day) {
  const rows = buildPaymentRows(amount, months, day);
  container.innerHTML = `
    <strong>${text("firstPayments")}</strong>
    ${rows
      .map(
        (row, index) => `
        <div class="schedule-row">
          <span>${index + 1}. ${formatDate(row.date)}</span>
          <strong>${formatCurrency(row.amount)}</strong>
        </div>
      `
      )
      .join("")}
  `;
}

function stopModalGalleryRotation() {
  if (modalGalleryTimer) {
    clearInterval(modalGalleryTimer);
    modalGalleryTimer = null;
  }
}

function getModalMediaItems(modal) {
  try {
    const parsed = JSON.parse(modal.dataset.media || "[]");
    const mediaItems = Array.isArray(parsed) ? parsed.map(normalizeMediaItem).filter(Boolean) : [];
    return mediaItems.length ? mediaItems : [{ type: "image", src: DEFAULT_IMAGE }];
  } catch {
    return [{ type: "image", src: DEFAULT_IMAGE }];
  }
}

function renderModalMainMedia(mediaItem, title, poster) {
  if (mediaItem.type === "video") {
    return `
      <video
        class="modal-gallery-main modal-gallery-video"
        src="${escapeHtml(mediaItem.src)}"
        ${poster ? `poster="${escapeHtml(poster)}"` : ""}
        controls
        playsinline
        preload="metadata"
        muted
      ></video>
    `;
  }

  return `<img class="modal-gallery-main" src="${escapeHtml(mediaItem.src)}" alt="${escapeHtml(title)}" />`;
}

function renderModalThumbnail(mediaItem, index, title, poster, isActive = false) {
  const activeClass = isActive ? "active" : "";
  if (mediaItem.type === "video") {
    return `
      <button class="${activeClass}" type="button" data-thumbnail="${index}">
        <video src="${escapeHtml(mediaItem.src)}" ${poster ? `poster="${escapeHtml(poster)}"` : ""} muted playsinline preload="metadata"></video>
        <span class="thumbnail-type">Video</span>
      </button>
    `;
  }

  return `
    <button class="${activeClass}" type="button" data-thumbnail="${index}">
      <img src="${escapeHtml(mediaItem.src)}" alt="${escapeHtml(title)} ${index + 1}" />
    </button>
  `;
}

function setModalImageByIndex(index) {
  const modal = $("#propertyModal");
  const mediaItems = getModalMediaItems(modal);
  if (!mediaItems.length) return;
  const safeIndex = (index + mediaItems.length) % mediaItems.length;
  modal.dataset.modalIndex = String(safeIndex);
  const mediaFrame = $("#modalMainMedia");
  if (mediaFrame) {
    const item = mediaItems[safeIndex] || { type: "image", src: DEFAULT_IMAGE };
    mediaFrame.innerHTML = renderModalMainMedia(item, modal.dataset.title || "Propiedad", modal.dataset.poster || DEFAULT_IMAGE);
    const mainVideo = $("video", mediaFrame);
    if (mainVideo) {
      mainVideo.currentTime = 0;
      mainVideo.play().catch(() => {});
    }
    const mainImage = $("img", mediaFrame);
    if (mainImage) {
      mainImage.dataset.fallbackAttempts = "0";
    }
  }
  $$("[data-thumbnail]", modal).forEach((button) => button.classList.remove("active"));
  $(`[data-thumbnail="${safeIndex}"]`, modal)?.classList.add("active");
  bindModalImageFallback();
}

function bindModalImageFallback() {
  const modal = $("#propertyModal");
  const mediaItems = getModalMediaItems(modal);
  if (!mediaItems.length) return;
  const mainImage = $("#modalMainMedia img");
  if (!mainImage) return;

  mainImage.dataset.fallbackAttempts = "0";
  mainImage.onerror = () => {
    const attempts = Number(mainImage.dataset.fallbackAttempts || 0);
    if (attempts >= mediaItems.length) {
      mainImage.onerror = null;
      mainImage.src = DEFAULT_IMAGE;
      return;
    }
    mainImage.dataset.fallbackAttempts = String(attempts + 1);
    const currentIndex = Number(modal.dataset.modalIndex || 0);
    setModalImageByIndex(currentIndex + 1);
  };

  $$("[data-thumbnail] img", modal).forEach((thumbnail, index) => {
    thumbnail.onerror = () => {
      thumbnail.closest("button")?.remove();
      if (Number(modal.dataset.modalIndex || 0) === index) {
        setModalImageByIndex(index + 1);
      }
    };
  });
}

function startModalGalleryRotation(mediaItems) {
  stopModalGalleryRotation();
  if (!mediaItems || mediaItems.length < 2) return;
  const imageIndexes = mediaItems.map((item, index) => (item.type === "image" ? index : -1)).filter((index) => index >= 0);
  if (imageIndexes.length < 2) return;
  modalGalleryTimer = setInterval(() => {
    const modal = $("#propertyModal");
    if (modal.hidden || $("video", modal) || window.matchMedia("(prefers-reduced-motion: reduce)").matches || modal.matches(":hover")) return;
    const currentIndex = Number(modal.dataset.modalIndex || 0);
    const currentPosition = imageIndexes.indexOf(currentIndex);
    const safePosition = currentPosition >= 0 ? currentPosition : 0;
    const nextIndex = imageIndexes[(safePosition + 1) % imageIndexes.length];
    setModalImageByIndex(nextIndex);
  }, 2400);
}

function openPropertyModal(propertyId, focusBooking = false, updateHistory = false) {
  const property = state.properties.find((item) => item.id === propertyId);
  if (!property) return;

  const mediaItems = getPropertyMediaItems(property);
  const poster = getPropertyCoverImage(property);
  const price = propertyPriceLabel(property);

  $("#modalBody").innerHTML = `
    <div class="modal-grid">
      <div class="modal-gallery">
        <div id="modalMainMedia" class="modal-main-frame">${renderModalMainMedia(
          mediaItems[0],
          getTitle(property),
          poster
        )}</div>
        <div class="thumbnail-row">
          ${mediaItems
            .map(
              (item, index) => `
                ${renderModalThumbnail(item, index, getTitle(property), poster, index === 0)}
              `
            )
            .join("")}
        </div>
      </div>
      <div class="modal-details">
        <span class="badge ${escapeHtml(property.status)}">${statusLabel(property.status)}</span>
        <h2 id="modalTitle">${escapeHtml(getTitle(property))}</h2>
        <p class="property-zone">${escapeHtml(property.zone)} · ${escapeHtml(typeLabel(property.type))} · ${text("propertyCode")} ${escapeHtml(property.code)}</p>
        <p class="property-price"><strong>${price}</strong></p>
        <div class="property-specs property-specs-detailed modal-property-specs">
          ${renderModalPropertySpecs(property)}
        </div>
        <p>${escapeHtml(getDescription(property))}</p>
        <div class="modal-tools">
          <button class="button button-light" type="button" data-share-property="${property.id}">
            <i data-lucide="share-2"></i><span>${text("shareProperty")}</span>
          </button>
          ${shouldShowReservation(property) ? renderBookingTool(property) : ""}
          ${property.operations.includes("sale") && property.price ? renderPaymentTool(property) : ""}
          <a class="button button-primary" href="https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(
            localized({
              es: `Hola ${BUSINESS_NAME}, quiero información sobre ${getTitle(property)}.`,
              en: `Hello ${BUSINESS_NAME}, I would like information about ${getTitle(property)}.`,
              pt: `Olá ${BUSINESS_NAME}, gostaria de obter informações sobre ${getTitle(property)}.`,
            })
          )}" target="_blank" rel="noreferrer">
            <i data-lucide="message-circle"></i><span>${text("contactAdvisor")}</span>
          </a>
        </div>
      </div>
    </div>
  `;

  openAccessibleModal($("#propertyModal"), "[data-close-modal]");
  $("#propertyModal").dataset.propertyId = property.id;
  $("#propertyModal").dataset.media = JSON.stringify(mediaItems);
  $("#propertyModal").dataset.poster = poster;
  $("#propertyModal").dataset.title = getTitle(property);
  $("#propertyModal").dataset.modalIndex = "0";
  if (updateHistory) {
    try {
      const route = /^https?:$/.test(window.location.protocol)
        ? propertyRoutePath(property)
        : `#propiedad=${encodeURIComponent(property.slug)}`;
      window.history.pushState({ propertySlug: property.slug }, "", route);
    } catch {}
  }
  bindModalImageFallback();
  startModalGalleryRotation(mediaItems);
  $$("[data-booking-form]", $("#propertyModal")).forEach((form) => setBookingDateConstraints(form));
  if (focusBooking) {
    setTimeout(() => $("[data-booking-tool]", $("#propertyModal"))?.scrollIntoView({ block: "center" }), 60);
  }
  if (window.lucide) window.lucide.createIcons();
}

function parseDateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return formatDateInput(date) === value ? date : null;
}

function getReservationRanges(propertyId) {
  const saved = JSON.parse(localStorage.getItem(STORAGE.reservations) || "[]");
  return saved
    .filter((reservation) => reservation.propertyId === propertyId)
    .map((reservation) => ({
      start: parseDateOnly(reservation.checkIn),
      end: parseDateOnly(reservation.checkOut),
    }))
    .filter((range) => range.start && range.end && range.end > range.start);
}

function renderBookingTool(property) {
  const today = new Date();
  const next = new Date();
  next.setDate(today.getDate() + 2);
  const checkInDate = formatDateInput(today);
  const checkOutDate = formatDateInput(next);

  return `
    <form class="booking-tool" data-booking-tool data-booking-form="${property.id}">
      <h3>${text("modalBooking")}</h3>
      <div class="mini-form-grid">
        <label><span>${text("checkIn")}</span><input name="checkIn" type="date" min="${checkInDate}" value="${checkInDate}" /></label>
        <label><span>${text("checkOut")}</span><input name="checkOut" type="date" min="${checkOutDate}" value="${checkOutDate}" /></label>
        <label><span>${text("guests")}</span><input name="guests" type="number" min="1" value="4" /></label>
        <label><span>${text("leadPhone")}</span><input name="phone" type="tel" placeholder="+1 829 000 0000" /></label>
      </div>
      <button class="button button-primary" type="submit">
        <i data-lucide="calendar-check"></i><span>${text("calculateStay")}</span>
      </button>
      <div class="payment-schedule" data-booking-output></div>
    </form>
  `;
}

function renderPaymentTool(property) {
  return `
    <form class="payment-tool" data-payment-form="${property.id}">
      <h3>${text("modalPayment")}</h3>
      <div class="mini-form-grid">
        <label><span>${text("downPayment")}</span><input name="down" type="number" value="${Math.round(
          property.price * 0.2
        )}" /></label>
        <label><span>${text("months")}</span><input name="months" type="number" min="1" max="60" value="24" /></label>
        <label><span>${text("annualRate")}</span><input name="rate" type="number" min="0" step="0.1" value="8.5" /></label>
        <label><span>${text("paymentDay")}</span><input name="day" type="number" min="1" max="28" value="15" /></label>
      </div>
      <button class="button button-primary" type="submit">
        <i data-lucide="credit-card"></i><span>${text("generate")}</span>
      </button>
      <div class="payment-schedule" data-payment-output></div>
    </form>
  `;
}

function closeModal(updateHistory = true) {
  stopModalGalleryRotation();
  $$("video", $("#propertyModal")).forEach((video) => video.pause());
  closeAccessibleModal($("#propertyModal"));
  if (updateHistory && propertyFromCurrentRoute()) {
    try {
      const target = /^https?:$/.test(window.location.protocol) ? propertiesPagePath() + "#properties" : window.location.href.split("#")[0];
      window.history.replaceState({}, "", target);
    } catch {}
  }
}

function handlePropertyRoute() {
  const property = propertyFromCurrentRoute();
  if (property) {
    if ($("#propertyModal").hidden || $("#propertyModal").dataset.propertyId !== property.id) {
      openPropertyModal(property.id, false, false);
    }
    return;
  }
  if (!$("#propertyModal").hidden) closeModal(false);
  if (/^\/propiedades\/[^/]+$/.test(window.location.pathname)) {
    showToast(localized({es:"Esta propiedad no está disponible. Explora otras opciones.",en:"This listing is unavailable. Explore other options.",pt:"Este imóvel não está disponível. Explore outras opções."}));
  }
}

function handleBookingSubmit(form) {
  const property = state.properties.find((item) => item.id === form.dataset.bookingForm);
  if (!property) return;

  const data = new FormData(form);
  const checkIn = parseDateOnly(data.get("checkIn"));
  const checkOut = parseDateOnly(data.get("checkOut"));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!checkIn || !checkOut || checkIn < today || checkOut <= checkIn) {
    showToast(
      localized({
        es: "Selecciona fechas válidas desde hoy en adelante.",
        en: "Select valid dates from today onward.",
        pt: "Selecione datas válidas a partir de hoje.",
      })
    );
    return;
  }

  const guests = Number(data.get("guests")) || 1;
  const nights = Math.max(Math.round((checkOut - checkIn) / 86400000), 1);
  const subtotal = nights * property.rentNight;
  const cleaning = 55;
  const total = subtotal + cleaning;

  if (!shouldShowReservation(property) || getReservationRanges(property.id).some(range => checkIn < range.end && checkOut > range.start)) {
    showToast(localized({es:"Fechas no disponibles.",en:"Dates unavailable.",pt:"Datas indisponíveis."}));
    return;
  }

  $("[data-booking-output]", form).innerHTML = `
    <div class="schedule-row"><span>${formatNumber(nights)} ${text("nights")} x ${formatCurrency(
    property.rentNight
  )}</span><strong>${formatCurrency(subtotal)}</strong></div>
    <div class="schedule-row"><span>${text("cleaning")}</span><strong>${formatCurrency(
    cleaning
  )}</strong></div>
    <div class="schedule-row"><span>${text("total")}</span><strong>${formatCurrency(total)}</strong></div>
    <a class="button button-primary" href="https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(
      localized({
        es: `Hola ${BUSINESS_NAME}, quiero reservar ${getTitle(property)} del ${data.get("checkIn")} al ${data.get("checkOut")}.`,
        en: `Hello ${BUSINESS_NAME}, I would like to book ${getTitle(property)} from ${data.get("checkIn")} to ${data.get("checkOut")}.`,
        pt: `Olá ${BUSINESS_NAME}, gostaria de reservar ${getTitle(property)} de ${data.get("checkIn")} a ${data.get("checkOut")}.`,
      })
    )}" target="_blank" rel="noreferrer">${text("sendReservation")}</a>
  `;
  showToast(
    state.lang === "en"
      ? "Estimate ready. Send your request by WhatsApp."
      : state.lang === "pt"
        ? "Estimativa pronta. Envie pelo WhatsApp."
        : "Cotización lista. Envía tu solicitud por WhatsApp."
  );
  setBookingDateConstraints(form);
}

function getAllReservations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.reservations) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveAllReservations(reservations) {
  localStorage.setItem(STORAGE.reservations, JSON.stringify(reservations));
}

const LOCAL_BACKUP_KEYS = Object.values(STORAGE).filter(key => key !== STORAGE.staff && key !== STORAGE.session);

function createLocalBackup() {
  const data = Object.fromEntries(
    LOCAL_BACKUP_KEYS
      .filter((key) => key !== STORAGE.session)
      .map((key) => [key, localStorage.getItem(key)])
      .filter(([, value]) => value !== null)
  );
  return {
    schema: "meirahgroup.local-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

function downloadLocalBackup() {
  const backup = JSON.stringify(createLocalBackup(), null, 2);
  const blob = new Blob([backup], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `meirahgroup-respaldo-${formatDateInput(new Date())}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast(localized({ es: "Respaldo descargado.", en: "Backup downloaded.", pt: "Backup baixado." }));
}

function restoreLocalBackup(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast(localized({ es: "El respaldo supera el límite de 5 MB.", en: "The backup exceeds the 5 MB limit.", pt: "O backup excede o limite de 5 MB." }));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const backup = JSON.parse(String(reader.result || ""));
      if (backup?.schema !== "meirahgroup.local-backup" || !backup.data || typeof backup.data !== "object") {
        throw new Error("invalid-backup");
      }
      const entries = Object.entries(backup.data).filter(
        ([key, value]) => LOCAL_BACKUP_KEYS.includes(key) && typeof value === "string"
      );
      if (!entries.length) throw new Error("empty-backup");
      const accepted = window.confirm(
        localized({
          es: "Restaurar este respaldo reemplazará los datos locales actuales de Meirah Group en este navegador. ¿Continuar?",
          en: "Restoring this backup will replace the current Meirah Group local data in this browser. Continue?",
          pt: "Restaurar este backup substituirá os dados locais atuais da Meirah Group neste navegador. Continuar?",
        })
      );
      if (!accepted) return;
      const previous = LOCAL_BACKUP_KEYS.map(key => [key, localStorage.getItem(key)]);
      try {
        LOCAL_BACKUP_KEYS.forEach(key => localStorage.removeItem(key));
        entries.forEach(([key, value]) => localStorage.setItem(key, value));
      } catch (error) {
        LOCAL_BACKUP_KEYS.forEach(key => localStorage.removeItem(key));
        previous.forEach(([key, value]) => { if (value !== null) localStorage.setItem(key, value); });
        throw error;
      }
      sessionStorage.removeItem(STORAGE.session);
      window.location.reload();
    } catch {
      showToast(localized({ es: "No pudimos leer ese respaldo.", en: "We could not read that backup.", pt: "Não foi possível ler esse backup." }));
    }
  };
  reader.readAsText(file);
}

function getReservedDateSet(propertyId) {
  const set = new Set();
  getReservationRanges(propertyId).forEach((range) => {
    const cursor = new Date(range.start);
    while (cursor < range.end) {
      set.add(formatDateInput(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
  });
  return set;
}

function ensureAdminReservationDates() {
  const checkInInput = $("#adminReservationCheckIn");
  const checkOutInput = $("#adminReservationCheckOut");
  if (!checkInInput || !checkOutInput) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = formatDateInput(today);

  checkInInput.min = todayIso;
  if (!checkInInput.value || checkInInput.value < todayIso) {
    checkInInput.value = todayIso;
  }

  const checkInDate = parseDateOnly(checkInInput.value) || today;
  const nextDay = new Date(checkInDate);
  nextDay.setDate(nextDay.getDate() + 1);
  const minCheckOut = formatDateInput(nextDay);
  checkOutInput.min = minCheckOut;
  if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
    checkOutInput.value = minCheckOut;
  }
}

function getAdminReservationPropertyId() {
  return $("#adminReservationProperty")?.value || "";
}

function renderAdminReservationCalendar(propertyId) {
  const container = $("#adminReservationCalendar");
  if (!container) return;
  if (!propertyId) {
    container.innerHTML = "";
    return;
  }

  const localeDays =
    state.lang === "en"
      ? ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]
      : state.lang === "pt"
        ? ["SE", "TE", "QU", "QI", "SE", "SA", "DO"]
        : ["LU", "MA", "MI", "JU", "VI", "SA", "DO"];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const mondayOffset = (monthStart.getDay() + 6) % 7;
  const gridStart = new Date(monthStart);
  gridStart.setDate(monthStart.getDate() - mondayOffset);
  const reservedDates = getReservedDateSet(propertyId);
  const todayIso = formatDateInput(today);

  const dayHeaders = localeDays.map((label) => `<div class="admin-reservation-day-head">${label}</div>`).join("");
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const iso = formatDateInput(date);
    const classes = ["admin-reservation-day"];
    if (date.getMonth() !== monthStart.getMonth()) classes.push("muted");
    if (iso === todayIso) classes.push("today");
    if (reservedDates.has(iso)) classes.push("reserved");
    return `<div class="${classes.join(" ")}"><span>${date.getDate()}</span></div>`;
  }).join("");

  container.innerHTML = `
    <div class="admin-reservation-legend">${text("availabilityHint")}</div>
    <div class="admin-reservation-grid">${dayHeaders}${days}</div>
  `;
}

function renderAdminReservationList(propertyId) {
  const list = $("#adminReservationList");
  if (!list) return;
  if (!propertyId) {
    list.innerHTML = "";
    return;
  }

  const reservations = getAllReservations()
    .filter((reservation) => reservation.propertyId === propertyId)
    .sort((a, b) => new Date(a.checkIn) - new Date(b.checkIn));

  if (!reservations.length) {
    list.innerHTML = `<p>${text("adminReserveEmpty")}</p>`;
    return;
  }

  list.innerHTML = reservations
    .map((reservation) => {
      const checkIn = parseDateOnly(reservation.checkIn);
      const checkOut = parseDateOnly(reservation.checkOut);
      if (!checkIn || !checkOut) return "";
      return `
        <article class="admin-reservation-item">
          <strong>${formatDate(checkIn)} → ${formatDate(checkOut)}</strong>
          <span>${escapeHtml(reservation.property || "")}</span>
        </article>
      `;
    })
    .filter(Boolean)
    .join("");
}

function syncAdminReservationViews(propertyId = getAdminReservationPropertyId()) {
  renderAdminReservationCalendar(propertyId);
  renderAdminReservationList(propertyId);
}

function saveAdminReservation() {
  const propertyId = getAdminReservationPropertyId();
  const checkIn = $("#adminReservationCheckIn")?.value;
  const checkOut = $("#adminReservationCheckOut")?.value;
  if (!propertyId || !checkIn || !checkOut) return;

  const start = parseDateOnly(checkIn);
  const end = parseDateOnly(checkOut);
  if (!start || !end || end <= start) {
    showToast(
      localized({
        es: "Selecciona un rango válido de reserva.",
        en: "Select a valid reservation range.",
        pt: "Selecione um período de reserva válido.",
      })
    );
    return;
  }

  const property = state.properties.find((item) => item.id === propertyId);
  if (!property || !shouldShowReservation(property)) {
    showToast(localized({es:"Propiedad no disponible para reservas.",en:"Property unavailable for bookings.",pt:"Imóvel indisponível para reservas."}));
    return;
  }
  const reservations = getAllReservations();
  if (getReservationRanges(propertyId).some(range => start < range.end && end > range.start)) {
    showToast(localized({es:"El período coincide con otra reserva.",en:"Dates overlap another booking.",pt:"As datas coincidem com outra reserva."}));
    return;
  }
  reservations.push({
    propertyId,
    property: property ? getTitle(property) : propertyId,
    checkIn,
    checkOut,
    source: "admin",
    createdAt: new Date().toISOString(),
  });
  saveAllReservations(reservations);
  syncAdminReservationViews(propertyId);
  showToast(text("adminReserveSaved"));
}

function clearAdminReservations() {
  const propertyId = getAdminReservationPropertyId();
  if (!propertyId) return;

  const reservations = getAllReservations();
  if (!window.confirm(localized({es:"¿Eliminar todas las reservas de esta propiedad?",en:"Delete all bookings for this property?",pt:"Excluir todas as reservas deste imóvel?"}))) return;
  const filtered = reservations.filter((reservation) => reservation.propertyId !== propertyId);
  saveAllReservations(filtered);
  syncAdminReservationViews(propertyId);
  showToast(text("adminReserveCleared"));
}

function handlePaymentSubmit(form) {
  const property = state.properties.find((item) => item.id === form.dataset.paymentForm);
  if (!property) return;

  const data = new FormData(form);
  const down = Number(data.get("down")) || 0;
  const months = Number(data.get("months")) || 1;
  const rate = Number(data.get("rate")) || 0;
  const day = Number(data.get("day")) || 15;
  const result = calculateMortgage(property.price, down, rate, months / 12);
  renderAutopaySchedule($("[data-payment-output]", form), result.payment, months, day);
  showToast(
    localized({
      es: "Plan generado. Para cobrar de verdad hay que conectar pasarela y autorización del cliente.",
      en: "Plan generated. Real charging requires a payment gateway and client authorization.",
      pt: "Plano gerado. A cobrança real precisa de passarela e autorização do cliente.",
    })
  );
}

function setupAdmin() {
  const current = currentStaffMember();
  setupStaffLogin();
  if (!current || detectPageMode() !== "admin") return;
  applyAdminPermissions();
  if (hasStaffPermission("manageProperties")) {
    populateAdminSelect();
    populateAdminReservationSelect();
    ensureAdminReservationDates();
    syncAdminReservationViews();
    const first = state.properties[0];
    if (first) fillAdminForm(first);
  }
  setupStaffAdmin();
  setupCrmAdmin();
  setupAppointmentAdmin();
  setupCompanyProfileAdmin();
  if (window.lucide) window.lucide.createIcons();
}

function populateCompanyProfileForm() {
  const form = $("#companyProfileForm");
  if (!form) return;
  const profile = state.companyProfile || DEFAULT_COMPANY_PROFILE;
  const fields = {
    companyProfileName: "name",
    companyProfilePhone: "phone",
    companyProfileEmail: "email",
    companyProfileAddress: "address",
    companyProfileCoverage: "coverage",
    companyProfileHours: "hours",
    companyProfileLanguages: "languages",
    companyProfileDescription: "description",
    companyProfileServices: "services",
    companyProfileReservationPolicy: "reservationPolicy",
    companyProfileAppointmentPolicy: "appointmentPolicy",
    companyProfileFaqs: "faqs",
    companyProfileAdditional: "additionalInfo",
  };
  Object.entries(fields).forEach(([id, key]) => {
    const field = $(`#${id}`);
    if (field) field.value = profile[key] || "";
  });
}

function collectCompanyProfileForm() {
  const fields = {
    name: "companyProfileName",
    phone: "companyProfilePhone",
    email: "companyProfileEmail",
    address: "companyProfileAddress",
    coverage: "companyProfileCoverage",
    hours: "companyProfileHours",
    languages: "companyProfileLanguages",
    description: "companyProfileDescription",
    services: "companyProfileServices",
    reservationPolicy: "companyProfileReservationPolicy",
    appointmentPolicy: "companyProfileAppointmentPolicy",
    faqs: "companyProfileFaqs",
    additionalInfo: "companyProfileAdditional",
  };
  return Object.fromEntries(
    Object.entries(fields).map(([key, id]) => [key, $(`#${id}`)?.value.trim() || ""])
  );
}

function setupCompanyProfileAdmin() {
  const section = $("#companyProfileSection");
  if (!section) return;
  section.hidden = !hasStaffPermission("manageStaff");
  if (!section.hidden) populateCompanyProfileForm();
}

function populateAdminSelect(selectedId) {
  const select = $("#adminPropertySelect");
  select.innerHTML = state.properties
    .map((property) => `<option value="${property.id}">${escapeHtml(getTitle(property))}</option>`)
    .join("");
  if (selectedId) select.value = selectedId;
}

function populateAdminReservationSelect(selectedId) {
  const select = $("#adminReservationProperty");
  if (!select) return;

  const preferredId = selectedId || select.value || $("#adminPropertySelect")?.value || state.properties[0]?.id || "";
  select.innerHTML = state.properties
    .map((property) => `<option value="${property.id}">${escapeHtml(getTitle(property))}</option>`)
    .join("");

  if (preferredId && state.properties.some((property) => property.id === preferredId)) {
    select.value = preferredId;
  } else if (state.properties[0]) {
    select.value = state.properties[0].id;
  }
}

function fillAdminForm(property) {
  $("#adminPropertySelect").value = property.id;
  const adminReservationProperty = $("#adminReservationProperty");
  if (adminReservationProperty) {
    adminReservationProperty.value = property.id;
    syncAdminReservationViews(property.id);
  }
  $("#adminTitleInput").value = property.title;
  $("#adminTypeInput").value = property.type;
  $("#adminOperationInput").value = property.nightOnly ? "rent-night" : property.operations.join(",");
  $("#adminStatusInput").value = property.status;
  $("#adminPublishedInput").checked = property.published === true;
  $("#adminPriceInput").value = property.price || "";
  $("#adminNightInput").value = property.rentNight || "";
  if ($("#adminMonthInput")) $("#adminMonthInput").value = property.rentMonth || "";
  $("#adminBedsInput").value = property.beds;
  $("#adminBathsInput").value = property.baths;
  $("#adminMaxGuestsInput").value = property.maxGuests || "";
  $("#adminParkingSpacesInput").value = property.parkingSpaces || "";
  $("#adminAmenitiesInput").value = (property.amenities || []).join("\n");
  $("#adminAreaInput").value = property.area;
  $("#adminLotInput").value = property.lot || "";
  $("#adminZoneInput").value = property.zone;
  $("#adminLatitudeInput").value = isValidCoordinate(property.lat) ? property.lat : "";
  $("#adminLongitudeInput").value = isValidCoordinate(property.lng) ? property.lng : "";
  setAdminImages(property.images || []);
  $("#adminDescInput").value = property.description;
}

function collectAdminProperty(existing) {
  const title = $("#adminTitleInput").value.trim() || "Nueva propiedad";
  const code = existing?.code || allocatePropertyCode();
  const rawOperation = $("#adminOperationInput").value.trim();
  const normalizedType = normalizePropertyType($("#adminTypeInput").value);
  const operations = rawOperation === "rent-night"
    ? ["rent"]
    : rawOperation.split(",").map((item) => item.trim()).filter(Boolean);
  const fallbackCoords = fallbackPropertyCoordinates(existing || { id: "" }, state.properties.length);
  const structureArea = Number($("#adminAreaInput").value) || 0;
  const lotArea = Number($("#adminLotInput").value) || 0;
  const latitudeInput = $("#adminLatitudeInput").value.trim();
  const longitudeInput = $("#adminLongitudeInput").value.trim();
  return {
    id: existing?.id || (window.meirahSupabase ? crypto.randomUUID() : `property-${code}-${Date.now()}`),
    published: $("#adminPublishedInput").checked,
    code,
    slug: existing?.slug || createPropertySlug(title, code),
    title,
    titleEn: existing?.titleEn || title,
    type: normalizedType,
    operations,
    status: $("#adminStatusInput").value,
    zone: $("#adminZoneInput").value.trim() || "Jarabacoa",
    price: Number($("#adminPriceInput").value) || 0,
    rentNight: Number($("#adminNightInput").value) || 0,
    rentMonth: Number($("#adminMonthInput")?.value) || 0,
    beds: Number($("#adminBedsInput").value) || 0,
    baths: Number($("#adminBathsInput").value) || 0,
    maxGuests: Number($("#adminMaxGuestsInput").value) || 0,
    parkingSpaces: Number($("#adminParkingSpacesInput").value) || 0,
    amenities: $("#adminAmenitiesInput").value.split(/[,\r\n]+/).map((item) => item.trim()).filter(Boolean),
    area: normalizedType === "Terreno" ? lotArea : structureArea,
    lot: lotArea || existing?.lot || structureArea || 0,
    featured: existing?.featured ?? false,
    lat: latitudeInput ? Number(latitudeInput) : isValidCoordinate(existing?.lat) ? Number(existing.lat) : window.meirahSupabase ? null : fallbackCoords.lat,
    lng: longitudeInput ? Number(longitudeInput) : isValidCoordinate(existing?.lng) ? Number(existing.lng) : window.meirahSupabase ? null : fallbackCoords.lng,
    coords: existing?.coords || { x: 42 + Math.random() * 16, y: 38 + Math.random() * 24 },
    distances: existing?.distances || {
      Supermercado: "8 min",
      Banco: "10 min",
      Clinica: "12 min",
      Parque: "9 min",
    },
    description:
      $("#adminDescInput").value.trim() ||
      localized({
        es: "Propiedad agregada al inventario de Meirah Group.",
        en: "Property added to the Meirah Group inventory.",
        pt: "Imóvel adicionado ao inventário da Meirah Group.",
      }),
    descriptionEn: existing?.descriptionEn || $("#adminDescInput").value.trim(),
    images: getAdminImages(),
    nightOnly: rawOperation === "rent-night",
  };
}

function addMessage(message, author = "bot") {
  const bubble = document.createElement("div");
  bubble.className = `chat-message ${author}`;
  bubble.textContent = message;
  $("#chatMessages").appendChild(bubble);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
}

function localized(copy) {
  return copy[state.lang] || copy.es || copy.en || "";
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function parseCompanyFaqs() {
  return String(state.companyProfile?.faqs || "")
    .split(/\r?\n/)
    .map((line) => {
      const [question, ...answer] = line.split("|");
      return { question: question?.trim(), answer: answer.join("|").trim() };
    })
    .filter((item) => item.question && item.answer);
}

function getCompanyProfileAnswer(question) {
  const q = normalizeSearchText(question);
  const profile = state.companyProfile || DEFAULT_COMPANY_PROFILE;
  const hasTerm = (...terms) => terms.some((term) => q.includes(term));
  const value = (key) => String(profile[key] || "").trim();

  if (hasTerm("horario", "horarios", "hours", "abierto", "open")) {
    return localized({ es: `Horario: ${value("hours")}`, en: `Business hours: ${value("hours")}`, pt: `Horário: ${value("hours")}` });
  }
  if (hasTerm("ubic", "where", "location", "direccion", "address", "jarabacoa")) {
    return localized({
      es: `Ubicación: ${value("address")}. Cobertura: ${value("coverage")}`,
      en: `Location: ${value("address")}. Coverage: ${value("coverage")}`,
      pt: `Localização: ${value("address")}. Cobertura: ${value("coverage")}`,
    });
  }
  if (hasTerm("servicio", "services", "ofrecen", "offer")) {
    return localized({ es: `Servicios: ${value("services")}`, en: `Services: ${value("services")}`, pt: `Serviços: ${value("services")}` });
  }
  if (hasTerm("zona", "zonas", "areas", "coverage", "cobertura", "trabajan", "work")) {
    return localized({ es: `Trabajamos en ${value("coverage")}`, en: `We serve ${value("coverage")}`, pt: `Atendemos ${value("coverage")}` });
  }
  if (hasTerm("idioma", "language", "portugues", "english", "ingles", "espanol")) {
    return localized({ es: `Idiomas disponibles: ${value("languages")}`, en: `Available languages: ${value("languages")}`, pt: `Idiomas disponíveis: ${value("languages")}` });
  }
  if (hasTerm("reserva", "booking", "airbnb")) {
    return localized({ es: value("reservationPolicy"), en: value("reservationPolicy"), pt: value("reservationPolicy") });
  }
  if (hasTerm("cita", "appointment", "reunion", "reuniao")) {
    return localized({ es: value("appointmentPolicy"), en: value("appointmentPolicy"), pt: value("appointmentPolicy") });
  }
  if (hasTerm("quienes", "quien es", "empresa", "about", "sobre", "meirah")) {
    return localized({ es: value("description"), en: value("description"), pt: value("description") });
  }
  if (hasTerm("correo", "email", "whatsapp", "telefono", "phone", "contato", "contact")) {
    return localized({
      es: `Puedes escribirnos al ${value("phone")} o a ${value("email")}.`,
      en: `You can contact us at ${value("phone")} or ${value("email")}.`,
      pt: `Você pode falar conosco pelo ${value("phone")} ou ${value("email")}.`,
    });
  }

  const questionWords = q.split(/[^a-z0-9]+/).filter((word) => word.length > 3);
  const faq = parseCompanyFaqs().find((item) =>
    questionWords.some((word) => normalizeSearchText(item.question).includes(word))
  );
  if (faq?.answer) return faq.answer;

  const additionalInfo = value("additionalInfo");
  return questionWords.some((word) => normalizeSearchText(additionalInfo).includes(word)) ? additionalInfo : "";
}

function getBotAnswer(question) {
  const q = question.toLowerCase();
  const rentals = state.properties.filter(shouldShowReservation).length;
  const sales = state.properties.filter(property => property.operations.includes("sale") && !["sold","reserved"].includes(property.status)).length;
  const searching = /busco|buscar|quiero comprar|looking for|procuro|quero comprar/.test(q);
  if (searching) {
    const types = ["villa", "casa", "apartamento", "terreno", "finca"];
    const type = types.find(item => q.includes(item));
    const offers = state.properties.filter(property => !["sold","reserved"].includes(property.status) && (!type || property.type.toLowerCase() === type));
    return offers.length ? offers.slice(0,3).map(property => getTitle(property) + " · " + property.zone + " · " + formatCurrency(primaryPrice(property,"all"))).join("\n") + "\n" + localized({es:"¿Buscas comprar o alquilar? Indica tu moneda y presupuesto.",en:"Buying or renting? Tell me your currency and budget.",pt:"Comprar ou alugar? Informe a moeda e o orçamento."}) : localized({es:"No encontré un inmueble disponible de ese tipo.",en:"No available property of that type found.",pt:"Não encontrei um imóvel disponível desse tipo."});
  }
  const profileAnswer = getCompanyProfileAnswer(question);

  if (profileAnswer) return profileAnswer;

  if (q.includes("hello") || q.includes("hola") || q.includes("buenas")) {
    return localized({
      es: "Hola. Soy MeirahBot. Puedo ayudarte con propiedades, reservas, calculadoras, ubicación y contacto.",
      en: "Hello. I am MeirahBot. I can help with properties, bookings, calculators, location, and contact.",
      pt: "Olá. Sou o MeirahBot. Posso ajudar com imóveis, reservas, calculadoras, localização e contato.",
    });
  }
  if (
    q.includes("whatsapp") ||
    q.includes("teléfono") ||
    q.includes("telefono") ||
    q.includes("phone") ||
    q.includes("contato") ||
    q.includes("contact")
  ) {
    return localized({
      es: `Puedes escribir por WhatsApp al ${BUSINESS_PHONE_DISPLAY} o dejar tus datos en el formulario de contacto.`,
      en: `You can message WhatsApp at ${BUSINESS_PHONE_DISPLAY} or leave your details in the contact form.`,
      pt: `Você pode escrever pelo WhatsApp em ${BUSINESS_PHONE_DISPLAY} ou deixar seus dados no formulário de contato.`,
    });
  }
  if (q.includes("ubic") || q.includes("where") || q.includes("location") || q.includes("jarabacoa")) {
    return localized({
      es: "Estamos en Av. Federico Basilis, Jarabacoa. Trabajamos Jarabacoa, La Vega y otras zonas de República Dominicana.",
      en: "We are on Av. Federico Basilis, Jarabacoa. We serve Jarabacoa, La Vega, and other Dominican Republic areas.",
      pt: "Estamos na Av. Federico Basilis, Jarabacoa. Atendemos Jarabacoa, La Vega e outras zonas da República Dominicana.",
    });
  }
  if (q.includes("reserva") || q.includes("airbnb") || q.includes("booking") || q.includes("alquiler")) {
    return localized({
      es: `Tenemos ${rentals} propiedades de alquiler. Abre una propiedad marcada En Alquiler y calcula fechas, huéspedes y cargos.`,
      en: `We have ${rentals} rental properties. Open a For Rent listing to estimate dates, guests, and charges.`,
      pt: `Temos ${rentals} imóveis para aluguel. Abra um imóvel marcado Para aluguel e estime datas, hóspedes e encargos.`,
    });
  }
  if (q.includes("cita") || q.includes("appointment") || q.includes("reuniao") || q.includes("reunião")) {
    return localized({
      es: "Puedes agendar una cita desde la sección Agenda tu cita. Elige motivo, modalidad, fecha, horario y asesor; luego puedes enviar el resumen por WhatsApp.",
      en: "You can schedule a meeting in the Schedule your meeting section. Choose the purpose, format, date, time, and advisor, then send the summary by WhatsApp.",
      pt: "Você pode agendar uma reunião na seção Agende sua reunião. Escolha motivo, modalidade, data, horário e assessor e envie o resumo pelo WhatsApp.",
    });
  }
  if (q.includes("precio") || q.includes("price") || q.includes("compr") || q.includes("venta")) {
    return localized({
      es: `Ahora mismo hay ${sales} opciones de compra. Puedes filtrar por precio, habitaciones, m² y zona.`,
      en: `There are ${sales} purchase options right now. You can filter by price, bedrooms, sqm, and area.`,
      pt: `Agora há ${sales} opções de compra. Você pode filtrar por preço, quartos, m² e zona.`,
    });
  }
  if (q.includes("financ") || q.includes("hipoteca") || q.includes("payment") || q.includes("pago")) {
    return localized({
      es: "La calculadora estima cuota mensual según precio, inicial, tasa y plazo. El auto-cobro real debe conectarse a una pasarela con autorización del cliente.",
      en: "The calculator estimates monthly payment by price, down payment, rate, and term. Real auto-payment must connect to a gateway with client authorization.",
      pt: "A calculadora estima o pagamento mensal por preço, entrada, taxa e prazo. A cobrança real precisa de uma passarela com autorização do cliente.",
    });
  }
  if (q.includes("admin") || q.includes("agregar")) {
    return localized({
      es: "El modo admin permite agregar, editar y eliminar propiedades en esta demo. En producción debe tener usuarios, roles e historial.",
      en: "Admin mode can add, edit, and delete properties in this demo. Production should include users, roles, and history.",
      pt: "O modo admin permite adicionar, editar e remover imóveis nesta demo. Em produção deve incluir usuários, funções e histórico.",
    });
  }
  if (q.includes("vender") || q.includes("vendo") || q.includes("sell") || q.includes("alquilar mi") || q.includes("rent my")) {
    return localized({
      es: "Si quieres vender o alquilar tu propiedad, podemos representarte como agente: precio, fotos, promoción, visitas, negociación y seguimiento.",
      en: "If you want to sell or rent your property, we can represent you as your agent: pricing, photos, promotion, showings, negotiation, and follow-up.",
      pt: "Se quiser vender ou alugar seu imóvel, podemos representá-lo como agente: preço, fotos, promoção, visitas, negociação e acompanhamento.",
    });
  }
  return localized({
    es: "Puedo responder sobre propiedades, reservas, calculadoras, ubicación, teléfono y proceso. Si quieres, dime zona, presupuesto y objetivo.",
    en: "I can answer about properties, bookings, calculators, location, phone, and process. Share area, budget, and goal.",
    pt: "Posso responder sobre imóveis, reservas, calculadoras, localização, telefone e processo. Se quiser, diga zona, orçamento e objetivo.",
  });
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

function validContactPhone(phone) {
  const value = String(phone || "").trim();
  const digits = value.replace(/\D/g, "");
  return /^[+0-9(). -]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
}

function saveMember(member) {
  const members = JSON.parse(localStorage.getItem(STORAGE.members) || "[]");
  const email = member.email.trim().toLowerCase();
  const previous = members.find(item => item.email.toLowerCase() === email);
  const next = members.filter(item => item.email.toLowerCase() !== email);
  next.push({ ...previous, ...member, email, createdAt: previous?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
  localStorage.setItem(STORAGE.members, JSON.stringify(next));
}

function legacyAppointmentStaffId(appointment) {
  const legacy = appointment.staffId || appointment.advisor;
  const mapping = {
    general: "staff-diego-cueto",
    diego: "staff-diego-cueto",
    investment: "staff-agent-demo",
    "staff-meirah-team": "staff-admin-meirah",
    "staff-laura-mendez": "staff-agent-demo",
  };
  if (mapping[legacy]) return mapping[legacy];
  if (state.staff.some((member) => member.id === legacy)) return legacy;
  return state.staff.find((member) => member.active && member.acceptsAppointments)?.id || "staff-diego-cueto";
}

function loadAppointments() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE.appointments) || "[]");
    if (!Array.isArray(saved)) return [];
    const appointments = saved.map((appointment, index) => {
      const staffId = legacyAppointmentStaffId(appointment);
      const staff = state.staff.find((member) => member.id === staffId);
      return {
        id: appointment.id || `appointment-${Date.now()}-${index}`,
        staffId,
        staffName: appointment.staffName || staff?.name || "Meirah Group",
        needType: appointment.needType || appointment.type || "buy",
        modality: appointment.modality || appointment.mode || "whatsapp",
        date: appointment.date || "",
        time: appointment.time || "",
        duration: Number(appointment.duration) || staff?.availability?.slotDuration || 60,
        clientName: appointment.clientName || appointment.name || "",
        clientPhone: appointment.clientPhone || appointment.phone || "",
        clientEmail: appointment.clientEmail || appointment.email || "",
        clientMessage: appointment.clientMessage || appointment.message || "",
        status: APPOINTMENT_STATUSES.includes(appointment.status) ? appointment.status : "pending",
        createdAt: appointment.createdAt || new Date().toISOString(),
      };
    });
    if (JSON.stringify(appointments) !== JSON.stringify(saved)) {
      localStorage.setItem(STORAGE.appointments, JSON.stringify(appointments));
    }
    return appointments;
  } catch {
    return [];
  }
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE.appointments, JSON.stringify(appointments));
}

function getAppointments() {
  return loadAppointments();
}

function saveAppointment(appointment) {
  const appointments = loadAppointments();
  appointments.push(appointment);
  saveAppointments(appointments);
}

function appointmentLocale() {
  return { es: "es-DO", en: "en-US", pt: "pt-BR" }[state.lang] || "es-DO";
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromKey(value) {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function formatAppointmentDate(value) {
  return new Intl.DateTimeFormat(appointmentLocale(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dateFromKey(value));
}

function formatAppointmentTime(value) {
  const [hours, minutes] = String(value).split(":").map(Number);
  return new Intl.DateTimeFormat(appointmentLocale(), {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, hours, minutes));
}

function appointmentTypeLabel(value) {
  const labels = {
    buy: "appointmentTypeBuy",
    sell: "appointmentTypeSell",
    rent: "appointmentTypeRent",
    invest: "appointmentTypeInvest",
    visit: "appointmentTypeVisit",
  };
  return text(labels[value] || "appointmentTypeBuy");
}

function appointmentModeLabel(value) {
  if (value === "whatsapp") return "WhatsApp";
  const labels = {
    call: "appointmentModeCall",
    video: "appointmentModeVideo",
    "in-person": "appointmentModeInPerson",
  };
  return text(labels[value] || "appointmentModeCall");
}

function currentAppointmentStaff() {
  const advisor = $("#appointmentAdvisor")?.value || "";
  return (
    state.staff.find(
      (member) =>
        member.id === advisor &&
        member.active === true &&
        member.acceptsAppointments === true &&
        member.availabilityConfigured === true
    ) || null
  );
}

function closeAppointmentSelectors() {
  openAppointmentSelector = "";
  $$("[data-appointment-selector-card]").forEach((card) => {
    const panel = $(".appointment-selector-panel", card);
    const toggle = $("[data-appointment-toggle]", card);
    card.classList.remove("is-open");
    setDisclosureState(panel, false);
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  });
}

function toggleAppointmentSelector(key) {
  if (!key) return;
  if (openAppointmentSelector === key) {
    closeAppointmentSelectors();
    return;
  }

  openAppointmentSelector = key;
  $$("[data-appointment-selector-card]").forEach((card) => {
    const currentKey = card.dataset.appointmentSelectorCard;
    const panel = $(".appointment-selector-panel", card);
    const toggle = $("[data-appointment-toggle]", card);
    const active = currentKey === key;
    card.classList.toggle("is-open", active);
    setDisclosureState(panel, active);
    if (toggle) toggle.setAttribute("aria-expanded", String(active));
  });
}

function hideAppointmentConfirmation() {
  const confirmation = $("#appointmentConfirmation");
  if (confirmation) confirmation.hidden = true;
}

function syncAppointmentSelectorValues() {
  const typeValue = $("input[name='appointmentType']:checked")?.value || "buy";
  const modeValue = $("input[name='appointmentMode']:checked")?.value || "whatsapp";
  const staff = currentAppointmentStaff();
  const typeTarget = $("#appointmentTypeValue");
  const modeTarget = $("#appointmentModeValue");
  const advisorTarget = $("#appointmentAdvisorValue");

  if (typeTarget) typeTarget.textContent = appointmentTypeLabel(typeValue);
  if (modeTarget) modeTarget.textContent = appointmentModeLabel(modeValue);
  if (advisorTarget) {
    advisorTarget.textContent = staff?.name || text("appointmentSelectAgentPlaceholder");
    advisorTarget.classList.toggle("is-placeholder", !staff);
  }
  renderAppointmentScheduleMeta();
  renderAppointmentSummary();
}

function renderAppointmentScheduleMeta() {
  const meta = $("#appointmentScheduleMeta");
  const duration = $("#appointmentDurationChip");
  const staff = currentAppointmentStaff();
  if (meta) {
    meta.textContent = staff
      ? localized({
          es: `Disponibilidad de ${staff.name}`,
          en: `${staff.name}'s availability`,
          pt: `Disponibilidade de ${staff.name}`,
        })
      : text("appointmentChooseStaffError");
  }
  if (duration) duration.textContent = staff ? `${staff.availability.slotDuration} min` : "--";
}

function renderAppointmentSummary() {
  const summary = $("#appointmentSummaryGrid");
  if (!summary) return;

  const staff = currentAppointmentStaff();
  const labels = localized({
    es: {
      need: "Motivo",
      mode: "Modalidad",
      agent: "Agente",
      date: "Fecha",
      time: "Hora",
      duration: "Duración",
    },
    en: {
      need: "Need",
      mode: "Format",
      agent: "Agent",
      date: "Date",
      time: "Time",
      duration: "Duration",
    },
    pt: {
      need: "Motivo",
      mode: "Modalidade",
      agent: "Agente",
      date: "Data",
      time: "Hora",
      duration: "Duração",
    },
  });

  const items = [
    {
      icon: "tags",
      label: labels.need,
      value: appointmentTypeLabel($("input[name='appointmentType']:checked")?.value || "buy"),
    },
    {
      icon: "phone-call",
      label: labels.mode,
      value: appointmentModeLabel($("input[name='appointmentMode']:checked")?.value || "whatsapp"),
    },
    {
      icon: "user-round",
      label: labels.agent,
      value: staff?.name || "--",
      placeholder: !staff,
    },
    {
      icon: "calendar-days",
      label: labels.date,
      value: selectedAppointmentDate ? formatAppointmentDate(selectedAppointmentDate) : "--",
      placeholder: !selectedAppointmentDate,
    },
    {
      icon: "clock-3",
      label: labels.time,
      value: selectedAppointmentTime ? formatAppointmentTime(selectedAppointmentTime) : "--",
      placeholder: !selectedAppointmentTime,
    },
    {
      icon: "timer",
      label: labels.duration,
      value: staff ? `${staff.availability.slotDuration} min` : "--",
      placeholder: !staff,
    },
  ];

  summary.innerHTML = items
    .map(
      (item) => `
        <article class="appointment-summary-item">
          <i data-lucide="${item.icon}"></i>
          <div class="appointment-summary-item-copy">
            <span>${escapeHtml(item.label)}</span>
            <strong class="${item.placeholder ? "is-placeholder" : ""}">${escapeHtml(item.value)}</strong>
          </div>
        </article>
      `
    )
    .join("");
  if (window.lucide) window.lucide.createIcons();
}

function appointmentAdvisorLabel(staffId) {
  return state.staff.find((member) => member.id === staffId)?.name || "Meirah Group";
}

function minutesFromTime(value) {
  const [hours, minutes] = String(value).split(":").map(Number);
  return hours * 60 + minutes;
}

function timeFromMinutes(value) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function appointmentDayKey(value) {
  const day = dateFromKey(value).getDay();
  return WEEKDAY_KEYS[(day + 6) % 7];
}

function getStaffAvailability(staffId, date) {
  const staff = state.staff.find((member) => member.id === staffId && member.active);
  if (!staff || !date || staff.availability.blockedDates.includes(date)) return [];
  return staff.availability.weekly[appointmentDayKey(date)] || [];
}

function appointmentRangesOverlap(startA, durationA, startB, endB) {
  const aStart = minutesFromTime(startA);
  const aEnd = aStart + Number(durationA);
  return aStart < minutesFromTime(endB) && aEnd > minutesFromTime(startB);
}

function isSlotBooked(staffId, date, time, duration) {
  return loadAppointments().some(
    (appointment) =>
      appointment.staffId === staffId &&
      appointment.date === date &&
      ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status) &&
      appointmentRangesOverlap(time, duration, appointment.time, timeFromMinutes(minutesFromTime(appointment.time) + appointment.duration))
  );
}

function isStaffSlotBlocked(staff, date, time, duration) {
  return staff.availability.blockedSlots.some(
    (slot) => slot.date === date && appointmentRangesOverlap(time, duration, slot.start, slot.end)
  );
}

function generateAvailableSlots(staffId, date, includeBooked = false) {
  const staff = state.staff.find((member) => member.id === staffId && member.active);
  if (!staff) return [];
  const duration = staff.availability.slotDuration;
  const slots = [];
  getStaffAvailability(staffId, date).forEach((range) => {
    const start = minutesFromTime(range.start);
    const end = minutesFromTime(range.end);
    for (let cursor = start; cursor + duration <= end; cursor += duration) {
      const time = timeFromMinutes(cursor);
      const booked = isSlotBooked(staffId, date, time, duration);
      const blocked = isStaffSlotBlocked(staff, date, time, duration);
      const past = isPastAppointmentSlot(date, time);
      if (includeBooked || (!booked && !blocked && !past)) {
        slots.push({ time, duration, booked, blocked, past });
      }
    }
  });
  return slots;
}

function isPastAppointmentSlot(date, time) {
  if (date !== dateKey(new Date())) return false;
  const [hours, minutes] = time.split(":").map(Number);
  const slotDate = dateFromKey(date);
  slotDate.setHours(hours, minutes, 0, 0);
  return slotDate <= new Date();
}

function hasAvailableAppointmentSlot(date, staffId) {
  return generateAvailableSlots(staffId, date).length > 0;
}

function staffRoleLabel(role) {
  return state.accessRoles.find((item) => item.id === role)?.name || role;
}

function renderStaffSelector() {
  const container = $("#appointmentStaffSelector");
  const input = $("#appointmentAdvisor");
  if (!container || !input) return;
  const activeStaff = state.staff.filter(
    (member) =>
      member.active &&
      member.acceptsAppointments === true &&
      member.availabilityConfigured === true
  );

  if (!activeStaff.length) {
    input.value = "";
    container.innerHTML = `<p class="appointment-empty-times">${text("appointmentNoStaff")}</p>`;
    syncAppointmentSelectorValues();
    return;
  }

  if (!activeStaff.some((member) => member.id === input.value)) input.value = "";
  container.innerHTML = activeStaff
    .map((member) => {
      const selected = member.id === input.value;
      const initials = member.name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
      const avatar = member.avatar
        ? `<img src="${escapeHtml(member.avatar)}" alt="" />`
        : `<span>${escapeHtml(initials)}</span>`;
      const publicRole = localized({ es: "Agente inmobiliario", en: "Real estate agent", pt: "Agente imobiliário" });
      return `
        <button class="appointment-staff-card${selected ? " is-selected" : ""}" type="button" data-select-staff="${member.id}" aria-pressed="${selected}">
          <span class="appointment-staff-avatar">${avatar}</span>
          <span class="appointment-staff-copy">
            <strong>${escapeHtml(member.name)}</strong>
            <small>${escapeHtml(publicRole)} · ${member.availability.slotDuration} min</small>
          </span>
          <i data-lucide="check"></i>
        </button>
      `;
    })
    .join("");
  if (window.lucide) window.lucide.createIcons();
  syncAppointmentSelectorValues();
}

function renderAppointmentCalendar() {
  const grid = $("#appointmentCalendarGrid");
  const weekdays = $("#appointmentWeekdays");
  const title = $("#appointment-calendar-title");
  const previous = $("#appointmentPrevMonth");
  const next = $("#appointmentNextMonth");
  if (!grid || !weekdays || !title || !previous || !next) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + 12, 1);
  const advisor = $("#appointmentAdvisor")?.value || "";
  const appointments = loadAppointments();
  const monthStart = new Date(appointmentCalendarMonth.getFullYear(), appointmentCalendarMonth.getMonth(), 1);
  const monthEnd = new Date(appointmentCalendarMonth.getFullYear(), appointmentCalendarMonth.getMonth() + 1, 0);
  const leadingDays = (monthStart.getDay() + 6) % 7;

  const monthLabel = new Intl.DateTimeFormat(appointmentLocale(), {
    month: "long",
    year: "numeric",
  }).format(monthStart);
  title.textContent = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
  previous.disabled = monthStart <= currentMonth;
  next.disabled = monthStart >= lastMonth;
  previous.setAttribute(
    "aria-label",
    localized({ es: "Mes anterior", en: "Previous month", pt: "Mês anterior" })
  );
  next.setAttribute("aria-label", localized({ es: "Mes siguiente", en: "Next month", pt: "Próximo mês" }));

  const monday = new Date(2026, 0, 5);
  weekdays.innerHTML = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return `<span>${new Intl.DateTimeFormat(appointmentLocale(), { weekday: "short" }).format(day)}</span>`;
  }).join("");

  const cells = Array.from({ length: leadingDays }, () => '<span class="appointment-calendar-spacer"></span>');
  for (let day = 1; day <= monthEnd.getDate(); day += 1) {
    const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), day);
    const value = dateKey(date);
    const outsideRange = date < today || date > new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
    const unavailable = !advisor || outsideRange || !hasAvailableAppointmentSlot(value, advisor);
    const selected = value === selectedAppointmentDate;
    const hasAppointments = appointments.some(
      (appointment) => appointment.staffId === advisor && appointment.date === value && ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)
    );
    const classes = ["appointment-day"];
    if (selected) classes.push("is-selected");
    if (hasAppointments) classes.push("has-appointments");
    cells.push(`
      <button
        class="${classes.join(" ")}"
        type="button"
        data-appointment-date="${value}"
        aria-label="${escapeHtml(formatAppointmentDate(value))}"
        aria-pressed="${selected}"
        ${unavailable ? "disabled" : ""}
      >${day}</button>
    `);
  }
  grid.innerHTML = cells.join("");
}

function renderAppointmentSlots() {
  const container = $("#appointmentTimeSlots");
  const selectedDateLabel = $("#appointmentSelectedDate");
  if (!container || !selectedDateLabel) return;

  const advisor = $("#appointmentAdvisor")?.value || "";
  if (!advisor) {
    selectedDateLabel.textContent = text("appointmentChooseStaffError");
    container.innerHTML = `<p class="appointment-empty-times">${text("appointmentChooseStaffError")}</p>`;
    syncAppointmentSelectorValues();
    return;
  }

  if (!selectedAppointmentDate) {
    selectedDateLabel.textContent = text("appointmentSelectDate");
    container.innerHTML = `<p class="appointment-empty-times">${text("appointmentSelectDate")}</p>`;
    syncAppointmentSelectorValues();
    return;
  }

  const slots = generateAvailableSlots(advisor, selectedAppointmentDate, true);
  selectedDateLabel.textContent = formatAppointmentDate(selectedAppointmentDate);
  if (!hasAvailableAppointmentSlot(selectedAppointmentDate, advisor)) {
    selectedAppointmentTime = "";
    container.innerHTML = `<p class="appointment-empty-times">${text("appointmentNoTimes")}</p>`;
    syncAppointmentSelectorValues();
    return;
  }

  container.innerHTML = slots
    .map((slot) => {
      const unavailable = slot.booked || slot.blocked || slot.past;
      const selected = slot.time === selectedAppointmentTime && !unavailable;
      return `
        <button
          class="appointment-time-slot${selected ? " is-selected" : ""}"
          type="button"
          data-appointment-time="${slot.time}"
          aria-pressed="${selected}"
          ${unavailable ? "disabled" : ""}
        >
          <span>${escapeHtml(formatAppointmentTime(slot.time))}</span>
          ${slot.booked ? `<small>${text("appointmentBooked")}</small>` : ""}
        </button>
      `;
    })
    .join("");
  syncAppointmentSelectorValues();
}

function renderAppointmentTimes() {
  renderAppointmentSlots();
}

function appointmentWhatsAppMessage(appointment) {
  const labels = localized({
    es: { intro: "Hola Meirah Group, deseo confirmar esta cita:", type: "Necesidad", mode: "Modalidad", date: "Fecha", time: "Hora", advisor: "Agente", name: "Cliente", phone: "Teléfono", email: "Correo", message: "Mensaje" },
    en: { intro: "Hello Meirah Group, I would like to confirm this appointment:", type: "Need", mode: "Format", date: "Date", time: "Time", advisor: "Agent", name: "Client", phone: "Phone", email: "Email", message: "Message" },
    pt: { intro: "Olá Meirah Group, desejo confirmar esta reunião:", type: "Necessidade", mode: "Modalidade", date: "Data", time: "Hora", advisor: "Agente", name: "Cliente", phone: "Telefone", email: "E-mail", message: "Mensagem" },
  });
  const lines = [
    labels.intro,
    "",
    `${labels.type}: ${appointmentTypeLabel(appointment.needType)}`,
    `${labels.mode}: ${appointmentModeLabel(appointment.modality)}`,
    `${labels.date}: ${formatAppointmentDate(appointment.date)}`,
    `${labels.time}: ${formatAppointmentTime(appointment.time)}`,
    `${labels.advisor}: ${appointment.staffName}`,
    `${labels.name}: ${appointment.clientName}`,
    `${labels.phone}: ${appointment.clientPhone}`,
  ];
  if (appointment.clientEmail) lines.push(`${labels.email}: ${appointment.clientEmail}`);
  if (appointment.clientMessage) lines.push(`${labels.message}: ${appointment.clientMessage}`);
  return lines.join("\n");
}

function renderAppointmentConfirmation(appointment = lastConfirmedAppointment) {
  const confirmation = $("#appointmentConfirmation");
  const summary = $("#appointmentConfirmationSummary");
  const whatsapp = $("#appointmentWhatsApp");
  if (!confirmation || !summary || !whatsapp) return;
  if (!appointment) {
    confirmation.hidden = true;
    return;
  }

  summary.innerHTML = `
    <span><strong>${escapeHtml(appointmentTypeLabel(appointment.needType))}</strong></span>
    <span>${escapeHtml(formatAppointmentDate(appointment.date))}</span>
    <span>${escapeHtml(formatAppointmentTime(appointment.time))}</span>
    <span>${escapeHtml(appointment.staffName)}</span>
  `;
  const staff = state.staff.find((member) => member.id === appointment.staffId);
  whatsapp.href = `https://wa.me/${staff?.phone || BUSINESS_WHATSAPP}?text=${encodeURIComponent(appointmentWhatsAppMessage(appointment))}`;
  confirmation.hidden = false;
  if (window.lucide) window.lucide.createIcons();
}

function handleAppointmentSubmit(form) {
  const validation = $("#appointmentValidation");
  const advisor = $("#appointmentAdvisor").value;
  const staff = state.staff.find(
    (member) =>
      member.id === advisor &&
      member.active === true &&
      member.acceptsAppointments === true &&
      member.availabilityConfigured === true
  );
  validation.textContent = "";

  if (!staff) {
    validation.textContent = text("appointmentChooseStaffError");
    return;
  }
  if (!selectedAppointmentDate) {
    validation.textContent = text("appointmentChooseDateError");
    return;
  }
  if (!selectedAppointmentTime) {
    validation.textContent = text("appointmentChooseTimeError");
    return;
  }
  if (isSlotBooked(advisor, selectedAppointmentDate, selectedAppointmentTime, staff.availability.slotDuration)) {
    validation.textContent = text("appointmentConflictError");
    selectedAppointmentTime = "";
    renderAppointmentTimes();
    return;
  }

  if (!$("#appointmentName").value.trim() || !validContactPhone($("#appointmentPhone").value)) {
    validation.textContent = localized({es:"Comprueba el nombre y el teléfono.",en:"Check your name and phone.",pt:"Verifique seu nome e telefone."});
    return;
  }
  const formData = new FormData(form);
  const appointment = {
    id: window.crypto?.randomUUID?.() || `appointment-${Date.now()}`,
    staffId: staff.id,
    staffName: staff.name,
    needType: formData.get("appointmentType"),
    modality: formData.get("appointmentMode"),
    date: selectedAppointmentDate,
    time: selectedAppointmentTime,
    duration: staff.availability.slotDuration,
    clientName: $("#appointmentName").value.trim(),
    clientPhone: $("#appointmentPhone").value.trim(),
    clientEmail: $("#appointmentEmail").value.trim(),
    clientMessage: $("#appointmentMessage").value.trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  saveAppointment(appointment);
  lastConfirmedAppointment = appointment;
  renderAppointmentConfirmation(appointment);
  form.reset();
  $("#appointmentAdvisor").value = "";
  selectedAppointmentDate = "";
  selectedAppointmentTime = "";
  appointmentCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  closeAppointmentSelectors();
  renderStaffSelector();
  renderAppointmentCalendar();
  renderAppointmentTimes();
  showToast(text("appointmentSaved"));
  $("#appointmentConfirmation").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function weekdayLabel(day) {
  const date = new Date(2026, 0, 5 + WEEKDAY_KEYS.indexOf(day));
  const label = new Intl.DateTimeFormat(appointmentLocale(), { weekday: "long" }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function weeklyDayEditorValue(ranges = []) {
  const normalizedRanges = (Array.isArray(ranges) ? ranges : [])
    .map(normalizeTimeRange)
    .filter(Boolean)
    .sort((a, b) => a.start.localeCompare(b.start));
  if (!normalizedRanges.length) return emptyStaffDayDraft();
  const blocks = [];
  for (let index = 0; index < normalizedRanges.length - 1 && blocks.length < 2; index += 1) {
    const current = normalizedRanges[index];
    const next = normalizedRanges[index + 1];
    if (current.end < next.start) blocks.push({ start: current.end, end: next.start });
  }
  while (blocks.length < 2) blocks.push({ start: "", end: "" });
  return {
    active: true,
    start: normalizedRanges[0].start,
    end: normalizedRanges[normalizedRanges.length - 1].end,
    blocks,
  };
}

function buildStaffWeeklyDraft(member) {
  const draft = emptyStaffWeeklyDraft();
  WEEKDAY_KEYS.forEach((day) => {
    draft[day] = weeklyDayEditorValue(member?.availability?.weekly?.[day]);
  });
  return draft;
}

function staffDayDraftToRanges(dayDraft) {
  if (!dayDraft?.active) return [];
  const start = dayDraft.start;
  const end = dayDraft.end;
  if (!/^\d{2}:\d{2}$/.test(start || "") || !/^\d{2}:\d{2}$/.test(end || "") || start >= end) return [];
  const workStart = minutesFromTime(start);
  const workEnd = minutesFromTime(end);
  const blocks = (Array.isArray(dayDraft.blocks) ? dayDraft.blocks : [])
    .map((block) => normalizeTimeRange(block))
    .filter(Boolean)
    .map((block) => ({ start: minutesFromTime(block.start), end: minutesFromTime(block.end) }))
    .filter((block) => block.start >= workStart && block.end <= workEnd && block.start < block.end)
    .sort((a, b) => a.start - b.start);

  const merged = [];
  blocks.forEach((block) => {
    const previous = merged[merged.length - 1];
    if (!previous || block.start > previous.end) {
      merged.push({ ...block });
      return;
    }
    previous.end = Math.max(previous.end, block.end);
  });

  const ranges = [];
  let cursor = workStart;
  merged.slice(0, 2).forEach((block) => {
    if (cursor < block.start) ranges.push({ start: timeFromMinutes(cursor), end: timeFromMinutes(block.start) });
    cursor = Math.max(cursor, block.end);
  });
  if (cursor < workEnd) ranges.push({ start: timeFromMinutes(cursor), end: timeFromMinutes(workEnd) });
  return ranges.filter((range) => range.start < range.end);
}

function currentStaffDayDraft() {
  if (!staffWeeklyDraft[selectedStaffScheduleDay]) staffWeeklyDraft[selectedStaffScheduleDay] = emptyStaffDayDraft();
  return staffWeeklyDraft[selectedStaffScheduleDay];
}

function syncStaffWeeklyDraftFromPanel() {
  const dayDraft = currentStaffDayDraft();
  const activeInput = $("#staffDayActiveInput");
  if (!activeInput) return;
  dayDraft.active = activeInput.checked;
  dayDraft.start = $("#staffDayStartInput")?.value || "09:00";
  dayDraft.end = $("#staffDayEndInput")?.value || "17:00";
  dayDraft.blocks = [0, 1].map((index) => ({
    start: $(`[data-staff-block-start="${index}"]`)?.value || "",
    end: $(`[data-staff-block-end="${index}"]`)?.value || "",
  }));
}

function staffWeekdayStatus(dayDraft) {
  if (!dayDraft?.active) {
    return localized({
      es: "Sin disponibilidad",
      en: "Unavailable",
      pt: "Indisponível",
    });
  }
  const ranges = staffDayDraftToRanges(dayDraft);
  if (!ranges.length) {
    return localized({
      es: "Sin horarios válidos",
      en: "No valid hours",
      pt: "Sem horários válidos",
    });
  }
  return `${formatAppointmentTime(ranges[0].start)} - ${formatAppointmentTime(ranges[ranges.length - 1].end)}`;
}

function renderStaffWeeklySchedule(member) {
  if (member) {
    staffWeeklyDraft = buildStaffWeeklyDraft(member);
    const firstAvailableDay = WEEKDAY_KEYS.find((day) => staffWeeklyDraft[day]?.active) || WEEKDAY_KEYS[0];
    selectedStaffScheduleDay = staffWeeklyDraft[selectedStaffScheduleDay]?.active ? selectedStaffScheduleDay : firstAvailableDay;
  }

  const container = $("#staffWeeklySchedule");
  if (!container) return;
  const dayDraft = currentStaffDayDraft();
  container.innerHTML = `
    <div class="staff-weekday-grid">
      ${WEEKDAY_KEYS.map((day) => {
        const draft = staffWeeklyDraft[day] || emptyStaffDayDraft();
        return `
          <button
            class="staff-weekday-button${day === selectedStaffScheduleDay ? " is-selected" : ""}${draft.active ? "" : " is-inactive"}"
            type="button"
            data-select-staff-day="${day}"
          >
            <strong>${escapeHtml(weekdayShortLabel(day))}</strong>
            <small>${escapeHtml(staffWeekdayStatus(draft))}</small>
          </button>
        `;
      }).join("")}
    </div>
    <div class="staff-day-detail-panel">
      <div class="staff-day-detail-header">
        <div>
          <h5>${escapeHtml(weekdayLabel(selectedStaffScheduleDay))}</h5>
          <p>${escapeHtml(localized({
            es: "Lo no bloqueado dentro de la jornada quedará disponible automáticamente.",
            en: "Any unblocked time within the workday stays available automatically.",
            pt: "Tudo o que não for bloqueado dentro da jornada ficará disponível automaticamente.",
          }))}</p>
        </div>
        <label class="staff-day-toggle">
          <input id="staffDayActiveInput" type="checkbox" ${dayDraft.active ? "checked" : ""} />
          <span>${escapeHtml(localized({
            es: "Disponible este día",
            en: "Available this day",
            pt: "Disponível neste dia",
          }))}</span>
        </label>
      </div>
      <div class="staff-day-detail-grid">
        <label>
          <span>${escapeHtml(localized({ es: "Inicio", en: "Start", pt: "Início" }))}</span>
          <input id="staffDayStartInput" type="time" value="${dayDraft.start}" ${dayDraft.active ? "" : "disabled"} />
        </label>
        <label>
          <span>${escapeHtml(localized({ es: "Fin", en: "End", pt: "Fim" }))}</span>
          <input id="staffDayEndInput" type="time" value="${dayDraft.end}" ${dayDraft.active ? "" : "disabled"} />
        </label>
      </div>
      <div class="staff-day-block-list">
        ${dayDraft.blocks.map((block, index) => `
          <article class="staff-day-block-item">
            <h5>${escapeHtml(localized({
              es: `Bloqueo ${index + 1}`,
              en: `Block ${index + 1}`,
              pt: `Bloqueio ${index + 1}`,
            }))}</h5>
            <p>${escapeHtml(localized({
              es: "Usa estos rangos para marcar ausencias, reuniones o pausas.",
              en: "Use these windows for meetings, breaks, or offline time.",
              pt: "Use essas janelas para reuniões, pausas ou indisponibilidade.",
            }))}</p>
            <div class="staff-day-block-grid">
              <label>
                <span>${escapeHtml(localized({ es: "Desde", en: "From", pt: "De" }))}</span>
                <input type="time" data-staff-block-start="${index}" value="${block.start}" ${dayDraft.active ? "" : "disabled"} />
              </label>
              <label>
                <span>${escapeHtml(localized({ es: "Hasta", en: "To", pt: "Até" }))}</span>
                <input type="time" data-staff-block-end="${index}" value="${block.end}" ${dayDraft.active ? "" : "disabled"} />
              </label>
            </div>
          </article>
        `).join("")}
      </div>
    </div>
  `;
}

function staffListForSession() {
  const current = currentStaffMember();
  if (!current) return [];
  if (hasStaffPermission("manageStaff")) return state.staff;
  return hasStaffPermission("ownAvailability")
    ? state.staff.filter((member) => member.id === current.id)
    : [];
}

function renderStaffAssignmentOptions(member) {
  const roleSelect = $("#staffRoleInput");
  const categorySelect = $("#staffCategoryInput");
  if (roleSelect) {
    roleSelect.innerHTML = state.accessRoles
      .map((role) => `<option value="${escapeHtml(role.id)}">${escapeHtml(role.name)}</option>`)
      .join("");
    roleSelect.value = member?.role || state.accessRoles[0]?.id || "";
  }
  if (categorySelect) {
    categorySelect.innerHTML = state.staffCategories
      .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`)
      .join("");
    categorySelect.value = member?.categoryId || state.staffCategories[0]?.id || "";
  }
}

function renderAccessPermissionGrid(role) {
  const container = $("#accessPermissionGrid");
  if (!container || !role) return;
  container.innerHTML = STAFF_PERMISSION_DEFINITIONS.map(
    ({ key, label }) => `
      <label class="permission-chip${role.permissions[key] ? " is-enabled" : ""}">
        <input type="checkbox" data-role-permission="${key}" ${role.permissions[key] ? "checked" : ""} />
        <span><b class="permission-symbol" aria-hidden="true">${role.permissions[key] ? "✓" : "×"}</b>${escapeHtml(label)}</span>
      </label>
    `
  ).join("");
  window.lucide?.createIcons();
}

function renderAccessManagement(selectedRoleId = $("#accessRoleSelect")?.value) {
  const canManage = hasStaffPermission("manageStaff");
  const managementGrid = document.querySelector(".access-management-grid");
  if (managementGrid) managementGrid.hidden = !canManage;
  if ($("#accessUserCount")) $("#accessUserCount").textContent = String(state.staff.length);
  if ($("#accessRoleCount")) $("#accessRoleCount").textContent = String(state.accessRoles.length);
  if ($("#accessCategoryCount")) $("#accessCategoryCount").textContent = String(state.staffCategories.length);

  renderStaffAssignmentOptions(state.staff.find((member) => member.id === $("#staffIdInput")?.value));
  if (!canManage) return;

  const roleSelect = $("#accessRoleSelect");
  const role = state.accessRoles.find((item) => item.id === selectedRoleId) || state.accessRoles[0];
  roleSelect.innerHTML = state.accessRoles.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join("");
  if (role) {
    roleSelect.value = role.id;
    $("#accessRoleName").value = role.name;
    $("#accessRoleColor").value = role.color;
    renderAccessPermissionGrid(role);
  }

  const categoryList = $("#accessCategoryList");
  categoryList.innerHTML = state.staffCategories.map((category) => {
    const total = state.staff.filter((member) => member.categoryId === category.id).length;
    return `<div class="category-row"><span class="category-dot" style="--category-color:${escapeHtml(category.color)}"></span><strong>${escapeHtml(category.name)}</strong><small>${total}</small><button type="button" data-delete-category="${escapeHtml(category.id)}" aria-label="Eliminar ${escapeHtml(category.name)}"><i data-lucide="x"></i></button></div>`;
  }).join("");
  window.lucide?.createIcons();
}

function renderStaffAdminList(selectedId = $("#staffIdInput")?.value) {
  const container = $("#staffAdminList");
  if (!container) return;
  container.innerHTML = staffListForSession()
    .map((member) => {
      const initials = member.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
      const role = state.accessRoles.find((item) => item.id === member.role);
      const category = state.staffCategories.find((item) => item.id === member.categoryId);
      return `
        <button class="staff-admin-list-item${member.id === selectedId ? " is-selected" : ""}" type="button" data-edit-staff="${member.id}">
          <span class="appointment-staff-avatar">${member.avatar ? `<img src="${escapeHtml(member.avatar)}" alt="" />` : `<span>${escapeHtml(initials)}</span>`}</span>
          <span><strong>${escapeHtml(member.name)}</strong><small><b class="role-dot" style="--role-color:${escapeHtml(role?.color || "#1e2e47")}"></b>${escapeHtml(staffRoleLabel(member.role))}${category ? ` · ${escapeHtml(category.name)}` : ""}</small></span>
        </button>
      `;
    })
    .join("");
}

function setStaffProfileFieldsDisabled(disabled) {
  [
    "#staffNameInput",
    "#staffUsernameInput",
    "#staffRoleInput",
    "#staffCategoryInput",
    "#staffPhoneInput",
    "#staffEmailInput",
    "#staffAvatarInput",
    "#staffAvatarFileInput",
    "#staffActiveInput",
    "#staffAvatarUseFile",
    "#staffAvatarClear",
  ].forEach((selector) => {
    const field = $(selector);
    if (field) field.disabled = disabled;
  });
}

function fillStaffAdminForm(member) {
  if (!member) return;
  renderStaffAssignmentOptions(member);
  $("#staffIdInput").value = member.id;
  $("#staffNameInput").value = member.name;
  $("#staffUsernameInput").value = member.username;
  $("#staffRoleInput").value = member.role;
  $("#staffCategoryInput").value = member.categoryId;
  $("#staffPhoneInput").value = formatStaffPhone(member.phone);
  $("#staffEmailInput").value = member.email;
  setStaffAvatarValue(member.avatar);
  $("#staffDurationInput").value = String(member.availability.slotDuration);
  $("#staffActiveInput").checked = member.active;
  $("#staffAcceptsAppointmentsInput").checked = member.acceptsAppointments;
  $("#staffAvailabilityConfiguredInput").checked = member.availabilityConfigured;
  $("#staffBlockedDatesInput").value = member.availability.blockedDates.join("\n");
  staffBlockedSlotsDraft = structuredClone(member.availability.blockedSlots);
  renderStaffWeeklySchedule(member);
  renderStaffAdminList(member.id);

  const agentOnly = !hasStaffPermission("manageStaff");
  setStaffProfileFieldsDisabled(agentOnly);
  $("#newStaffMember").hidden = !hasStaffPermission("manageStaff");
  $("#deleteStaffMember").hidden = !hasStaffPermission("manageStaff");
  renderAccessManagement();
}

function newStaffDraft() {
  return normalizeStaffMember({
    id: `staff-${Date.now()}`,
    name: "",
    username: "",
    role: "advisor",
    categoryId: state.staffCategories[0]?.id || "commercial",
    permissions: defaultStaffPermissions("advisor"),
    active: true,
    acceptsAppointments: false,
    availabilityConfigured: false,
    phone: BUSINESS_WHATSAPP,
    email: "",
    avatar: "",
    availability: { slotDuration: 60, weekly: emptyWeeklyAvailability(), blockedDates: [], blockedSlots: [] },
  });
}

function collectStaffWeeklyAvailability() {
  syncStaffWeeklyDraftFromPanel();
  return Object.fromEntries(WEEKDAY_KEYS.map((day) => [day, staffDayDraftToRanges(staffWeeklyDraft[day])]));
}

function collectStaffFromForm(existing) {
  const blockedDates = $("#staffBlockedDatesInput")
    .value.split(/[\s,;]+/)
    .map((date) => date.trim())
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
  const role = $("#staffRoleInput").value;
  const fullName = $("#staffNameInput").value.trim().replace(/\s+/g, " ");
  const generatedUsername = fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.|\.$/g, "");
  return normalizeStaffMember({
    id: existing?.id || $("#staffIdInput").value || `staff-${Date.now()}`,
    name: fullName,
    username: generatedUsername || $("#staffUsernameInput").value.trim(),
    role,
    categoryId: $("#staffCategoryInput").value,
    permissions: defaultStaffPermissions(role),
    active: $("#staffActiveInput").checked,
    acceptsAppointments: $("#staffAcceptsAppointmentsInput").checked,
    availabilityConfigured: $("#staffAvailabilityConfiguredInput").checked,
    phone: $("#staffPhoneInput").value,
    email: $("#staffEmailInput").value,
    avatar: $("#staffAvatarInput").value.trim(),
    availability: {
      slotDuration: Number($("#staffDurationInput").value),
      weekly: collectStaffWeeklyAvailability(),
      blockedDates,
      blockedSlots: existing?.availability?.blockedSlots || staffBlockedSlotsDraft,
    },
  });
}

function setupStaffAdmin(selectedId) {
  const section = $("#staffAdminSection");
  const current = currentStaffMember();
  if (!section || !current) return;
  section.hidden = !(hasStaffPermission("manageStaff") || hasStaffPermission("ownAvailability"));
  if (section.hidden) return;
  const available = staffListForSession();
  const member = available.find((item) => item.id === selectedId) || available[0];
  renderStaffAdminList(member?.id);
  if (member) fillStaffAdminForm(member);
}

function appointmentStatusLabel(status) {
  return text(
    {
      pending: "appointmentStatusPending",
      confirmed: "appointmentStatusConfirmed",
      cancelled: "appointmentStatusCancelled",
      completed: "appointmentStatusCompleted",
    }[status] || "appointmentStatusPending"
  );
}

function appointmentVisibleToSession(appointment) {
  const current = currentStaffMember();
  if (!current) return false;
  if (!hasStaffPermission("viewAppointments")) return false;
  return hasStaffPermission("manageAppointments") || appointment.staffId === current.id;
}

function populateAppointmentAdminStaffFilter() {
  const select = $("#appointmentAdminStaffFilter");
  const current = currentStaffMember();
  if (!select || !current) return;
  const ownOnly = !hasStaffPermission("manageAppointments");
  const members = ownOnly ? state.staff.filter((member) => member.id === current.id) : state.staff;
  select.innerHTML = `${ownOnly ? "" : `<option value="all">${text("optionAll")}</option>`}${members
    .map((member) => `<option value="${member.id}">${escapeHtml(member.name)}</option>`)
    .join("")}`;
  if (ownOnly) select.value = current.id;
}

function normalizeCrmLead(lead, index = 0) {
  const createdAt = lead?.createdAt || new Date().toISOString();
  return {
    id: String(lead?.id || `lead-${Date.now()}-${index}`),
    name: repairMojibakeText(String(lead?.name || "")).trim(),
    phone: String(lead?.phone || "").trim(),
    email: String(lead?.email || "").trim(),
    interest: repairMojibakeText(String(lead?.interest || "")).trim(),
    message: repairMojibakeText(String(lead?.message || "")).trim(),
    stage: CRM_STAGES.some((stage) => stage.id === lead?.stage) ? lead.stage : "new",
    priority: CRM_PRIORITIES.includes(lead?.priority) ? lead.priority : "medium",
    assigneeId: String(lead?.assigneeId || ""),
    notes: repairMojibakeText(String(lead?.notes || "")).trim(),
    followUpDate: /^\d{4}-\d{2}-\d{2}$/.test(lead?.followUpDate || "") ? lead.followUpDate : "",
    source: String(lead?.source || "Formulario web"),
    consentAt: lead?.consentAt || null,
    createdAt,
    updatedAt: lead?.updatedAt || createdAt,
  };
}

function loadLeads() {
  try {
    const leads = JSON.parse(localStorage.getItem(STORAGE.leads) || "[]");
    const normalized = Array.isArray(leads) ? leads.map(normalizeCrmLead) : [];
    localStorage.setItem(STORAGE.leads, JSON.stringify(normalized));
    return normalized;
  } catch {
    return [];
  }
}

function saveLeads(leads) {
  const normalized = leads.map(normalizeCrmLead);
  localStorage.setItem(STORAGE.leads, JSON.stringify(normalized));
  return normalized;
}

function crmStageLabel(stageId) {
  return CRM_STAGES.find((stage) => stage.id === stageId)?.label || stageId;
}

function crmPriorityLabel(priority) {
  return { high: "Alta", medium: "Media", low: "Baja" }[priority] || priority;
}

function crmAssigneeName(lead) {
  return state.staff.find((member) => member.id === lead.assigneeId)?.name || "Sin asignar";
}

function crmFilteredLeads() {
  const query = $("#crmSearch")?.value.trim().toLocaleLowerCase("es") || "";
  const assignee = $("#crmAssigneeFilter")?.value ?? "all";
  const priority = $("#crmPriorityFilter")?.value || "all";
  return loadLeads().filter((lead) => {
    const haystack = `${lead.name} ${lead.phone} ${lead.email} ${lead.interest}`.toLocaleLowerCase("es");
    return (!query || haystack.includes(query))
      && (assignee === "all" || lead.assigneeId === assignee)
      && (priority === "all" || lead.priority === priority);
  });
}

function populateCrmStaffOptions() {
  const activeStaff = state.staff.filter((member) => member.active);
  const filter = $("#crmAssigneeFilter");
  const editor = $("#crmLeadAssignee");
  if (filter) {
    const current = filter.value ?? "all";
    filter.innerHTML = `<option value="all">Todos</option><option value="">Sin asignar</option>${activeStaff
      .map((member) => `<option value="${escapeHtml(member.id)}">${escapeHtml(member.name)}</option>`)
      .join("")}`;
    filter.value = [...filter.options].some((option) => option.value === current) ? current : "all";
  }
  if (editor) {
    editor.innerHTML = `<option value="">Sin asignar</option>${activeStaff
      .map((member) => `<option value="${escapeHtml(member.id)}">${escapeHtml(member.name)}</option>`)
      .join("")}`;
  }
}

function renderCrmSummary(leads) {
  const summary = $("#crmSummary");
  if (!summary) return;
  const pending = leads.filter((lead) => lead.followUpDate && lead.followUpDate <= formatDateInput(new Date()) && lead.stage !== "closed").length;
  const closed = leads.filter((lead) => lead.stage === "closed").length;
  summary.innerHTML = `
    <div><strong>${leads.length}</strong><span>Total</span></div>
    <div><strong>${leads.filter((lead) => lead.stage === "new").length}</strong><span>Nuevos</span></div>
    <div><strong>${pending}</strong><span>Seguimientos</span></div>
    <div><strong>${closed}</strong><span>Cierres</span></div>
  `;
}

function renderCrmBoard() {
  const board = $("#crmBoard");
  if (!board) return;
  const leads = crmFilteredLeads().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  renderCrmSummary(loadLeads());
  board.innerHTML = CRM_STAGES.map((stage) => {
    const stageLeads = leads.filter((lead) => lead.stage === stage.id);
    return `
      <section class="crm-column" data-crm-stage="${stage.id}">
        <header><span><i data-lucide="${stage.icon}"></i>${stage.label}</span><b>${stageLeads.length}</b></header>
        <div class="crm-column-list">
          ${stageLeads.length ? stageLeads.map((lead) => `
            <button class="crm-card priority-${lead.priority}" type="button" data-edit-crm-lead="${escapeHtml(lead.id)}">
              <span class="crm-card-top"><strong>${escapeHtml(lead.name || "Sin nombre")}</strong><small>${crmPriorityLabel(lead.priority)}</small></span>
              <span>${escapeHtml(lead.interest || "Sin interés definido")}</span>
              <span class="crm-card-meta"><i data-lucide="user-round"></i>${escapeHtml(crmAssigneeName(lead))}</span>
              ${lead.followUpDate ? `<time class="${lead.followUpDate <= formatDateInput(new Date()) && lead.stage !== "closed" ? "is-due" : ""}"><i data-lucide="clock-3"></i>${escapeHtml(formatAppointmentDate(lead.followUpDate))}</time>` : ""}
            </button>
          `).join("") : `<p class="crm-column-empty">Sin contactos</p>`}
        </div>
      </section>
    `;
  }).join("");
  window.lucide?.createIcons();
}

function openCrmEditor(lead) {
  const editor = $("#crmEditor");
  if (!editor) return;
  const isNew = !lead?.id;
  const draft = normalizeCrmLead(lead || {
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    stage: "new",
    priority: "medium",
    assigneeId: currentStaffMember()?.id || "",
  });
  populateCrmStaffOptions();
  $("#crmEditorTitle").textContent = isNew ? "Nuevo prospecto" : draft.name || "Editar contacto";
  $("#crmLeadId").value = isNew ? "" : draft.id;
  $("#crmLeadName").value = draft.name;
  $("#crmLeadPhone").value = draft.phone;
  $("#crmLeadEmail").value = draft.email;
  $("#crmLeadInterest").value = draft.interest;
  $("#crmLeadStage").innerHTML = CRM_STAGES.map((stage) => `<option value="${stage.id}">${stage.label}</option>`).join("");
  $("#crmLeadStage").value = draft.stage;
  $("#crmLeadAssignee").value = draft.assigneeId;
  $("#crmLeadPriority").value = draft.priority;
  $("#crmLeadFollowUp").value = draft.followUpDate;
  $("#crmLeadNotes").value = draft.notes || draft.message;
  $("#crmDeleteLead").hidden = isNew;
  const digits = draft.phone.replace(/\D/g, "");
  $("#crmWhatsApp").hidden = !digits;
  $("#crmWhatsApp").href = digits ? `https://wa.me/${digits}?text=${encodeURIComponent(`Hola ${draft.name || ""}, te contactamos de Meirah Group.`)}` : "#";
  editor.hidden = false;
  $("#crmLeadName").focus();
  window.lucide?.createIcons();
}

function collectCrmLead(existing) {
  const now = new Date().toISOString();
  return normalizeCrmLead({
    ...existing,
    id: existing?.id || `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: $("#crmLeadName").value,
    phone: $("#crmLeadPhone").value,
    email: $("#crmLeadEmail").value,
    interest: $("#crmLeadInterest").value,
    stage: $("#crmLeadStage").value,
    assigneeId: $("#crmLeadAssignee").value,
    priority: $("#crmLeadPriority").value,
    followUpDate: $("#crmLeadFollowUp").value,
    notes: $("#crmLeadNotes").value,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    source: existing?.source || "Registro manual",
  });
}

function setupCrmAdmin() {
  const section = $("#crmAdminSection");
  if (!section || !currentStaffMember()) return;
  section.hidden = !hasStaffPermission("viewLeads");
  if (section.hidden) return;
  populateCrmStaffOptions();
  renderCrmBoard();
}

function appointmentIsArchived(appointment) {
  const appointmentDate = parseDateOnly(appointment?.date);
  if (!appointmentDate) return false;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 7);
  return appointmentDate < cutoff;
}

function renderAppointmentAdmin() {
  const container = $("#appointmentAdminList");
  if (!container || !currentStaffMember()) return;
  const staffFilter = $("#appointmentAdminStaffFilter")?.value || "all";
  const dateFilter = $("#appointmentAdminDateFilter")?.value || "";
  const statusFilter = $("#appointmentAdminStatusFilter")?.value || "all";
  const modeFilter = $("#appointmentAdminModeFilter")?.value || "all";
  const showHistory = $("#appointmentHistoryToggle")?.getAttribute("aria-pressed") === "true";
  const visibleAppointments = loadAppointments().filter(appointmentVisibleToSession);
  const archivedCount = visibleAppointments.filter(appointmentIsArchived).length;
  const historyButton = $("#appointmentHistoryToggle");
  const historyLabel = $("#appointmentHistoryToggleLabel");
  if (historyButton) {
    historyButton.disabled = archivedCount === 0 && !showHistory;
    historyButton.classList.toggle("is-active", showHistory);
  }
  if (historyLabel) historyLabel.textContent = showHistory ? "Volver a recientes" : `Historial · ${archivedCount}`;

  const appointments = visibleAppointments
    .filter((appointment) => showHistory ? appointmentIsArchived(appointment) : !appointmentIsArchived(appointment))
    .filter((appointment) => staffFilter === "all" || appointment.staffId === staffFilter)
    .filter((appointment) => !dateFilter || appointment.date === dateFilter)
    .filter((appointment) => statusFilter === "all" || appointment.status === statusFilter)
    .filter((appointment) => modeFilter === "all" || appointment.modality === modeFilter)
    .sort((a, b) => showHistory
      ? `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)
      : `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  if (!appointments.length) {
    container.innerHTML = `<p class="admin-empty-state">${showHistory ? "No hay citas archivadas con estos filtros." : localized({ es: "No hay citas recientes con estos filtros.", en: "No recent appointments match these filters.", pt: "Não há reuniões recentes com estes filtros." })}</p>`;
    return;
  }

  container.innerHTML = appointments
    .map(
      (appointment) => `
        <article class="appointment-admin-item" data-admin-appointment="${appointment.id}">
          <div class="appointment-admin-item-main">
            <span class="appointment-status-badge status-${appointment.status}">${escapeHtml(appointmentStatusLabel(appointment.status))}</span>
            <h4>${escapeHtml(appointment.clientName || localized({ es: "Cliente", en: "Client", pt: "Cliente" }))}</h4>
            <p>${escapeHtml(appointment.staffName)} · ${escapeHtml(appointmentTypeLabel(appointment.needType))} · ${escapeHtml(appointmentModeLabel(appointment.modality))}</p>
            <strong>${escapeHtml(formatAppointmentDate(appointment.date))} · ${escapeHtml(formatAppointmentTime(appointment.time))} · ${appointment.duration} min</strong>
            <small>${escapeHtml(appointment.clientPhone)}${appointment.clientEmail ? ` · ${escapeHtml(appointment.clientEmail)}` : ""}</small>
            ${appointment.clientMessage ? `<blockquote>${escapeHtml(appointment.clientMessage)}</blockquote>` : ""}
          </div>
          <label class="appointment-status-control">
            <span>${text("appointmentFilterStatus")}</span>
            <select data-appointment-status="${appointment.id}" ${hasStaffPermission("manageAppointments") ? "" : "disabled"}>
              ${APPOINTMENT_STATUSES.map((status) => `<option value="${status}" ${status === appointment.status ? "selected" : ""}>${escapeHtml(appointmentStatusLabel(status))}</option>`).join("")}
            </select>
          </label>
        </article>
      `
    )
    .join("");
}

function setupAppointmentAdmin() {
  const section = $("#appointmentAdminSection");
  if (!currentStaffMember() || !section) return;
  section.hidden = !hasStaffPermission("viewAppointments");
  if (section.hidden) return;
  populateAppointmentAdminStaffFilter();
  renderAppointmentAdmin();
  renderCrmBoard();
}

function updateAppointmentStatus(id, status) {
  if (!hasStaffPermission("manageAppointments") || !APPOINTMENT_STATUSES.includes(status)) return;
  const appointments = loadAppointments();
  const appointment = appointments.find((item) => item.id === id && appointmentVisibleToSession(item));
  if (!appointment) return;
  if (ACTIVE_APPOINTMENT_STATUSES.includes(status) && appointments.some(other => other.id !== id && other.staffId === appointment.staffId && other.date === appointment.date && ACTIVE_APPOINTMENT_STATUSES.includes(other.status) && appointmentRangesOverlap(appointment.time, appointment.duration, other.time, timeFromMinutes(minutesFromTime(other.time) + other.duration)))) {
    showToast(text("appointmentConflictError"));
    renderAppointmentAdmin();
    return;
  }
  appointment.status = status;
  saveAppointments(appointments);
  renderAppointmentAdmin();
  renderAppointmentCalendar();
  renderAppointmentSlots();
  showToast(
    localized({
      es: `Cita marcada como ${appointmentStatusLabel(status).toLowerCase()}.`,
      en: `Appointment marked ${appointmentStatusLabel(status).toLowerCase()}.`,
      pt: `Reunião marcada como ${appointmentStatusLabel(status).toLowerCase()}.`,
    })
  );
}

function openStaffLogin() {
  $("#staffLoginError").textContent = "";
  const profiles = $("#staffLoginProfiles");
  if (profiles) {
    profiles.innerHTML = state.staff
      .filter((member) => member.active)
      .map((member) => `<option value="${escapeHtml(member.name)}"></option>`)
      .join("");
  }
  openAccessibleModal($("#staffLoginModal"), "#staffLoginUsername");
}

function closeStaffLogin() {
  closeAccessibleModal($("#staffLoginModal"));
  $("#staffLoginForm").reset();
  $("#staffLoginError").textContent = "";
}

async function completeStaffLogin(member) {
  saveStaffSession(member);
  closeStaffLogin();
  const panel = $("#adminPanel");
  panel.hidden = false;
  if (member.mustChangePassword) {
    panel.classList.add("is-password-locked");
    const status = $("#staffPasswordSetupStatus");
    if (status) status.textContent = "Cambia tu contraseña antes de continuar con el panel."; 
    $("#staffNewPassword")?.focus();
    panel.scrollIntoView({ behavior: "smooth" });
    showToast("Debes cambiar tu contraseña para continuar.");
    return;
  }
  panel.classList.remove("is-password-locked");
  if(hasStaffPermission("manageProperties")&&window.meirahSupabase){try{await hydrateAdminInventory();}catch(error){console.error("Admin inventory load failed",error);showToast("No se pudo cargar el inventario remoto.");}}
  setupAdmin();
  panel.scrollIntoView({ behavior: "smooth" });
  showToast(
    localized({
      es: `Sesión iniciada como ${member.name}.`,
      en: `Signed in as ${member.name}.`,
      pt: `Sessão iniciada como ${member.name}.`,
    })
  );
}

function setupStaffLogin() {
  const current = currentStaffMember();
  $("#adminToggle").setAttribute(
    "aria-label",
    current
      ? localized({ es: `Panel interno: ${current.name}`, en: `Internal panel: ${current.name}`, pt: `Painel interno: ${current.name}` })
      : localized({ es: "Iniciar sesión interna", en: "Internal sign in", pt: "Entrar no painel interno" })
  );
}

function applyAdminPermissions() {
  const current = currentStaffMember();
  if (!current) return;
  $("#propertyAdminArea").hidden = !hasStaffPermission("manageProperties");
  for (const id of ["exportSiteData","importSiteDataTrigger"]) {
    const button = $("#" + id);
    if (button) button.hidden = !hasStaffPermission("manageStaff");
  }
  $("#resetDemo").hidden = !hasStaffPermission("manageProperties");
  $("#staffAdminSection").hidden = true;
  const crmSection = $("#crmAdminSection");
  if (crmSection) crmSection.hidden = true;
  $("#appointmentAdminSection").hidden = true;
  const companyProfileSection = $("#companyProfileSection");
  if (companyProfileSection) companyProfileSection.hidden = true;
  $("#adminSessionSummary").textContent = `${current.name} · ${staffRoleLabel(current.role)}`;
}

function getAdminImages() {
  const value = $("#adminImagesInput").value;
  try {
    const images = JSON.parse(value);
    return Array.isArray(images) ? images : [];
  } catch {
    return value.split(/,\s+/).map(image => image.trim()).filter(Boolean);
  }
}

function setAdminImages(images) {
  $("#adminImagesInput").value = JSON.stringify([...new Set(images.filter(Boolean))]);
  renderAdminImageList();
}

function addAdminImages(images) {
  setAdminImages([...getAdminImages(), ...images]);
}

function renderAdminImageList() {
  const list = $("#adminImageList");
  if (!list) return;
  const images = getAdminImages();
  if (!images.length) {
    list.innerHTML = `<span>${localized({
      es: "Todavía no hay imágenes cargadas.",
      en: "No images added yet.",
      pt: "Ainda não há imagens carregadas.",
    })}</span>`;
    return;
  }

  list.innerHTML = images
    .map(
      (image, index) => {
        const isVideo = isVideoSource(image);
        return `
        <button class="admin-image-chip" type="button" data-remove-admin-image="${index}">
          ${
            isVideo
              ? `<video src="${escapeHtml(image)}" muted playsinline preload="metadata"></video>`
              : `<img src="${escapeHtml(image)}" alt="" />`
          }
          <span>${isVideo ? `V${index + 1}` : index + 1}</span>
        </button>
      `;
      }
    )
    .join("");
}

function refreshLocalizedViews() {
  applyTranslations();
  renderStaffSelector();
  renderAppointmentCalendar();
  renderAppointmentTimes();
  renderAppointmentConfirmation();
  populateZoneOptions();
  renderProperties();
  renderReservationPreview();
  setupAdmin();
  renderFinanceCalculators();
  renderAutopaySchedule(
    $("#autopaySchedule"),
    parseNumericInput($("#autopayAmount").value),
    Number($("#autopayMonths").value),
    Number($("#autopayDay").value)
  );

  const modal = $("#propertyModal");
  if (modal && !modal.hidden && modal.dataset.propertyId) {
    openPropertyModal(modal.dataset.propertyId);
  }
}

function refreshPriceViews() {
  applyCurrencyLabels();
  renderProperties();
  renderReservationPreview();
  renderFinanceCalculators();
  renderAutopaySchedule(
    $("#autopaySchedule"),
    parseNumericInput($("#autopayAmount").value),
    Number($("#autopayMonths").value),
    Number($("#autopayDay").value)
  );

  const modal = $("#propertyModal");
  if (modal && !modal.hidden && modal.dataset.propertyId) {
    openPropertyModal(modal.dataset.propertyId);
  }
}

function activateCalculator(target) {
  const nextTarget = !target || DISABLED_FINANCE_CALCULATORS.has(target) ? "mortgage" : target;
  $$("[data-calculator]").forEach((item) => {
    item.classList.toggle("active", item.dataset.calculator === nextTarget);
  });
  $$("[data-calculator-panel]").forEach((panel) => {
    const isDisabled = DISABLED_FINANCE_CALCULATORS.has(panel.dataset.calculatorPanel);
    panel.hidden = isDisabled;
    panel.classList.toggle("active", !isDisabled && panel.dataset.calculatorPanel === nextTarget);
  });
}

function bindEvents() {
  $("#languageToggle").addEventListener("click", () => {
    toggleHeaderMenu("language");
  });

  $("#currencyToggle").addEventListener("click", () => {
    toggleHeaderMenu("currency");
  });

  $$("[data-lang-option]").forEach((option) =>
    option.addEventListener("click", () => {
      state.lang = LANGUAGES.includes(option.dataset.langOption) ? option.dataset.langOption : "es";
      localStorage.setItem(STORAGE.lang, state.lang);
      closeHeaderMenus();
      refreshLocalizedViews();
    })
  );

  $$("[data-currency-option]").forEach((option) =>
    option.addEventListener("click", () => {
      const nextCurrency = CURRENCIES.includes(option.dataset.currencyOption) ? option.dataset.currencyOption : "USD";
      const ratio = CURRENCY_RATES[nextCurrency] / CURRENCY_RATES[state.currency];
      $$("input[data-format-number]").forEach(input => { if (input.value.trim()) input.value = String(Math.round(parseNumericInput(input.value) * ratio * 100) / 100); });
      state.currency = nextCurrency;
      localStorage.setItem(STORAGE.currency, state.currency);
      closeHeaderMenus();
      refreshPriceViews();
    })
  );

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-header-dropdown]")) closeHeaderMenus();
    if (!event.target.closest("[data-surface-select]")) closeSurfaceSelects();
  });

  document.addEventListener("keydown", (event) => {
    if (trapModalFocus(event)) return;
    if (event.key !== "Escape") return;
    closeSurfaceSelects();
    closeHeaderMenus();
    closeAppointmentSelectors();
  });

  $("#themeToggle").addEventListener("click", () => {
    closeHeaderMenus();
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem(STORAGE.theme, state.theme);
    applyTheme();
  });

  $("#companyProfileForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!hasStaffPermission("manageStaff")) return;
    saveCompanyProfile(collectCompanyProfileForm());
    showToast(localized({
      es: "Información pública actualizada.",
      en: "Public information updated.",
      pt: "Informações públicas atualizadas.",
    }));
  });

  $(".brand").addEventListener("click", (event) => {
    event.preventDefault();
    closeHeaderMenus();
    if (document.body.dataset.pageMode === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.location.href = pageLink("home", "#top");
  });

  $("#appointmentPrevMonth").addEventListener("click", () => {
    appointmentCalendarMonth = new Date(
      appointmentCalendarMonth.getFullYear(),
      appointmentCalendarMonth.getMonth() - 1,
      1
    );
    renderAppointmentCalendar();
  });

  $("#appointmentNextMonth").addEventListener("click", () => {
    appointmentCalendarMonth = new Date(
      appointmentCalendarMonth.getFullYear(),
      appointmentCalendarMonth.getMonth() + 1,
      1
    );
    renderAppointmentCalendar();
  });

  $("#appointmentCalendarGrid").addEventListener("click", (event) => {
    const day = event.target.closest("[data-appointment-date]");
    if (!day || day.disabled) return;
    selectedAppointmentDate = day.dataset.appointmentDate;
    selectedAppointmentTime = "";
    $("#appointmentValidation").textContent = "";
    hideAppointmentConfirmation();
    renderAppointmentCalendar();
    renderAppointmentTimes();
  });

  $("#appointmentTimeSlots").addEventListener("click", (event) => {
    const slot = event.target.closest("[data-appointment-time]");
    if (!slot || slot.disabled) return;
    selectedAppointmentTime = slot.dataset.appointmentTime;
    $("#appointmentValidation").textContent = "";
    hideAppointmentConfirmation();
    renderAppointmentTimes();
  });

  $("#appointmentAdvisor").addEventListener("change", () => {
    selectedAppointmentTime = "";
    if (selectedAppointmentDate && !hasAvailableAppointmentSlot(selectedAppointmentDate, $("#appointmentAdvisor").value)) {
      selectedAppointmentDate = "";
    }
    $("#appointmentValidation").textContent = "";
    hideAppointmentConfirmation();
    renderAppointmentCalendar();
    renderAppointmentTimes();
  });

  $("#appointmentForm").addEventListener("change", (event) => {
    if (event.target.name === "appointmentType") {
      hideAppointmentConfirmation();
      closeAppointmentSelectors();
      syncAppointmentSelectorValues();
      return;
    }

    if (event.target.name === "appointmentMode") {
      hideAppointmentConfirmation();
      closeAppointmentSelectors();
      syncAppointmentSelectorValues();
    }
  });

  $("#appointmentBackButton").addEventListener("click", () => {
    closeAppointmentSelectors();
    $("#appointments-title").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#appointmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    handleAppointmentSubmit(event.currentTarget);
  });

  $("#propertyFilters").addEventListener("submit", (event) => {
    event.preventDefault();
    renderProperties();
  });

  $("#clearFilters").addEventListener("click", () => {
    $("#propertyFilters").reset();
    setupSurfaceSelects();
    state.showFavorites = false;
    updateFavoriteCount();
    renderProperties();
  });

  $("#sortProperties").addEventListener("change", renderProperties);

  $("#showFavorites").addEventListener("click", () => {
    state.showFavorites = !state.showFavorites;
    updateFavoriteCount();
    renderProperties();
  });

  document.addEventListener("click", (event) => {
    const appointmentToggle = event.target.closest("[data-appointment-toggle]");
    if (appointmentToggle) {
      toggleAppointmentSelector(appointmentToggle.dataset.appointmentToggle);
      return;
    }

    if (openAppointmentSelector && !event.target.closest("[data-appointment-selector-card]")) {
      closeAppointmentSelectors();
    }

    const appointmentChoice = event.target.closest(".appointment-selector-panel .appointment-choice");
    if (appointmentChoice) {
      window.setTimeout(() => closeAppointmentSelectors(), 0);
    }

    const shareButton = event.target.closest("[data-share-property]");
    if (shareButton) {
      const property = state.properties.find((item) => item.id === shareButton.dataset.shareProperty);
      if (property) void shareProperty(property);
      return;
    }

    const shareChannel = event.target.closest("[data-share-channel]");
    if (shareChannel) {
      const property = state.properties.find((item) => item.id === $("#shareModal").dataset.propertyId);
      if (property) void handleShareChannel(shareChannel.dataset.shareChannel, property);
      return;
    }

    const staffSelector = event.target.closest("[data-select-staff]");
    if (staffSelector) {
      $("#appointmentAdvisor").value = staffSelector.dataset.selectStaff;
      selectedAppointmentDate = "";
      selectedAppointmentTime = "";
      $("#appointmentValidation").textContent = "";
      hideAppointmentConfirmation();
      closeAppointmentSelectors();
      renderStaffSelector();
      renderAppointmentCalendar();
      renderAppointmentSlots();
      return;
    }

    const editStaff = event.target.closest("[data-edit-staff]");
    if (editStaff) {
      const member = state.staff.find((item) => item.id === editStaff.dataset.editStaff);
      if (member && (hasStaffPermission("manageStaff") || member.id === currentStaffMember()?.id)) fillStaffAdminForm(member);
      return;
    }

    const removeImage = event.target.closest("[data-remove-admin-image]");
    if (removeImage) {
      const index = Number(removeImage.dataset.removeAdminImage);
      setAdminImages(getAdminImages().filter((_, itemIndex) => itemIndex !== index));
      return;
    }

    const favorite = event.target.closest("[data-favorite]");
    if (favorite) {
      const id = favorite.dataset.favorite;
      if (state.favorites.has(id)) state.favorites.delete(id);
      else state.favorites.add(id);
      saveFavorites();
      updateFavoriteCount();
      renderProperties();
      return;
    }

    const opener = event.target.closest("[data-open-property]");
    if (opener) {
      openPropertyModal(opener.dataset.openProperty, opener.dataset.focusBooking === "true", true);
      return;
    }

  });

  $("#mortgageForm").addEventListener("submit", (event) => {
    event.preventDefault();
    renderMortgage();
  });

  $("#refinanceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    renderRefinance();
  });

  $("#affordabilityForm").addEventListener("submit", (event) => {
    event.preventDefault();
    renderAffordability();
  });

  $("#rentBuyForm").addEventListener("submit", (event) => {
    event.preventDefault();
    renderRentBuy();
  });

  $("#autopayForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = parseNumericInput($("#autopayAmount").value);
    const months = Number($("#autopayMonths").value) || 1;
    const day = Number($("#autopayDay").value) || 15;
    renderAutopaySchedule($("#autopaySchedule"), amount, months, day);
    showToast(
      localized({
        es: "Plan de auto-cobro generado. Pendiente conectar pasarela.",
        en: "Auto-payment plan generated. Gateway connection pending.",
        pt: "Plano de cobrança automática gerado. Falta conectar a passarela.",
      })
    );
  });

  $$("[data-calculator]").forEach((button) => {
    button.addEventListener("click", () => {
      activateCalculator(button.dataset.calculator);
    });
  });

  $$("[data-nav-calculator]").forEach((link) => {
    link.addEventListener("click", () => {
      activateCalculator(link.dataset.navCalculator);
    });
  });

  $("#leadForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validContactPhone($("#leadPhone").value) || !$("#leadName").value.trim() || !$("#leadConsent").checked) {
      showToast(localized({es:"Introduce un nombre y teléfono válidos.",en:"Enter a valid name and phone number.",pt:"Insira nome e telefone válidos."}));
      return;
    }
    if (!window.meirahSupabase) {
      showToast(localized({es:"No se pudo conectar con el servicio. Prueba de nuevo o contáctanos por WhatsApp.",en:"The service could not be reached. Try again or contact us on WhatsApp.",pt:"Não foi possível conectar ao serviço. Tente novamente ou fale conosco pelo WhatsApp."}));
      return;
    }
    const phone = $("#leadPhone").value.trim();
    const name = $("#leadName").value.trim();
    const email = $("#leadEmail").value.trim();
    const interest = $("#leadInterest").selectedOptions[0]?.textContent || "";
    const message = $("#leadMessage").value.trim();
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    try {
      const { error } = await window.meirahSupabase.functions.invoke("submit-lead", {
        body: {
          submissionId: window.crypto?.randomUUID?.(),
          consent: $("#leadConsent").checked,
          name,
          phone,
          email,
          interest,
          message,
          website: $("#leadWebsite")?.value || "",
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Lead submission failed", error);
      showToast(localized({es:"No pudimos guardar tu solicitud. Intenta otra vez o contáctanos por WhatsApp.",en:"We could not save your request. Try again or contact us on WhatsApp.",pt:"Não foi possível salvar sua solicitação. Tente novamente ou fale conosco pelo WhatsApp."}));
      if (submitButton) submitButton.disabled = false;
      return;
    }
    const link = $("#leadWhatsApp");
    if (link) {
      const summary = [localized({es:"Hola Meirah Group, tengo una consulta.",en:"Hello Meirah Group, I have an inquiry.",pt:"Olá Meirah Group, tenho uma consulta."}), name, phone, email, interest, message].filter(Boolean).join("\n");
      link.href = "https://wa.me/" + BUSINESS_WHATSAPP + "?text=" + encodeURIComponent(summary);
      link.hidden = false;
    }
    event.currentTarget.reset();
    if (submitButton) submitButton.disabled = false;
    setupSurfaceSelects();
    if (currentStaffMember() && detectPageMode() === "admin") renderCrmBoard();
    showToast(
      localized({
        es: "Solicitud guardada. Para contactar al equipo ahora, utiliza WhatsApp.",
        en: "Request saved. Contact the team now via WhatsApp.",
        pt: "Solicitação salva. Fale com a equipe agora pelo WhatsApp.",
      })
    );
  });

  $("#memberLoginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!$("#notifyProperties").checked && !$("#notifyBlogs").checked && !$("#notifyUpdates").checked) {
      showToast(localized({es:"Selecciona al menos una categoría.",en:"Select at least one category.",pt:"Selecione pelo menos uma categoria."}));
      return;
    }
    saveMember({
      email: $("#memberEmail").value.trim(),
      role: $("#memberRole").value,
      properties: $("#notifyProperties").checked,
      blogs: $("#notifyBlogs").checked,
      updates: $("#notifyUpdates").checked,
    });
    event.currentTarget.reset();
    showToast(
      localized({
        es: "Preferencias guardadas en este dispositivo. Las alertas aún no están activas.",
        en: "Preferences saved on this device. Alerts are not active yet.",
        pt: "Preferências salvas neste dispositivo. Os alertas ainda não estão ativos.",
      })
    );
  });

  $("#adminToggle").addEventListener("click", () => {
    if (detectPageMode() !== "admin") {
      window.location.href = pageLink("admin");
      return;
    }
    if (!currentStaffMember()) {
      openStaffLogin();
      return;
    }
    $("#adminPanel").hidden = false;
    setupAdmin();
    $("#adminPanel").scrollIntoView({ behavior: "smooth" });
  });

  $("#staffLoginModal").addEventListener("click", (event) => {
    if (event.target.closest("[data-close-staff-login]")) closeStaffLogin();
  });

  $("#staffPasswordRecovery")?.addEventListener("click", async () => {
    const client = window.meirahSupabase;
    const profileName = $("#staffLoginUsername")?.value.trim().replace(/\s+/g, " ") || "";
    const member = state.staff.find((item) => item.active && item.name.localeCompare(profileName, "es", { sensitivity: "accent" }) === 0);
    const message = $("#staffLoginError");
    if (!client || !member?.email) {
      if (message) message.textContent = "Escribe tu nombre completo registrado para solicitar el enlace.";
      return;
    }
    const button = $("#staffPasswordRecovery");
    button.disabled = true;
    if (message) {
      message.classList.remove("is-success");
      message.textContent = "";
    }
    try {
      const { error } = await client.auth.resetPasswordForEmail(member.email, {
        redirectTo: window.location.origin + "/admin.html",
      });
      if (error) throw error;
      if (message) {
        message.classList.add("is-success");
        message.textContent = "Si la cuenta puede recibir recuperación, Supabase enviará el enlace al correo registrado.";
      }
    } catch (error) {
      console.error("Staff password recovery request failed", error);
      if (message) message.textContent = "No se pudo enviar el enlace. Revisa la conexión e inténtalo más tarde.";
    } finally {
      button.disabled = false;
    }
  });

  $("#shareModal").addEventListener("click", (event) => {
    if (event.target.closest("[data-close-share]")) closeShareFallback();
  });

  window.addEventListener("popstate", handlePropertyRoute);

  $("#staffLoginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const profileName = $("#staffLoginUsername").value.trim().replace(/\s+/g, " ");
    const password = $("#staffLoginPassword").value;
    const member = state.staff.find(
      (item) => item.active && item.name.localeCompare(profileName, "es", { sensitivity: "accent" }) === 0
    );
    const client = window.meirahSupabase;
    if (!client) {
      $("#staffLoginError").textContent = localized({
        es: "No se cargó el sistema de acceso. Actualiza la página e inténtalo otra vez.",
        en: "The sign-in service did not load. Refresh the page and try again.",
        pt: "O serviço de acesso não carregou. Atualize a página e tente novamente.",
      });
      return;
    }
    if (!member?.email) {
      $("#staffLoginError").textContent = localized({
        es: "No encontramos un perfil activo con ese nombre. Escríbelo como aparece en tu perfil.",
        en: "No active profile matches that name. Enter it as it appears in your profile.",
        pt: "Não encontramos um perfil ativo com esse nome. Digite como aparece no perfil.",
      });
      return;
    }
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    $("#staffLoginError").textContent = "";
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: member.email, password });
      if (error || !data?.user?.id) throw new Error("Sign-in failed");
      const { data: profile, error: profileError } = await client
        .from("staff_profiles")
        .select("id,full_name,email,role,category_id,permissions,active,must_change_password,phone")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profileError || !profile?.active) {
        await client.auth.signOut({ scope: "local" });
        $("#staffLoginError").textContent = localized({
          es: "La cuenta existe, pero un administrador todavía no ha habilitado su perfil interno.",
          en: "The account exists, but an administrator has not enabled its staff profile yet.",
          pt: "A conta existe, mas um administrador ainda não habilitou o perfil interno.",
        });
        return;
      }
      const { data: directory } = await client
        .from("staff_directory")
        .select("avatar_url,accepts_appointments,availability_configured,availability")
        .eq("id", profile.id)
        .maybeSingle();
      const authenticatedMember = normalizeSupabaseStaff(profile, directory, member);
      state.staff = [...state.staff.filter((item) => item.id !== authenticatedMember.id && item.email.toLowerCase() !== authenticatedMember.email.toLowerCase()), authenticatedMember];
      completeStaffLogin(authenticatedMember);
    } catch (error) {
      console.error("Staff sign-in failed", error);
      $("#staffLoginError").textContent = localized({
        es: "Nombre completo o contraseña incorrectos. Usa el nombre tal como aparece en el perfil.",
        en: "Incorrect full name or password. Use the name exactly as shown in the profile.",
        pt: "Nome completo ou senha incorretos. Use o nome exatamente como aparece no perfil.",
      });
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  $("#staffLogout").addEventListener("click", async () => {
    try { await window.meirahSupabase?.auth.signOut({ scope: "local" }); } catch {}
    saveStaffSession(null);
    $("#adminPanel").hidden = true;
    setupStaffLogin();
    if (detectPageMode() === "admin") openStaffLogin();
    showToast(localized({ es: "Sesión cerrada.", en: "Signed out.", pt: "Sessão encerrada." }));
  });

  $("#staffPasswordSetupForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = $("#staffNewPassword").value;
    const confirmation = $("#staffConfirmPassword").value;
    const status = $("#staffPasswordSetupStatus");
    if (password.length < 12) {
      status.textContent = "La contraseña debe tener al menos 12 caracteres.";
      return;
    }
    if (password !== confirmation) {
      status.textContent = "Las contraseñas no coinciden.";
      return;
    }
    const button = event.currentTarget.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    status.textContent = "Actualizando contraseña…";
    try {
      const client = window.meirahSupabase;
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      const member = currentStaffMember();
      if (!member) throw new Error("No active staff profile after password update");
      const { data: profile, error: profileError } = await client
        .from("staff_profiles")
        .select("must_change_password")
        .eq("id", member.id)
        .maybeSingle();
      if (profileError || profile?.must_change_password !== false) {
        throw profileError || new Error("First-login password change was not confirmed");
      }
      member.mustChangePassword = false;
      $("#adminPanel").classList.remove("is-password-locked");
      event.currentTarget.reset();
      status.textContent = "Contraseña actualizada correctamente. Ya puedes usar el panel.";
      if (hasStaffPermission("manageProperties")) {
        try { await hydrateAdminInventory(); } catch (error) { console.error("Admin inventory load failed", error); }
      }
      setupAdmin();
    } catch (error) {
      console.error("Staff password update failed", error);
      status.textContent = "No se pudo actualizar. Vuelve a iniciar sesión e inténtalo otra vez.";
    } finally {
      if (button) button.disabled = false;
    }
  });

  $("#staffEmailChangeForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const client = window.meirahSupabase;
    const email = $("#staffNewEmail").value.trim().toLowerCase();
    const status = $("#staffEmailChangeStatus");
    if (!client || !email) return;
    const button = event.currentTarget.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    status.textContent = "Enviando verificación…";
    try {
      const { error } = await client.auth.updateUser(
        { email },
        { emailRedirectTo: `${window.location.origin}/admin.html` }
      );
      if (error) throw error;
      event.currentTarget.reset();
      status.textContent = "Solicitud enviada. Confirma el cambio desde el nuevo correo para actualizar el perfil.";
    } catch (error) {
      console.error("Staff email change request failed", error);
      status.textContent = "No se pudo enviar la verificación. Revisa el correo y vuelve a intentarlo.";
    } finally {
      if (button) button.disabled = false;
    }
  });

  $("#accessRoleSelect")?.addEventListener("change", (event) => renderAccessManagement(event.target.value));

  $("#accessPermissionGrid")?.addEventListener("change", (event) => {
    const input = event.target.closest("[data-role-permission]");
    if (!input) return;
    const chip = input.closest(".permission-chip");
    chip?.classList.toggle("is-enabled", input.checked);
    const symbol = chip?.querySelector(".permission-symbol");
    if (symbol) symbol.textContent = input.checked ? "✓" : "×";
  });

  $("#newAccessRole")?.addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff")) return;
    const role = normalizeAccessRole({
      id: `role-${Date.now()}`,
      name: "Nuevo rol",
      color: "#1e2e47",
      permissions: {},
    });
    saveAccessRoles([...state.accessRoles, role]);
    renderAccessManagement(role.id);
    $("#accessRoleName")?.select();
  });

  $("#saveAccessRole")?.addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff")) return;
    const id = $("#accessRoleSelect").value;
    const name = $("#accessRoleName").value.trim();
    if (!name) return;
    const permissions = Object.fromEntries(
      STAFF_PERMISSION_DEFINITIONS.map(({ key }) => [key, Boolean(document.querySelector(`[data-role-permission="${key}"]`)?.checked)])
    );
    const roles = state.accessRoles.map((role) => role.id === id
      ? { ...role, name, color: $("#accessRoleColor").value, permissions }
      : role);
    saveAccessRoles(roles);
    state.staff = state.staff.map((member) => member.role === id ? { ...member, permissions: structuredClone(permissions) } : member);
    saveStaff();
    renderAccessManagement(id);
    renderStaffAdminList();
    applyAdminPermissions();
    setupStaffAdmin($("#staffIdInput").value);
    setupAppointmentAdmin();
    setupCompanyProfileAdmin();
    setupCrmAdmin();
    showToast("Rol guardado. Los accesos del equipo ya están actualizados.");
  });

  $("#deleteAccessRole")?.addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff") || state.accessRoles.length <= 1) return;
    const id = $("#accessRoleSelect").value;
    const assigned = state.staff.filter((member) => member.role === id).length;
    if (assigned) {
      showToast(`No puedes eliminarlo: está asignado a ${assigned} perfil${assigned === 1 ? "" : "es"}.`);
      return;
    }
    saveAccessRoles(state.accessRoles.filter((role) => role.id !== id));
    renderAccessManagement();
  });

  $("#categoryCreatorForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!hasStaffPermission("manageStaff")) return;
    const name = $("#categoryNameInput").value.trim();
    if (!name) return;
    const category = normalizeStaffCategory({ id: `category-${Date.now()}`, name, color: $("#categoryColorInput").value });
    saveStaffCategories([...state.staffCategories, category]);
    event.currentTarget.reset();
    $("#categoryColorInput").value = "#c89952";
    renderAccessManagement();
  });

  $("#accessCategoryList")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-category]");
    if (!button || !hasStaffPermission("manageStaff") || state.staffCategories.length <= 1) return;
    const id = button.dataset.deleteCategory;
    const assigned = state.staff.filter((member) => member.categoryId === id).length;
    if (assigned) {
      showToast(`Reasigna primero los ${assigned} perfiles de esta categoría.`);
      return;
    }
    saveStaffCategories(state.staffCategories.filter((category) => category.id !== id));
    renderAccessManagement();
  });

  $("#newStaffMember").addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff")) return;
    fillStaffAdminForm(newStaffDraft());
    $("#staffNameInput").focus();
  });

  $("#staffPhoneInput").addEventListener("input", (event) => {
    const digits = String(event.target.value || "").replace(/\D/g, "");
    event.target.value = formatStaffPhone(digits);
  });

  $("#staffNameInput").addEventListener("input", refreshStaffAvatarPreview);

  $("#staffAvatarUseFile").addEventListener("click", () => {
    $("#staffAvatarFileInput").click();
  });

  $("#staffAvatarClear").addEventListener("click", () => {
    setStaffAvatarValue("");
    $("#staffAvatarFileInput").value = "";
  });

  $("#staffAvatarFileInput").addEventListener("change", async (event) => {
    const [file] = [...event.target.files];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast(localized({ es: "El avatar debe ser una imagen.", en: "Avatar must be an image.", pt: "O avatar deve ser uma imagem." }));
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast(localized({ es: "El archivo supera 10 MB.", en: "File exceeds 10 MB.", pt: "O arquivo excede 10 MB." }));
      event.target.value = "";
      return;
    }
    try {
      const avatar = await resizeStaffAvatarFile(file);
      setStaffAvatarValue(avatar);
    } catch {
      showToast(localized({ es: "No se pudo cargar el avatar.", en: "Avatar could not be loaded.", pt: "Não foi possível carregar o avatar." }));
    }
    event.target.value = "";
  });

  $("#staffWeeklySchedule").addEventListener("click", (event) => {
    const control = event.target.closest("[data-select-staff-day]");
    if (!control) return;
    syncStaffWeeklyDraftFromPanel();
    selectedStaffScheduleDay = control.dataset.selectStaffDay;
    renderStaffWeeklySchedule();
  });

  $("#staffWeeklySchedule").addEventListener("change", (event) => {
    if (!event.target.closest(".staff-day-detail-panel")) return;
    syncStaffWeeklyDraftFromPanel();
    renderStaffWeeklySchedule();
  });

  $("#staffAdminForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const current = currentStaffMember();
    const selectedId = $("#staffIdInput").value;
    const existing = state.staff.find((member) => member.id === selectedId);
    if (!current || (!hasStaffPermission("manageStaff") && selectedId !== current.id)) return;
    const member = collectStaffFromForm(existing);
    const duplicateUsername = state.staff.some(
      (item) => item.id !== member.id && item.username.toLowerCase() === member.username.toLowerCase()
    );
    if (duplicateUsername) {
      showToast(localized({ es: "Ese usuario ya existe.", en: "That username already exists.", pt: "Esse usuário já existe." }));
      return;
    }
    const nextStaff = existing
      ? state.staff.map((item) => (item.id === member.id ? member : item))
      : [...state.staff, member];
    if (!nextStaff.some((item) => item.active && isManagementRole(item))) {
      showToast(
        localized({
          es: "Debe existir al menos un administrador activo.",
          en: "At least one active administrator is required.",
          pt: "É necessário manter pelo menos um administrador ativo.",
        })
      );
      return;
    }
    state.staff = nextStaff;
    saveStaff();
    renderStaffSelector();
    setupStaffAdmin(member.id);
    setupAppointmentAdmin();
    renderAppointmentCalendar();
    renderAppointmentSlots();
    showToast(localized({ es: "Usuario y horario guardados.", en: "User and schedule saved.", pt: "Usuário e horário salvos." }));
  });

  $("#deleteStaffMember").addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff")) return;
    const id = $("#staffIdInput").value;
    if (!id || id === currentStaffMember()?.id) {
      showToast(localized({ es: "No puedes eliminar tu propia sesión.", en: "You cannot delete your own session.", pt: "Você não pode excluir sua própria sessão." }));
      return;
    }
    if (!window.confirm(localized({ es: "¿Eliminar este usuario?", en: "Delete this user?", pt: "Excluir este usuário?" }))) return;
    if (loadAppointments().some(appointment => appointment.staffId === id)) {
      showToast(localized({es:"Este perfil tiene citas registradas. Desactívalo para conservar su historial.",en:"This profile has appointments. Deactivate it to preserve history.",pt:"Este perfil tem reuniões. Desative-o para preservar o histórico."}));
      return;
    }
    state.staff = state.staff.filter((member) => member.id !== id);
    saveStaff();
    renderStaffSelector();
    setupStaffAdmin();
    setupAppointmentAdmin();
  });

  $("#crmNewLead")?.addEventListener("click", () => openCrmEditor());

  $("#crmCloseEditor")?.addEventListener("click", () => {
    $("#crmEditor").hidden = true;
  });

  $("#crmBoard")?.addEventListener("click", (event) => {
    const card = event.target.closest("[data-edit-crm-lead]");
    if (!card) return;
    const lead = loadLeads().find((item) => item.id === card.dataset.editCrmLead);
    if (lead) openCrmEditor(lead);
  });

  $("#crmSearch")?.addEventListener("input", renderCrmBoard);
  $("#crmAssigneeFilter")?.addEventListener("change", renderCrmBoard);
  $("#crmPriorityFilter")?.addEventListener("change", renderCrmBoard);

  $("#crmEditor")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!hasStaffPermission("viewLeads")) return;
    const id = $("#crmLeadId").value;
    const leads = loadLeads();
    const existing = leads.find((lead) => lead.id === id);
    const nextLead = collectCrmLead(existing);
    saveLeads(existing
      ? leads.map((lead) => lead.id === existing.id ? nextLead : lead)
      : [...leads, nextLead]);
    $("#crmEditor").hidden = true;
    renderCrmBoard();
    showToast(existing ? "Prospecto actualizado." : "Prospecto agregado al CRM.");
  });

  $("#crmDeleteLead")?.addEventListener("click", () => {
    const id = $("#crmLeadId").value;
    if (!id || !hasStaffPermission("viewLeads")) return;
    if (!window.confirm("¿Eliminar este prospecto del CRM?")) return;
    saveLeads(loadLeads().filter((lead) => lead.id !== id));
    $("#crmEditor").hidden = true;
    renderCrmBoard();
    showToast("Prospecto eliminado.");
  });

  $("#appointmentHistoryToggle")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") === "true" ? "false" : "true");
    renderAppointmentAdmin();
  });

  ["#appointmentAdminStaffFilter", "#appointmentAdminDateFilter", "#appointmentAdminStatusFilter", "#appointmentAdminModeFilter"].forEach(
    (selector) => $(selector).addEventListener("change", renderAppointmentAdmin)
  );

  $("#appointmentAdminList").addEventListener("change", (event) => {
    const control = event.target.closest("[data-appointment-status]");
    if (control) updateAppointmentStatus(control.dataset.appointmentStatus, control.value);
  });

  $("#adminPropertySelect").addEventListener("change", (event) => {
    if (!hasStaffPermission("manageProperties")) return;
    const property = state.properties.find((item) => item.id === event.target.value);
    if (property) fillAdminForm(property);
  });

  $("#adminReservationProperty").addEventListener("change", (event) => {
    if (!hasStaffPermission("manageProperties")) return;
    syncAdminReservationViews(event.target.value);
  });

  $("#adminReservationCheckIn").addEventListener("change", () => {
    ensureAdminReservationDates();
  });

  $("#adminReservationSave").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    ensureAdminReservationDates();
    saveAdminReservation();
  });

  $("#adminReservationClear").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    clearAdminReservations();
  });

  $("#adminUploadLocal").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    $("#adminImageFileInput").click();
  });

  $("#adminImageFileInput").addEventListener("change", (event) => {
    if (!hasStaffPermission("manageProperties")) return;
    const files=[...event.target.files].filter(file=>file.type.startsWith("image/")||file.type.startsWith("video/"));
    const allowed=new Set(["image/jpeg","image/png","image/webp","image/avif","video/mp4","video/webm"]);
    const accepted=files.filter(file=>allowed.has(file.type)&&file.size<=50*1024*1024);
    if(accepted.length!==files.length)showToast("Solo JPG, PNG, WebP, AVIF, MP4 o WebM de hasta 50 MB.");
    addAdminImages(accepted.map(file=>{const url=URL.createObjectURL(file);adminPendingMediaFiles.set(url,file);return url;}));
    event.target.value="";
  });

  $("#adminUploadDrive").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    const url = window.prompt(
      localized({
        es: "Pega el enlace compartido de Drive (imagen o video).",
        en: "Paste the shared Drive link (image or video).",
        pt: "Cole o link compartilhado do Drive (imagem ou vídeo).",
      })
    );
    if (url) addAdminImages([url.trim()]);
  });

  $("#adminUploadLink").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    const url = window.prompt(
      localized({
        es: "Pega el enlace directo de la imagen o video.",
        en: "Paste the direct image or video link.",
        pt: "Cole o link direto da imagem ou vídeo.",
      })
    );
    if (url) addAdminImages([url.trim()]);
  });

  $("#newProperty").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    $("#adminForm").reset();
    $("#adminPropertySelect").value = "";
    setAdminImages([]);
    $("#adminTitleInput").focus();
  });

  $("#deleteProperty").addEventListener("click", async () => {
    if (!hasStaffPermission("manageProperties")) return;
    const id = $("#adminPropertySelect").value;
    if (!id) return;
    const ok = window.confirm(localized({ es: "¿Eliminar esta propiedad?", en: "Delete this property?", pt: "Remover este imóvel?" }));
    if (!ok) return;
    try {
      if(window.meirahSupabase&&currentStaffMember())await deleteAdminPropertyFromSupabase(id);
      state.properties=state.properties.filter(property=>property.id!==id);state.favorites.delete(id);
      if(!window.meirahSupabase)saveProperties();saveFavorites();refreshAfterDataChange();
      showToast(localized({es:"Propiedad eliminada.",en:"Property deleted.",pt:"Imóvel removido."}));
    } catch(error) { console.error("Supabase property delete failed",error); showToast(`No se pudo eliminar: ${error.message||"revisa la conexión"}`); }
  });

  $("#adminForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!hasStaffPermission("manageProperties")) return;
    const selectedId = $("#adminPropertySelect").value;
    const existing = state.properties.find((property) => property.id === selectedId);
    const property = collectAdminProperty(existing);
    if (existing) {
      state.properties = state.properties.map((item) => (item.id === existing.id ? property : item));
    } else {
      state.properties.unshift(property);
    }
    try {
      if(window.meirahSupabase&&currentStaffMember()){
        const saved=await persistAdminPropertyToSupabase(property);
        state.properties=state.properties.map(item=>item.id===property.id?saved:item);
        if(!existing)state.properties.unshift(saved);
      } else saveProperties();
      refreshAfterDataChange(existing?property.id:state.properties[0]?.id);
      showToast(localized({es:"Propiedad y galería guardadas en Supabase.",en:"Property and gallery saved to Supabase.",pt:"Imóvel e galeria salvos no Supabase."}));
    } catch(error) { console.error("Supabase property save failed",error); showToast(`No se pudo guardar: ${error.message||"revisa la conexión"}`); }
  });

  $("#resetDemo").addEventListener("click", () => {
    if (!hasStaffPermission("manageProperties")) return;
    const ok = window.confirm(localized({ es: "¿Restaurar propiedades demo?", en: "Reset demo properties?", pt: "Restaurar imóveis demo?" }));
    if (!ok) return;
    state.properties = structuredClone(BASE_PROPERTIES);
    saveProperties();
    refreshAfterDataChange();
    showToast(localized({ es: "Demo restaurada.", en: "Demo reset.", pt: "Demo restaurada." }));
  });

  $("#exportSiteData")?.addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff")) return;
    downloadLocalBackup();
  });

  $("#importSiteDataTrigger")?.addEventListener("click", () => {
    if (!hasStaffPermission("manageStaff")) return;
    $("#importSiteData")?.click();
  });

  $("#importSiteData")?.addEventListener("change", (event) => {
    if (!hasStaffPermission("manageStaff")) return;
    restoreLocalBackup(event.target.files?.[0]);
    event.target.value = "";
  });

  $("#propertyModal").addEventListener("click", (event) => {
    if (event.target.closest("[data-close-modal]")) closeModal();

    const thumbnail = event.target.closest("[data-thumbnail]");
    if (thumbnail) {
      const index = Number(thumbnail.dataset.thumbnail);
      setModalImageByIndex(index);
    }
  });

  $("#propertyModal").addEventListener("submit", (event) => {
    const bookingForm = event.target.closest("[data-booking-form]");
    const paymentForm = event.target.closest("[data-payment-form]");
    if (bookingForm) {
      event.preventDefault();
      handleBookingSubmit(bookingForm);
    }
    if (paymentForm) {
      event.preventDefault();
      handlePaymentSubmit(paymentForm);
    }
  });

  $("#propertyModal").addEventListener("change", (event) => {
    const form = event.target.closest("[data-booking-form]");
    if (!form) return;
    if (event.target.name === "checkIn") {
      setBookingDateConstraints(form);
    }
  });

  $("#chatToggle").addEventListener("click", () => {
    $("#chatPanel").hidden = false;
    if (!$("#chatMessages").children.length) {
      addMessage(
        localized({
          es: "Hola. Pregúntame por propiedades, reservas, calculadoras o contacto.",
          en: "Hello. Ask me about properties, bookings, calculators, or contact.",
          pt: "Olá. Pergunte sobre imóveis, reservas, calculadoras ou contato.",
        })
      );
    }
    $("#chatInput").focus();
  });

  $("#chatClose").addEventListener("click", () => {
    $("#chatPanel").hidden = true;
  });

  $("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#chatInput");
    const question = input.value.trim();
    if (!question) return;
    addMessage(question, "user");
    input.value = "";
    setTimeout(() => addMessage(getBotAnswer(question), "bot"), 180);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if ($$("[data-header-dropdown].is-open").length) closeHeaderMenus();
    else if (openAppointmentSelector) closeAppointmentSelectors();
    else if (!$("#shareModal").hidden) closeShareFallback();
    else if (!$("#propertyModal").hidden) closeModal();
    else if (!$("#staffLoginModal").hidden) closeStaffLogin();
  });
}

function refreshAfterDataChange(selectedId) {
  populateZoneOptions();
  renderProperties();
  renderReservationPreview();
  setupAdmin();
  if (selectedId) {
    populateAdminSelect(selectedId);
    populateAdminReservationSelect(selectedId);
    const property = state.properties.find((item) => item.id === selectedId);
    if (property) fillAdminForm(property);
    else syncAdminReservationViews();
  }
  updateFavoriteCount();
}

async function init() {
  let passwordRecoveryRequested = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
  window.meirahSupabase?.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") passwordRecoveryRequested = true;
  });
  await restoreSupabaseStaffSession();
  if(document.body.dataset.pageMode==="admin"&&currentStaffMember()&&!currentStaffMember().mustChangePassword&&hasStaffPermission("manageProperties")){try{await hydrateAdminInventory();}catch(error){console.error("Admin inventory load failed",error);}}
  applyPageMode();
  reorderPrimarySections();
  applyTheme();
  applyTranslations();
  loadAppointments();
  renderStaffSelector();
  renderAppointmentCalendar();
  renderAppointmentTimes();
  populateZoneOptions();
  bindEvents();
  updateFavoriteCount();
  renderProperties();
  void hydratePublishedInventory();
  renderReservationPreview();
  const initialCurrencyRate = CURRENCY_RATES[state.currency];
  $$("input[data-format-number]").forEach(input => { if (input.value.trim()) input.value = String(Math.round(parseNumericInput(input.value) * initialCurrencyRate * 100) / 100); });
  renderFinanceCalculators();
  setupFormattedNumericInputs();
  renderAutopaySchedule(
    $("#autopaySchedule"),
    parseNumericInput($("#autopayAmount").value),
    Number($("#autopayMonths").value),
    Number($("#autopayDay").value)
  );
  setupAdmin();
  if (document.body.dataset.pageMode === "admin") {
    if (currentStaffMember()) {
      $("#adminPanel").hidden = false;
      if (currentStaffMember().mustChangePassword) {
        $("#adminPanel").classList.add("is-password-locked");
        const status = $("#staffPasswordSetupStatus");
        if (status) status.textContent = "Cambia tu contraseña antes de continuar con el panel.";
      } else {
        $("#adminPanel").classList.remove("is-password-locked");
        setupAdmin();
      }
    } else {
      openStaffLogin();
    }
  }
  if (passwordRecoveryRequested && currentStaffMember()) {
    const status = $("#staffPasswordSetupStatus");
    if (status) status.textContent = "Enlace verificado. Escribe y confirma tu nueva contraseña.";
    $("#staffNewPassword")?.focus();
  }
  const requestedCalculator = new URLSearchParams(window.location.search).get("tool");
  if (["mortgage","refinance","affordability","rentbuy"].includes(requestedCalculator)) activateCalculator(requestedCalculator);
  handlePropertyRoute();
}

document.addEventListener("DOMContentLoaded", init);

