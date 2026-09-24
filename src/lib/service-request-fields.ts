export type FieldType = "text" | "textarea" | "number" | "date" | "select" | "checkboxes";

export type FieldSpec = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  help?: string;
};

export type ServiceSpec = {
  id: string;
  title: string;
  group: "Maritime" | "Logistics" | "Oil & Gas" | "Construction" | "General";
  blurb: string;
  fields: FieldSpec[];
};

export const SERVICE_GROUPS = ["Maritime", "Logistics", "Oil & Gas", "Construction", "General"] as const;

export const SERVICES: ServiceSpec[] = [
  // ============ MARITIME ============
  {
    id: "ship_agency",
    title: "Ship Agency",
    group: "Maritime",
    blurb: "Port agency, husbandry and clearance for vessels calling Nigerian ports.",
    fields: [
      { name: "vessel_name", label: "Vessel name", type: "text", required: true, placeholder: "MV Meridian Star" },
      { name: "imo_number", label: "IMO number", type: "text", required: true, placeholder: "9123456" },
      { name: "port", label: "Port of call", type: "text", required: true, placeholder: "Lagos (Apapa)" },
      { name: "eta", label: "ETA", type: "date", required: true },
      { name: "etd", label: "ETD", type: "date" },
      {
        name: "vessel_type",
        label: "Vessel type",
        type: "select",
        required: true,
        options: ["Container", "Bulk carrier", "Tanker", "General cargo", "Ro-Ro", "Offshore support", "Other"],
      },
      {
        name: "required_services",
        label: "Required services",
        type: "checkboxes",
        required: true,
        options: [
          "Port agency / clearance",
          "Crew change",
          "Bunkering",
          "Ship chandling / provisions",
          "Spare parts & logistics",
          "Cash to master",
          "Waste disposal",
          "Surveys & inspections",
        ],
      },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "ship_chandelling",
    title: "Ship Chandelling",
    group: "Maritime",
    blurb: "Provisions, deck and engine stores, spares and safety equipment delivered to your vessel.",
    fields: [
      { name: "vessel_name", label: "Vessel name", type: "text", required: true, placeholder: "MV Meridian Star" },
      { name: "port", label: "Port / anchorage", type: "text", required: true, placeholder: "Lagos (Apapa)" },
      { name: "eta", label: "ETA", type: "date", required: true },
      {
        name: "provisions",
        label: "What do you need on board?",
        type: "checkboxes",
        required: true,
        options: [
          "Provisions & fresh food",
          "Deck & engine stores",
          "Spare parts",
          "Safety equipment",
          "Bonds, cigarettes & stores",
          "Other",
        ],
      },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "underwater_services",
    title: "Underwater Services",
    group: "Maritime",
    blurb: "Hull cleaning, propeller polishing, inspections and underwater repairs by certified divers.",
    fields: [
      { name: "vessel_name", label: "Vessel name", type: "text", required: true, placeholder: "MV Meridian Star" },
      { name: "location", label: "Location", type: "text", required: true, placeholder: "Lagos anchorage / Onne" },
      {
        name: "service_type",
        label: "Service required",
        type: "select",
        required: true,
        options: [
          "Hull cleaning",
          "Propeller polishing",
          "Underwater inspection / survey",
          "Anode replacement",
          "Underwater repair",
          "Salvage support",
        ],
      },
      { name: "preferred_date", label: "Preferred date", type: "date" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "ship_management",
    title: "Ship Management",
    group: "Maritime",
    blurb: "Full technical and crew management, ISM/ISPS compliance and procurement for owners.",
    fields: [
      { name: "vessel_name", label: "Vessel name", type: "text", required: true, placeholder: "MV Meridian Star" },
      {
        name: "vessel_type",
        label: "Vessel type",
        type: "select",
        required: true,
        options: ["Container", "Bulk carrier", "Tanker", "General cargo", "Tug / pilot boat", "Offshore support", "Other"],
      },
      {
        name: "services",
        label: "Management scope",
        type: "checkboxes",
        required: true,
        options: [
          "Technical management",
          "Crew management",
          "ISM / ISPS compliance",
          "Procurement",
          "Insurance & documentation",
        ],
      },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "cargo_handling",
    title: "Cargo Handling",
    group: "Maritime",
    blurb: "Stevedoring, terminal handling and container operations.",
    fields: [
      { name: "cargo_type", label: "Cargo type", type: "text", required: true, placeholder: "Bagged rice, project cargo, steel coils…" },
      { name: "weight", label: "Weight", type: "text", required: true, placeholder: "22,000 kg" },
      { name: "volume", label: "Volume", type: "text", required: true, placeholder: "40 CBM" },
      { name: "origin", label: "Origin", type: "text", required: true, placeholder: "Antwerp, Belgium" },
      { name: "destination", label: "Destination", type: "text", required: true, placeholder: "Onne, Nigeria" },
      {
        name: "container_type",
        label: "Container type",
        type: "select",
        required: true,
        options: ["20ft standard", "40ft standard", "40ft high cube", "Reefer", "Open top", "Flat rack", "Break bulk (no container)"],
      },
      { name: "handling_date", label: "Handling date", type: "date" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },

  // ============ LOGISTICS ============
  {
    id: "freight_forwarding",
    title: "Freight Forwarding",
    group: "Logistics",
    blurb: "Move cargo door to door by sea, air or road with full documentation.",
    fields: [
      {
        name: "mode",
        label: "Shipping mode",
        type: "select",
        required: true,
        options: ["Sea freight (FCL)", "Sea freight (LCL)", "Air freight", "Road freight", "Multimodal"],
      },
      { name: "origin", label: "Pick-up / origin", type: "text", required: true, placeholder: "Shanghai, China" },
      { name: "destination", label: "Delivery / destination", type: "text", required: true, placeholder: "Apapa, Lagos" },
      { name: "cargo_description", label: "Cargo description", type: "textarea", required: true, placeholder: "What are we moving?" },
      { name: "weight", label: "Gross weight", type: "text", placeholder: "18,500 kg" },
      { name: "volume", label: "Volume", type: "text", placeholder: "34 CBM" },
      { name: "incoterms", label: "Incoterms", type: "select", options: ["EXW", "FOB", "CFR", "CIF", "DAP", "DDP", "Not sure"] },
      { name: "ready_date", label: "Cargo ready date", type: "date" },
      { name: "special_requirements", label: "Special requirements", type: "textarea", placeholder: "Reefer, hazardous, oversized, insurance…" },
    ],
  },
  {
    id: "customs_clearance",
    title: "Customs Clearance",
    group: "Logistics",
    blurb: "Import and export documentation, duties and release.",
    fields: [
      { name: "direction", label: "Import or export", type: "select", required: true, options: ["Import", "Export"] },
      { name: "entry_port", label: "Port / border of entry", type: "text", required: true, placeholder: "Tin Can Island" },
      { name: "cargo_description", label: "Cargo description", type: "textarea", required: true },
      { name: "hs_code", label: "HS code (if known)", type: "text" },
      { name: "shipment_value", label: "Declared value", type: "text", placeholder: "USD 45,000" },
      {
        name: "documents_ready",
        label: "Are documents ready?",
        type: "select",
        options: ["Yes, all documents ready", "Partially ready", "No, we need guidance"],
      },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "haulage",
    title: "Haulage & Inland Transport",
    group: "Logistics",
    blurb: "Container and bulk haulage from the ports to any destination in Nigeria.",
    fields: [
      { name: "cargo_description", label: "What are we moving?", type: "textarea", required: true, placeholder: "2 x 40ft containers of spare parts" },
      { name: "origin", label: "Pick-up point", type: "text", required: true, placeholder: "Apapa port, Lagos" },
      { name: "destination", label: "Delivery point", type: "text", required: true, placeholder: "Ibadan, Oyo State" },
      {
        name: "vehicle_type",
        label: "Vehicle type",
        type: "select",
        options: [
          "20ft / 40ft container haulage",
          "Flatbed",
          "Tipper",
          "Low-bed",
          "Tanker truck",
          "Not sure",
        ],
      },
      { name: "ready_date", label: "Pick-up date", type: "date" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "warehousing",
    title: "Warehousing & Distribution",
    group: "Logistics",
    blurb: "Storage, inventory handling and onward delivery.",
    fields: [
      { name: "location", label: "Preferred location", type: "text", required: true, placeholder: "Lagos" },
      { name: "goods", label: "Goods to store", type: "textarea", required: true },
      { name: "space", label: "Space required", type: "text", required: true, placeholder: "120 pallets / 400 sqm" },
      { name: "duration", label: "Storage duration", type: "text", required: true, placeholder: "3 months" },
      { name: "storage_type", label: "Storage type", type: "select", options: ["Ambient", "Bonded", "Temperature controlled", "Open yard"] },
      { name: "distribution", label: "Onward distribution needed?", type: "select", options: ["Yes", "No", "Not sure yet"] },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },

  // ============ OIL & GAS ============
  {
    id: "bunker_supply",
    title: "Bunker & Fresh Water Supply",
    group: "Oil & Gas",
    blurb: "Marine fuel, lubricants and fresh water delivered to vessels at berth or anchorage.",
    fields: [
      { name: "vessel_name", label: "Vessel name", type: "text", required: true, placeholder: "MV Meridian Star" },
      { name: "port", label: "Port / anchorage", type: "text", required: true, placeholder: "Lagos (Apapa)" },
      {
        name: "products",
        label: "Products required",
        type: "checkboxes",
        required: true,
        options: ["Marine fuel (IFO/MGO)", "Lubricants", "Fresh water", "Other"],
      },
      { name: "quantity", label: "Quantity", type: "text", required: true, placeholder: "300 MT MGO / 50 m³ water" },
      { name: "eta", label: "ETA", type: "date", required: true },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "marine_waste",
    title: "Marine Waste Removal",
    group: "Oil & Gas",
    blurb: "Licensed collection and disposal of sludge, slop, bilge water and garbage.",
    fields: [
      { name: "vessel_name", label: "Vessel name", type: "text", required: true, placeholder: "MV Meridian Star" },
      { name: "port", label: "Port / anchorage", type: "text", required: true, placeholder: "Lagos (Apapa)" },
      {
        name: "waste_type",
        label: "Waste type",
        type: "checkboxes",
        required: true,
        options: ["Sludge & slop", "Bilge water", "Garbage", "Oily rags & filters", "Other"],
      },
      { name: "volume", label: "Estimated volume", type: "text", placeholder: "40 m³" },
      { name: "preferred_date", label: "Preferred date", type: "date" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "offshore_logistics",
    title: "Offshore Logistics Support",
    group: "Oil & Gas",
    blurb: "Crew and equipment transfers, supply-base support and marine support vessels.",
    fields: [
      { name: "location", label: "Field / rig location", type: "text", required: true, placeholder: "Offshore Escravos" },
      {
        name: "scope",
        label: "Scope of support",
        type: "checkboxes",
        required: true,
        options: [
          "Crew & provision transfer",
          "Equipment & spares movement",
          "Marine support vessels",
          "Supply base support",
          "Other",
        ],
      },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "details", label: "Describe the operation", type: "textarea", required: true },
    ],
  },

  // ============ CONSTRUCTION ============
  {
    id: "con_civil",
    title: "Civil Construction",
    group: "Construction",
    blurb: "Road and bridge construction, culverts and drainage — built with precision and safety.",
    fields: [
      {
        name: "project_type",
        label: "Project type",
        type: "select",
        required: true,
        options: ["Road construction", "Bridge construction", "Culverts & drainage", "Other civil works"],
      },
      { name: "location", label: "Project location", type: "text", required: true, placeholder: "Lagos–Ibadan expressway" },
      { name: "scope", label: "Describe the works", type: "textarea", required: true, placeholder: "Scope, length, current stage…" },
      { name: "timeline", label: "Expected timeline", type: "text", placeholder: "8 months" },
      { name: "budget", label: "Budget range (optional)", type: "text", placeholder: "₦500m – ₦800m" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "con_building",
    title: "Building Construction",
    group: "Construction",
    blurb: "Schools, hospitals, offices and housing — delivered on time and to standard.",
    fields: [
      {
        name: "building_type",
        label: "Building type",
        type: "select",
        required: true,
        options: ["School", "Hospital", "Office building", "Housing estate", "Industrial facility", "Other"],
      },
      { name: "location", label: "Project location", type: "text", required: true, placeholder: "Lekki, Lagos" },
      { name: "scope", label: "Describe the project", type: "textarea", required: true, placeholder: "Floors, size, current stage…" },
      { name: "timeline", label: "Expected timeline", type: "text", placeholder: "14 months" },
      { name: "budget", label: "Budget range (optional)", type: "text", placeholder: "₦1bn – ₦2bn" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },
  {
    id: "con_real_estate",
    title: "Real Estate Development",
    group: "Construction",
    blurb: "Land acquisition, property development and management partnerships.",
    fields: [
      { name: "project", label: "What are you planning?", type: "text", required: true, placeholder: "20-unit housing scheme" },
      { name: "location", label: "Location", type: "text", required: true, placeholder: "Ibeju-Lekki, Lagos" },
      {
        name: "interest",
        label: "Your interest",
        type: "select",
        required: true,
        options: ["Buy land", "Develop property", "Joint venture", "Property management"],
      },
      { name: "budget", label: "Budget range (optional)", type: "text", placeholder: "₦250m – ₦400m" },
      { name: "notes", label: "Additional information", type: "textarea" },
    ],
  },

  // ============ GENERAL ============
  {
    id: "general",
    title: "General Enquiry",
    group: "General",
    blurb: "Anything else — pricing, partnerships or advice.",
    fields: [
      { name: "subject", label: "What is this about?", type: "text", required: true },
      { name: "message", label: "Your message", type: "textarea", required: true },
    ],
  },
];

export const SERVICE_IDS = SERVICES.map((s) => s.id);

export function getService(id: string): ServiceSpec | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function serviceTitle(id: string): string {
  return getService(id)?.title ?? id.replace(/_/g, " ");
}

export function fieldLabel(serviceId: string, name: string): string {
  return getService(serviceId)?.fields.find((f) => f.name === name)?.label ?? name.replace(/_/g, " ");
}

/** Returns the labels of required fields that are missing from `details`. */
export function missingRequiredFields(serviceId: string, details: Record<string, string>): string[] {
  const service = getService(serviceId);
  if (!service) return ["Service"];
  return service.fields
    .filter((f) => f.required && !(details[f.name] ?? "").trim())
    .map((f) => f.label);
}
