export const metadata = { title: "Impressum – Zeki Rent" };

export default function ImprintPage() {
  return (
    <div className="page-narrow legal-page">
      <h1>Impressum</h1>
      <p>
        <strong>Zeki Rent GmbH</strong>
        <br />
        Str. der Jugend 18
        <br />
        14974 Ludwigsfelde
      </p>
      <p>
        Vertreten durch: Koray Zeki
        <br />
        Telefon: <a href="tel:+491639574116">0163 9574116</a>
        <br />
        E-Mail: <a href="mailto:info@zeki-rent.com">info@zeki-rent.com</a>
      </p>
      <p>
        Registergericht: Amtsgericht Potsdam
        <br />
        Registernummer: HRB 43012
      </p>
    </div>
  );
}
