import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin } from "lucide-react";

const footerGroups = [
  {
    title: "Portofolio",
    links: ["Label Makanan", "Label Minuman", "Label Kosmetik", "Label Kemasan Lainnya", "Label Barcode", "Label Obat"],
    hrefs: ["https://staging.kitalabel.id/bisnis.html?p=makanan", "https://staging.kitalabel.id/bisnis.html?p=minuman", "https://staging.kitalabel.id/bisnis.html?p=kosmetik", "https://staging.kitalabel.id/bisnis.html?p=rumah-tangga", "https://kitalabel.com/portofolio/label-barcode/", "https://staging.kitalabel.id/bisnis.html?p=farmasi"],
  },
  {
    title: "Material",
    links: ["Label Paper White", "Label Film White", "Label Film Silver", "Label Film Transparan", "Label Synthetic Paper"],
    hrefs: ["https://staging.kitalabel.id/detail.html?p=paper-white", "https://staging.kitalabel.id/detail.html?p=film-white", "https://staging.kitalabel.id/detail.html?p=film-silver", "https://staging.kitalabel.id/detail.html?p=film-transparan", "https://staging.kitalabel.id/detail.html?p=synthetic-paper"],
  },
  {
    title: "Packing",
    links: ["Label Roll", "Label Sheet"],
    hrefs: ["https://staging.kitalabel.id/detail.html?p=roll", "https://staging.kitalabel.id/detail.html?p=sheet"],
  },
  {
    title: "KitaLabel",
    links: ["Tentang Kami", "Kontak Kami", "FAQ", "Blog"],
    hrefs: ["https://kitalabel.com/tentang-kami/", "https://kitalabel.com/kontak-kami/", "https://kitalabel.com/faq/", "https://staging.kitalabel.id/artikel.html"],
  },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-cta">
        <div className="footer-cta__copy">
          <span className="eyebrow">Bikin label jadi simpel</span>
          <h2>Mulai label pertamamu hari ini.</h2>
          <p>Untuk botol, jar, pouch, dan kemasan lainnya. Dibuat presisi, siap saat kamu butuhkan.</p>
        </div>
        <Link className="button button--light" href="https://staging.kitalabel.id/homepage-brand.html#material">Cek harga <ArrowUpRight size={17} /></Link>
      </div>

      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" aria-label="KitaLabel beranda" className="footer-brand__logo">
            <Image src="/logo.webp" alt="KitaLabel" width={154} height={52} />
          </Link>
          <h2>Cetak Label? <span>KitaLabel aja!</span></h2>
          <p>Bikin label jadi simpel. Di manapun dan kapanpun, cetak label nggak pernah semudah ini.</p>
          <div className="footer-contact">
            <div className="footer-contact__item"><MapPin size={17} aria-hidden="true" /><span><strong>Alamat</strong>Jl. Kapuk Blok F20-16E Delta Silikon 3, Lippo Cikarang</span></div>
            <div className="footer-contact__item"><Clock3 size={17} aria-hidden="true" /><span><strong>Jam operasional</strong>Senin–Jumat, 09.00–17.00 WIB</span></div>
          </div>
        </div>

        <div className="footer-links">
          {footerGroups.map((group) => (
            <div className="footer-links__group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((label, index) => (
                  <li key={label}><Link href={group.hrefs[index]}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="footer-bottom"><span>© KitaLabel. All rights reserved.</span><span>Partner label pilihan brand Indonesia</span></div>
    </footer>
  );
}

