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
  blurb: string;
  fields: FieldSpec[];
};

export const SERVICES: ServiceSpec[] = [
  {
    id: "freight_forwarding",
    title: "Freight Forwarding",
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
    id: "ship_agency",
    title: "Ship Agency",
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
    id: "cargo_handling",
    title: "Cargo Handling",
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
  {
    id: "customs_clearance",
    title: "Customs Clearance",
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
    id: "warehousing",
    title: "Warehousing & Distribution",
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
  {
    id: "general",
    title: "General Enquiry",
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
