import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import ZekiLogo from "@/components/Logo";
import PageViewTracker from "@/components/PageViewTracker";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="launch-note">
        <p className="launch-note-inner">
          <span className="launch-note-badge">Im Aufbau</span>
          <span>
            Diese Website befindet sich noch in Konstruktion. Offizieller Start
            am <strong>1. November 2026</strong> – Registrierung und Anfragen
            sind schon jetzt möglich.
          </span>
        </p>
      </div>
      <SiteHeader />
      <PageViewTracker />
      <main>{children}</main>
      <footer className="site-footer" id="kontakt">
        <div className="site-footer-inner">
          <div>
            <div className="logo">
              <ZekiLogo />
            </div>
            <p>
              Transporter-Langzeitmiete ab 1 Monat.
              <br />
              Übergabe rund um die Uhr, Bring- &amp; Abholservice.
            </p>
          </div>
          <div>
            <h3>Kontakt</h3>
            <p>
              <a href="tel:+491639574116">0163 9574116</a>
              <br />
              <a href="mailto:info@zeki-rent.com">
                info@zeki-rent.com
              </a>
            </p>
          </div>
          <div>
            <h3>Rechtliches</h3>
            {/* Datenschutz sieht aus wie ein Link, fuehrt aber noch
                nirgendwohin: die Seite wird erst rechtlich geprueft */}
            <p>
              <Link href="/impressum">Impressum</Link>
              <br />
              <a className="link-pending">Datenschutz</a>
            </p>
          </div>
        </div>
        <p className="site-footer-note">
          © {new Date().getFullYear()} Zeki Rent GmbH
        </p>
      </footer>
    </>
  );
}
