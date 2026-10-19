import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import kingLogo from "@/assets/king-logo.png";

const BRANCHES = [
  ["Port Harcourt", "No1 Oheato Street D/Line Port Harcourt, Rivers State"],
  ["Ghana", "5 Achicba Street, Middle East Ashama, Tems, Ghana"],
  ["Togo", "Luxolin Baguida, Lomé, Togo"],
  ["Cotonou", "Maison Feu Atchiu Francois, Quatiero Hee Lot 72, Cotonou, Benin"],
  ["India", "45/A Shakti Nagar, opp Police Quarter, Gandhidham, 370201"],
  ["Mali", "Bamako Djicoroni-Para, Mali"],
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-[1.1fr_0.7fr_1.2fr] lg:gap-16 lg:px-10">
        <div>
          <Link to="/" className="flex items-center gap-3">
            <img
              src={kingLogo}
              alt="King Shipping Trading logo"
              className="h-12 w-12 shrink-0 object-contain"
              width={48}
              height={48}
              loading="lazy"
            />
            <span className="font-display text-lg uppercase leading-[1.05]">
              King Shipping
              <br /> Trading
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-background/60">
            Maritime services, logistics, oil &amp; gas and construction — coordinated from our
            Nigeria head office in Lagos with operation offices worldwide.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-background/70">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              27 Calucrick Road, Apapa 102272, Lagos
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a href="tel:+2349161251826" className="hover:text-background">+234 916 125 1826</a>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a href="mailto:ops@kingshippingtradings.com" className="hover:text-background">
                ops@kingshippingtradings.com
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              Monday – Saturday, 7:00am – 7:00pm
            </li>
          </ul>
        </div>

        <nav aria-label="Footer">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-background/45">
            Explore
          </p>
          <ul className="mt-6 space-y-3 text-sm font-medium">
            <li><Link to="/" className="text-background/75 hover:text-primary">Home</Link></li>
            <li><Link to="/about" className="text-background/75 hover:text-primary">About KSTMS</Link></li>
            <li><Link to="/maritime" className="text-background/75 hover:text-primary">Maritime services</Link></li>
            <li><Link to="/ship-chandelling" className="text-background/75 hover:text-primary">Ship chandelling</Link></li>
            <li><Link to="/port-stevedores" className="text-background/75 hover:text-primary">Port stevedores</Link></li>
            <li><Link to="/ship-agency-husbandry" className="text-background/75 hover:text-primary">Ship agency &amp; husbandry</Link></li>
            <li><Link to="/underwater-services" className="text-background/75 hover:text-primary">Underwater services</Link></li>
            <li><Link to="/sludge-slop-removal" className="text-background/75 hover:text-primary">Sludge/slop removal</Link></li>
            <li><Link to="/bunker-fresh-water-supply" className="text-background/75 hover:text-primary">Bunker &amp; fresh water supply</Link></li>
            <li><Link to="/ship-management" className="text-background/75 hover:text-primary">Ship management</Link></li>
            <li><Link to="/armed-men-onboard" className="text-background/75 hover:text-primary">Armed men onboard</Link></li>
            <li><Link to="/mooring-ropes-supply" className="text-background/75 hover:text-primary">Mooring ropes supply</Link></li>
            <li><Link to="/admiralty-charts-publication" className="text-background/75 hover:text-primary">Admiralty charts publication</Link></li>
            <li><Link to="/security-boat-services" className="text-background/75 hover:text-primary">Security boat services</Link></li>
            <li><Link to="/ship-spare-parts-supply-repairs" className="text-background/75 hover:text-primary">Ship spare parts supply &amp; repairs</Link></li>
            <li><Link to="/logistics" className="text-background/75 hover:text-primary">Logistics services</Link></li>
            <li><Link to="/multimodal-transport" className="text-background/75 hover:text-primary">Multimodal transport</Link></li>
             <li><Link to="/customs-clearance" className="text-background/75 hover:text-primary">Customs clearance</Link></li>
            <li><Link to="/warehousing-storage" className="text-background/75 hover:text-primary">Warehousing &amp; storage</Link></li>
            <li><Link to="/freight-forwarding" className="text-background/75 hover:text-primary">Freight forwarding</Link></li>
            <li><Link to="/last-mile-delivery" className="text-background/75 hover:text-primary">Last-mile delivery</Link></li>
            <li><Link to="/cargo-consolidation" className="text-background/75 hover:text-primary">Cargo consolidation</Link></li>
            <li><Link to="/project-cargo-handling" className="text-background/75 hover:text-primary">Project cargo handling</Link></li>
            <li><Link to="/distribution-services" className="text-background/75 hover:text-primary">Distribution services</Link></li>
            <li><Link to="/container-handling-drayage" className="text-background/75 hover:text-primary">Container handling &amp; drayage</Link></li>
            <li><Link to="/cross-border-logistic" className="text-background/75 hover:text-primary">Cross-border logistics</Link></li>
            <li><Link to="/logistics-consulting" className="text-background/75 hover:text-primary">Logistics consulting</Link></li>
            <li><Link to="/offshore-rig-supply" className="text-background/75 hover:text-primary">Offshore rig supply</Link></li>
            <li><Link to="/fuel-lubricant-delivery" className="text-background/75 hover:text-primary">Fuel &amp; lubricant delivery</Link></li>
            <li><Link to="/equipment-supply" className="text-background/75 hover:text-primary">Equipment supply</Link></li>
            <li><Link to="/marine-logistics-support" className="text-background/75 hover:text-primary">Marine logistics support</Link></li>
            <li><Link to="/pipeline-support-services" className="text-background/75 hover:text-primary">Pipeline support services</Link></li>
            <li><Link to="/terminal-operations-management" className="text-background/75 hover:text-primary">Terminal operations management</Link></li>
            <li><Link to="/crew-change-transportation" className="text-background/75 hover:text-primary">Crew change &amp; transportation</Link></li>
            <li><Link to="/safety-equipment-supply" className="text-background/75 hover:text-primary">Safety equipment supply</Link></li>
            <li><Link to="/emergency-response-support" className="text-background/75 hover:text-primary">Emergency response support</Link></li>
            <li><Link to="/waste-management-services" className="text-background/75 hover:text-primary">Waste management services</Link></li>
            <li><Link to="/hse-monitoring-reporting" className="text-background/75 hover:text-primary">HSE monitoring &amp; reporting</Link></li>
            <li><Link to="/bonded-terminal" className="text-background/75 hover:text-primary">Bonded terminal</Link></li>
            <li><Link to="/oil-gas" className="text-background/75 hover:text-primary">Oil &amp; gas services</Link></li>
            <li><Link to="/construction" className="text-background/75 hover:text-primary">Construction services</Link></li>
            <li><Link to="/contact" className="text-background/75 hover:text-primary">Contact us</Link></li>
            <li><Link to="/request" className="text-background/75 hover:text-primary">Request a service</Link></li>
            <li><a href="/#track" className="text-background/75 hover:text-primary">Track &amp; trace</a></li>
          </ul>
        </nav>

        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-background/45">
            Operation offices
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {BRANCHES.map(([place, address]) => (
              <li key={place}>
                <p className="text-sm font-semibold uppercase tracking-[0.08em]">{place}</p>
                <p className="mt-1 text-sm leading-relaxed text-background/60">{address}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-background/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-6 text-xs text-background/50 md:flex-row md:items-center md:justify-between md:px-6 lg:px-10">
          <span>© {new Date().getFullYear()} King Shipping Trading. All rights reserved.</span>
          <span className="font-display text-sm uppercase tracking-[0.2em] text-background/60">KSTMS</span>
        </div>
      </div>
    </footer>
  );
}
