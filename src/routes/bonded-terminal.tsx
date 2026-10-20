import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import bondedImage from "@/assets/site/bonded-terminal.jpg.asset.json";

export const Route = createFileRoute("/bonded-terminal")({
  head: () => ({
    meta: [
      { title: "Bonded Terminal — King Shipping Trading" },
      { name: "description", content: "Bonded terminal services, secure cargo storage, customs clearance, deferred duty payments and inventory management in West Africa from King Shipping Trading." },
      { property: "og:title", content: "Bonded Terminal — King Shipping Trading" },
      { property: "og:description", content: "Secure bonded storage, customs clearance and cargo distribution services in West Africa." },
      { property: "og:url", content: "https://kingshippingtradings.com/bonded-terminal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(bondedImage.url.startsWith("https://") ? [
        { property: "og:image", content: bondedImage.url },
        { name: "twitter:image", content: bondedImage.url },
      ] : []),
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/bonded-terminal" }],
  }),
  component: BondedTerminalPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const SECTIONS = [
  {
    "title": "",
    "blocks": [
      {
        "type": "paragraph",
        "text": "A bonded terminal plays a crucial role in international trade, serving as a secure facility where goods can be stored before customs duties are paid. Bonded terminals allow businesses to defer duty payments until their goods are ready for final distribution, making them an essential component of efficient global supply chains. For businesses that import and export goods across borders, selecting a reliable and secure bonded terminal operator is critical to minimizing delays, optimizing cash flow, and ensuring compliance with customs regulations."
      },
      {
        "type": "paragraph",
        "text": "King Shipping Trading Maritime Services Limited is a leading provider of bonded terminal services in West Africa. With operations spanning 11 countries, including key hubs like Nigeria, Ghana, Ivory Coast, Togo, and Benin, King Shipping offers comprehensive solutions for all your bonded terminal needs. Here’s why you should choose King Shipping Trading Limited as your trusted partner for bonded terminal services."
      }
    ]
  },
  {
    "title": "Bonded Terminals",
    "blocks": [
      {
        "type": "paragraph",
        "text": "A bonded terminal is a facility where imported goods can be stored under the supervision of customs authorities without immediate payment of customs duties and taxes. These goods can remain in the bonded terminal until they are re-exported or released for local consumption, at which point the necessary duties and taxes are paid."
      },
      {
        "type": "paragraph",
        "text": "Bonded terminals are particularly beneficial for businesses that:"
      },
      {
        "type": "list",
        "items": [
          "Import goods for re-export: Goods can be stored without paying duties, making the export process more cost-effective.",
          "Need to delay duty payments: Deferring payment until goods are ready for sale or use improves cash flow.",
          "Handle large volumes of goods: Storing goods in a bonded terminal allows businesses to manage inventory and plan distribution more effectively."
        ]
      },
      {
        "type": "paragraph",
        "text": "Given the significant financial and logistical advantages of bonded terminals, selecting a provider with experience, efficiency, and a deep understanding of customs regulations is essential."
      }
    ]
  },
  {
    "title": "Why Choose King Shipping Tradings Limited?",
    "blocks": []
  },
  {
    "title": "1. Extensive Bonded Terminal Network Across West Africa",
    "blocks": [
      {
        "type": "paragraph",
        "text": "King Shipping Trading Limited operates bonded terminals in strategic locations across 11 West African countries, including major ports and trade hubs like Lagos, Accra, Abidjan, and Cotonou. Their regional footprint allows businesses to access efficient storage and customs services no matter where their goods are entering or leaving the region."
      },
      {
        "type": "paragraph",
        "text": "With a bonded terminal network spanning some of the busiest ports in West Africa, King Shipping ensures that your goods are handled with care and efficiency, reducing transit times and improving supply chain performance. Their local expertise means that they can navigate regional customs requirements seamlessly, ensuring compliance and minimizing delays."
      }
    ]
  },
  {
    "title": "2. Expertise in Customs Clearance and Compliance",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Navigating the complexities of customs regulations is one of the most challenging aspects of international trade. King Shipping Trading Limited offers unparalleled expertise in customs clearance, ensuring that your goods move through bonded terminals with minimal friction. Their team is well-versed in both international and local customs laws, including duty deferral programs, tax exemptions, and re-export processes."
      },
      {
        "type": "paragraph",
        "text": "With a focus on ensuring full compliance with all regulatory requirements, King Shipping works closely with customs authorities to ensure that your goods are cleared and ready for distribution without unnecessary delays. This deep understanding of the regulatory environment allows them to provide accurate advice and support, helping your business avoid costly mistakes and penalties."
      }
    ]
  },
  {
    "title": "3. Flexible Storage Solutions for All Cargo Types",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Every business has unique storage needs, particularly when dealing with different types of goods that may require specialized handling. King Shipping Trading Limited offers a wide range of storage solutions within their bonded terminals to accommodate all types of cargo, including:"
      },
      {
        "type": "list",
        "items": [
          "Bulk goods: Ideal for businesses handling large volumes of commodities like grains, metals, or petroleum products.",
          "Containerized goods: Secure storage for goods in shipping containers, allowing easy access and management of inventory.",
          "Specialty goods: Temperature-controlled and secure storage options for perishable or high-value goods, such as pharmaceuticals, electronics, and food products."
        ]
      },
      {
        "type": "paragraph",
        "text": "Their facilities are equipped with state-of-the-art technology to ensure that goods are stored in optimal conditions, preventing damage and maintaining product integrity. King Shipping’s flexibility allows businesses to store goods for short- or long-term periods, depending on their specific needs."
      }
    ]
  },
  {
    "title": "4. Improved Cash Flow with Deferred Duty Payments",
    "blocks": [
      {
        "type": "paragraph",
        "text": "One of the main advantages of using a bonded terminal is the ability to defer customs duty payments until goods are ready for sale or distribution. This can significantly improve your company’s cash flow, allowing you to allocate resources more efficiently. King Shipping Trading Limited helps businesses take full advantage of this benefit by offering clear guidance on when and how to pay duties, ensuring that you only pay when absolutely necessary."
      },
      {
        "type": "paragraph",
        "text": "By storing goods in a bonded terminal, businesses can also optimize their tax strategy, particularly when importing goods for re-export. King Shipping’s experience in bonded warehousing ensures that you’re always in compliance with customs requirements while minimizing your financial outlay."
      }
    ]
  },
  {
    "title": "5. Fast-Track Customs Clearance and Documentation Handling",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Customs clearance can often be a time-consuming process, particularly when dealing with complex documentation requirements. King Shipping Trading Limited offers fast-track customs clearance services, streamlining the process to ensure that your goods move through bonded terminals as quickly as possible."
      },
      {
        "type": "paragraph",
        "text": "Their team handles all necessary documentation, including bills of lading, certificates of origin, and other customs forms, reducing the administrative burden on your business. By ensuring that all paperwork is completed accurately and on time, King Shipping helps to prevent delays and avoid costly errors."
      }
    ]
  },
  {
    "title": "6. Secure and Safe Storage Facilities",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Security is a top priority for businesses storing valuable goods in bonded terminals. King Shipping Trading Limited’s bonded terminals are equipped with advanced security systems, including 24/7 surveillance, secure access controls, and regular inspections to ensure that goods are protected from theft, damage, or unauthorized access."
      },
      {
        "type": "paragraph",
        "text": "For businesses dealing with hazardous or sensitive materials, King Shipping also provides specialized storage solutions that meet all safety and environmental regulations. Their commitment to maintaining high security and safety standards ensures that your goods are always in safe hands."
      }
    ]
  },
  {
    "title": "7. Tailored Solutions for a Wide Range of Industries",
    "blocks": [
      {
        "type": "paragraph",
        "text": "King Shipping Trading Limited serves a diverse array of industries, including oil and gas, consumer goods, pharmaceuticals, electronics, and agriculture. Whether you’re importing bulk liquids for the energy sector or high-value consumer electronics, King Shipping has the expertise to manage your bonded terminal needs."
      },
      {
        "type": "paragraph",
        "text": "Their customized solutions ensure that each client receives services tailored to their specific industry requirements. This flexibility makes King Shipping a reliable partner for businesses of all sizes, from multinational corporations to small and medium-sized enterprises (SMEs)."
      }
    ]
  },
  {
    "title": "8. Efficient Inventory Management and Distribution",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Storing goods in a bonded terminal isn’t just about warehousing; it’s also about managing inventory efficiently and planning for distribution. King Shipping Trading Limited offers advanced inventory management systems that give you real-time visibility into your stock levels, allowing you to plan shipments and meet customer demand with precision."
      },
      {
        "type": "paragraph",
        "text": "Their logistics team coordinates with your business to ensure that goods are distributed when and where they’re needed, reducing lead times and optimizing supply chains. This efficiency helps businesses reduce storage costs, improve order fulfillment rates, and enhance overall customer satisfaction."
      }
    ]
  },
  {
    "title": "",
    "blocks": [
      {
        "type": "paragraph",
        "text": "When it comes to bonded terminal services in West Africa, King Shipping Trading Maritime Services Limited is the trusted choice for businesses looking to optimize their supply chains and improve cash flow. With a network of bonded terminals across 11 countries, comprehensive customs expertise, and flexible storage solutions, King Shipping offers everything you need to store, manage, and distribute your goods efficiently."
      },
      {
        "type": "paragraph",
        "text": "Their focus on security, compliance, and cost-effectiveness ensures that your goods are handled with the highest level of professionalism, while their regional expertise allows for seamless operations in even the most complex markets. Whether you’re a multinational corporation or a growing business, King Shipping Trading Limited’s bonded terminal services are designed to meet your unique needs and help your business thrive in the global marketplace."
      },
      {
        "type": "paragraph",
        "text": "By choosing King Shipping Trading Maritime Services Limited, you gain a reliable partner that understands the intricacies of bonded warehousing and customs clearance, providing you with the support you need to succeed in international trade."
      }
    ]
  }
] as const;

function BondedTerminalPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={bondedImage.url} alt="Bonded terminal cargo storage facility" className="absolute inset-0 h-full w-full object-cover opacity-60" width={1920} height={687} />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <Link to="/logistics" className="text-[0.72rem] font-semibold uppercase text-background/65 hover:text-background">Logistics services</Link>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">Bonded Terminal</h1>
          </div>
        </section>
        {SECTIONS.map((section, index) => (
          <section key={section.title || index} className={index % 2 === 1 ? "border-y border-border bg-secondary/40" : "border-b border-border"}>
            <div className={`${shell} py-12 sm:py-14 md:py-20`}>
              <div className={section.title ? "grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16" : "grid gap-6"}>
                {section.title ? <h2 className="min-w-0 break-words font-display text-2xl uppercase leading-tight sm:text-3xl">{section.title}</h2> : null}
                <div className={section.title ? "min-w-0 space-y-5" : "max-w-4xl space-y-5"}>
                  {section.blocks.map((block, blockIndex) => block.type === "list" ? (
                    <ul key={blockIndex} className="list-disc space-y-3 pl-5 text-[0.98rem] leading-relaxed text-muted-foreground">
                      {block.items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  ) : <p key={blockIndex} className="text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">{block.text}</p>)}
                </div>
              </div>
              {index === 0 ? <img src={bondedImage.url} alt="Original Bonded Terminal photograph" className="mt-12 h-auto w-full" width={1920} height={687} loading="lazy" /> : null}
            </div>
          </section>
        ))}
        <section>
          <div className={`${shell} flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-20`}>
            <h2 className="font-display text-2xl uppercase leading-tight sm:text-3xl">Contact us today</h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-auto px-5 py-3.5 text-[0.72rem] font-semibold uppercase">
                <Link to="/request">Request a service <ArrowRight aria-hidden /></Link>
              </Button>
              <Button asChild variant="outline" className="h-auto px-5 py-3.5 text-[0.72rem] font-semibold uppercase">
                <a href="tel:+2349161251826"><Phone aria-hidden /> +234 916 125 1826</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Bonded Terminal" />
      <SiteFooter />
    </div>
  );
}
