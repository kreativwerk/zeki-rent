import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  cheapestAboPrice,
  cheapestPrice,
  formatEuro,
  vehicleTitle,
  type CatalogVehicle,
  type Vehicle,
} from "@/lib/types";
import ToggSlider from "@/components/ToggSlider";
import TileSlider from "@/components/TileSlider";
import { ABO_SLIDES, SALE_IMG } from "@/lib/media";

const PARTNER_IMG =
  "https://d8j0ntlcm91z4.cloudfront.net/user_3EApQM9b8e9WVJaVhjLHajMjyj2/hf_20260808_205457_f669bfdb-f449-4197-8292-a0b92c742223_min.webp";

const HERO_IMG =
  "https://d8j0ntlcm91z4.cloudfront.net/user_3EApQM9b8e9WVJaVhjLHajMjyj2/hf_20260808_202348_50c51be0-1e29-4bef-9113-56c3c98e6d50_min.webp";

const CATEGORIES = [
  {
    href: "#fahrzeuge",
    label: "Transporter mieten",
    text: "Kastenwagen und Hochdach ab einem Monat, Vollkasko inklusive.",
    cta: "Transporter ansehen",
    icon: "van",
  },
  {
    href: "#pkw",
    label: "Pkw mieten",
    text: "Zweitwagen oder Firmenauto auf Zeit, ohne Leasingvertrag.",
    cta: "Pkw ansehen",
    icon: "car",
  },
  {
    href: "#abo",
    label: "Auto-Abo",
    text: "Ein Preis für Fahrzeug, Versicherung, Wartung, Steuer und Reifen.",
    cta: "Abo entdecken",
    icon: "abo",
  },
  {
    href: "#kaufen",
    label: "Kaufen & verkaufen",
    text: "Gebraucht- und Neuwagen kaufen, Ihr Fahrzeug in Zahlung geben.",
    cta: "Angebote ansehen",
    icon: "tag",
  },
] as const;

/** Alles ausser der Kategorie "PKW / Kleinwagen" zaehlt als Nutzfahrzeug */
function isTransporter(v: Vehicle): boolean {
  return !/^pkw/i.test(v.category);
}

/** Modelle aus einer Modellpalette nach Aufbau einsortieren */
const TRANSPORTER_WORDS =
  /transport|kasten|cargo|\bvan\b|kipper|pritsche|kühl|fahrgestell|chassis|crew|anhänger/i;

function isCatalogTransporter(v: CatalogVehicle): boolean {
  return TRANSPORTER_WORDS.test(`${v.segment ?? ""} ${v.model}`);
}

async function getVehicles(): Promise<Vehicle[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("vehicles")
      .select("*")
      .eq("active", true)
      .order("created_at");
    return data ?? [];
  } catch {
    return [];
  }
}

async function getCatalogRentals(): Promise<CatalogVehicle[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("catalog_vehicles")
      .select("*")
      .eq("active", true)
      .in("service_type", ["miete", "beides"])
      .order("sort_order");
    return (data ?? []) as CatalogVehicle[];
  } catch {
    return [];
  }
}

function PriceLine({ from }: { from: number | null }) {
  return (
    <span className="fleet-tile-price">
      {from !== null ? (
        <>
          ab <strong>{formatEuro(from)}</strong>/Monat
        </>
      ) : (
        <strong>Preis auf Anfrage</strong>
      )}
    </span>
  );
}

function VehicleTile({ v }: { v: Vehicle }) {
  return (
    <Link href={`/fahrzeuge/${v.id}`} className="fleet-tile">
      <div className="fleet-tile-media">
        {v.photo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.photo_url} alt={v.name} />
        )}
      </div>
      <div className="fleet-tile-body">
        <h3>{v.name}</h3>
        <p className="fleet-tile-specs">
          {[v.transmission, v.load_volume].filter(Boolean).join(" · ")}
        </p>
        <div className="fleet-tile-foot">
          <PriceLine from={cheapestPrice(v)} />
          <span className="fleet-tile-cta">Jetzt anfragen</span>
          <p className="fleet-tile-sub">Unverbindlich &amp; kostenfrei</p>
        </div>
      </div>
    </Link>
  );
}

function CatalogTile({ v }: { v: CatalogVehicle }) {
  return (
    <Link href={`/modelle/${v.id}`} className="fleet-tile">
      <div className="fleet-tile-media">
        {v.photo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.photo_url} alt={vehicleTitle(v)} />
        )}
      </div>
      <div className="fleet-tile-body">
        <h3>{vehicleTitle(v)}</h3>
        <p className="fleet-tile-specs">
          {[v.segment, v.drivetrain, v.power].filter(Boolean).join(" · ")}
        </p>
        <div className="fleet-tile-foot">
          <PriceLine from={cheapestAboPrice(v)} />
          <span className="fleet-tile-cta">Jetzt anfragen</span>
          <p className="fleet-tile-sub">Unverbindlich &amp; kostenfrei</p>
        </div>
      </div>
    </Link>
  );
}

export default async function Home() {
  const [vehicles, catalogRentals] = await Promise.all([
    getVehicles(),
    getCatalogRentals(),
  ]);

  const transporter = vehicles.filter(isTransporter);
  const cars = vehicles.filter((v) => !isTransporter(v));
  const catalogTransporter = catalogRentals.filter(isCatalogTransporter);
  const catalogCars = catalogRentals.filter((v) => !isCatalogTransporter(v));

  return (
    <>
      <section className="hero-split">
        <div className="hero-split-inner hero-media-left">
          <div className="hero-split-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_IMG} alt="VW Crafter mit ZEKI RENT Branding" />
          </div>
          <div className="hero-split-copy">
            <h1>
              Langzeitmiete.
              <br />
              Unkompliziert.
              <br />
              <span>Fair.</span>
            </h1>
            <p>
              Transporter und Pkw ab einem Monat, dazu Auto-Abo, Kauf und
              Ankauf. Übergabe rund um die Uhr, Lieferung auf Wunsch.
            </p>
            <div className="hero-actions">
              <Link href="#fahrzeuge" className="btn-primary btn-link">
                Fahrzeuge ansehen
              </Link>
              <a href="tel:+491639574116" className="btn-secondary btn-link">
                Jetzt anrufen
              </a>
            </div>
          </div>
        </div>
      </section>

      <nav className="category-nav" aria-label="Unsere Angebote">
        <ul>
          {CATEGORIES.map((c) => (
            <li key={c.href}>
              <Link href={c.href}>
                <span className="category-icon">
                  <CategoryIcon name={c.icon} />
                </span>
                <strong>{c.label}</strong>
                <span className="category-text">{c.text}</span>
                <span className="category-cta">
                  {c.cta}
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
                    <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="trust-strip">
        <ul>
          {[
            "Ab 1 Monat Laufzeit",
            "24/7 Übergabe / Abholung",
            "Bring- & Abholservice",
          ].map((usp) => (
            <li key={usp}>
              <TaskAltIcon />
              {usp}
            </li>
          ))}
        </ul>
      </section>

      {/* 1 — Transporter mieten */}
      <section className="band band-white" id="fahrzeuge">
        <div className="band-inner">
          <div className="band-head">
            <h2 className="display-title">Transporter mieten</h2>
            <p>
              Kastenwagen und Hochdach ab einem Monat. Kilometerpaket dazu
              wählen, Vollkasko ist immer drin.
            </p>
          </div>

          <div className="fleet-duo">
            {transporter.map((v) => (
              <VehicleTile key={v.id} v={v} />
            ))}
            {catalogTransporter.map((v) => (
              <CatalogTile key={v.id} v={v} />
            ))}

            <Link href="/anfrage" className="fleet-tile">
              <div className="fleet-tile-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={PARTNER_IMG}
                  alt="VW Transporter und Crafter mit ZEKI RENT Kennzeichenhaltern"
                />
              </div>
              <div className="fleet-tile-body">
                <h3>Wunschfahrzeug anfragen</h3>
                <p className="fleet-tile-specs">
                  Groß oder klein: Über unser breites Netzwerk an Partnerfirmen
                  vermieten wir dir dein Wunschfahrzeug zu unseren Bestpreisen.
                </p>
                <div className="fleet-tile-foot">
                  <span className="fleet-tile-cta">Anfrage stellen</span>
                  <p className="fleet-tile-sub">Unverbindlich &amp; kostenfrei</p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2 — PKW mieten */}
      <section className="band band-grey" id="pkw">
        <div className="band-inner">
          <div className="band-head">
            <h2 className="display-title">Pkw mieten</h2>
            <p>
              Der Zweitwagen für ein paar Monate oder das Firmenauto ohne
              Leasingvertrag. Gleiche Konditionen wie beim Transporter.
            </p>
          </div>

          <div className="fleet-duo">
            {cars.map((v) => (
              <VehicleTile key={v.id} v={v} />
            ))}
            {catalogCars.map((v) => (
              <CatalogTile key={v.id} v={v} />
            ))}

            <Link
              href="/vormerken"
              className="fleet-tile fleet-tile-soon fleet-tile-exclusive"
            >
              <span className="exclusive-tag">Exklusiv bei uns!</span>
              <div className="fleet-tile-media">
                <ToggSlider />
              </div>
              <div className="fleet-tile-body">
                <span className="badge-soon">Coming soon</span>
                <h3>Togg T10X &amp; T10F</h3>
                <p className="fleet-tile-specs">
                  Vollelektrisch · bis zu 623 km Reichweite
                </p>
                <div className="fleet-tile-foot">
                  <span className="fleet-tile-cta">Jetzt vormerken</span>
                  <p className="fleet-tile-sub">Unverbindlich &amp; kostenfrei</p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 3 — Auto-Abo */}
      <section className="band band-blue" id="abo">
        <div className="band-inner">
          <div className="band-head">
            <h2 className="display-title">Auto-Abo</h2>
            <p>
              Ein Preis für alles: Fahrzeug, Versicherung, Wartung, Steuer und
              Reifen. Sie tanken oder laden, den Rest übernehmen wir.
            </p>
          </div>

          <div className="abo-split">
            <div className="abo-split-media">
              <TileSlider slides={ABO_SLIDES} />
            </div>
            <div className="abo-split-copy">
              <p>
                Vom Kleinwagen bis zum Elektro-Transporter. Sie wählen Modell,
                Laufzeit und Kilometer, wir machen Ihnen ein Angebot.
              </p>
              <Link href="/abo" className="btn-invert btn-link">
                Abo entdecken
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — Kaufen und Verkaufen */}
      <section className="band band-black" id="kaufen">
        <div className="band-inner">
          <div className="band-head">
            <h2 className="display-title">Kaufen und verkaufen</h2>
            <p>
              Gebrauchtwagen und Neuwagen aus unserem Bestand und über unser
              Händlernetzwerk. Ihr altes Fahrzeug nehmen wir in Zahlung oder
              kaufen es an.
            </p>
          </div>

          <div className="trade-split">
            <Link href="/kaufen" className="trade-panel">
              <div className="trade-panel-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SALE_IMG} alt="Transporter und Pkw zum Verkauf" />
              </div>
              <h3>Fahrzeug kaufen</h3>
              <p>
                Gebrauchtwagen und Neuwagen, auf Wunsch mit Finanzierung.
                Probefahrt nach Terminvereinbarung.
              </p>
              <span className="fleet-tile-cta">Zum Angebot</span>
            </Link>

            <div className="trade-panel">
              <h3>Fahrzeug verkaufen</h3>
              <p>
                Sie möchten Ihren Transporter oder Pkw abgeben? Fahrzeugdaten
                und Fotos laden Sie selbst hoch, wir melden uns mit einem
                Ankaufpreis. Bei einem Kauf bei uns rechnen wir ihn direkt an.
              </p>
              <ul className="trade-points">
                <li>Bewertung innerhalb eines Werktags</li>
                <li>Abholung möglich, auch bei ganzen Flotten</li>
                <li>Faire Einschätzung, kein Druck</li>
              </ul>
              <div className="trade-actions">
                <Link href="/verkaufen" className="btn-invert btn-link">
                  Fahrzeug anbieten
                </Link>
                <a href="tel:+491639574116" className="btn-ghost btn-link">
                  Jetzt anrufen
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-white" id="ablauf">
        <div className="band-inner">
          <div className="how-split">
            <h2 className="display-title">
              So einfach
              <br />
              geht&apos;s
            </h2>
            <ol className="how-steps">
              <li>
                <strong>Fahrzeug anfragen</strong>
                Laufzeit und Kilometerpaket wählen, unverbindlich anfragen.
              </li>
              <li>
                <strong>Bestätigung erhalten</strong>
                Wir melden uns kurzfristig und klären alle Details.
              </li>
              <li>
                <strong>Losfahren</strong>
                Vertrag digital unterschreiben, Fahrzeug rund um die Uhr
                übernehmen. Auf Wunsch bringen wir es dir.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="band band-grey" id="konditionen">
        <div className="band-inner">
          <div className="band-head">
            <h2 className="display-title">Konditionen</h2>
          </div>
          <div className="terms-clusters">
            <div>
              <h3>Mieten</h3>
              <p>
                Kaution 1.000 € per Überweisung, zurück nach der Rückgabe.
                Mindestalter 21 Jahre, Ausweis und Wohnsitznachweis genügen.
              </p>
            </div>
            <div>
              <h3>Fahren</h3>
              <p>
                Kilometerpakete ab 1.000 km pro Monat, flexibel zubuchbar.
                Tankregelung: voll übernehmen, voll zurückgeben.
              </p>
            </div>
            <div>
              <h3>Versichert</h3>
              <p>
                Haftpflicht und Vollkasko mit 1.000 € Selbstbeteiligung sind
                immer dabei. Auslandsfahrten nach Absprache.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* Google Material Symbols (Apache 2.0), ein Strichgewicht wie im Rest der Seite */
const CATEGORY_PATHS: Record<string, string> = {
  van: "M3 6h11a2 2 0 0 1 2 2v1h2.1a2 2 0 0 1 1.7 1l1.9 3.1a2 2 0 0 1 .3 1V17h-2.1a3 3 0 0 0-5.8 0H9.9a3 3 0 0 0-5.8 0H2V8a2 2 0 0 1 1-2Zm13 5h4l-1.5-2.4a.5.5 0 0 0-.4-.2H16v2.6ZM7 16.5A1.5 1.5 0 1 0 7 19.5a1.5 1.5 0 0 0 0-3Zm10 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z",
  car: "M18.92 6.01A1.5 1.5 0 0 0 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99ZM6.5 16a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM5 11l1.5-4.5h11L19 11H5Z",
  abo: "M12 6V3L8 7l4 4V8c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 14c0-4.42-3.58-8-8-8Zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 9.74A7.93 7.93 0 0 0 4 14c0 4.42 3.58 8 8 8v3l4-4-4-4v3Z",
  tag: "M21.41 11.58l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42ZM5.5 7A1.5 1.5 0 1 1 7 5.5 1.5 1.5 0 0 1 5.5 7Z",
};

function CategoryIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
      <path d={CATEGORY_PATHS[name]} />
    </svg>
  );
}

/* Google Material Symbols "task_alt" (Apache 2.0) */
function TaskAltIcon() {
  return (
    <svg
      className="usp-icon"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="currentColor"
      aria-hidden
    >
      <path d="M22 5.18 10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18Zm-2.21 5.04c.13.57.21 1.17.21 1.78 0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44C16.1 2.67 14.13 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61Z" />
    </svg>
  );
}
