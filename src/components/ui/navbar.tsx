'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { Button } from "./button";

const products = [
  { title: "Label Makanan & Snack", description: "Buat toples, pouch, sampai box", href: "/produk/label-makanan", image: "/produk/menu/makanan.webp" },
  { title: "Label Minuman", description: "Aman di kulkas, tahan embun", href: "/produk/label-minuman", image: "/produk/menu/minuman.webp" },
  { title: "Label Kosmetik & Essential Oil", description: "Dari jar krim sampai botol 10 ml", href: "/produk/label-kosmetik", image: "/produk/menu/kosmetik.webp" },
  { title: "Label Obat & Suplemen", description: "Aturan pakai tetap jelas dibaca", href: "/produk/label-obat", image: "/produk/menu/obat.webp" },
  { title: "Label Kimia & Rumah Tangga", description: "Sabun cuci, pupuk, dan pembersih", href: "/produk/label-bahan-kimia", image: "/produk/menu/kimia.webp" },
  { title: "Label Kemasan", description: "Untuk box, kaleng, dan segel", href: "/produk/label-kemasan", image: "/produk/menu/kemasan.webp" },
  { title: "Label Barcode", description: "Gampang di-scan di kasir", href: "/produk/label-barcode", image: "/produk/menu/barcode.webp" },
  { title: "Mesin Labelling", description: "Nempel label jadi cepat dan rapi", href: "/produk/mesin-labelling", image: "/produk/menu/mesin.webp" },
  { title: "Standing Pouch", description: "Sudah termasuk cetak desainmu", href: "/produk/standing-pouch", image: "/produk/menu/standing-pouch.webp" },
];

const menuLinks: Record<string, { title: string; description: string; href?: string }[]> = {
  Material: [
    { title: "Paper White", description: "Matte, hasil cetak tajam", href: "/material/paper-white" },
    { title: "Synthetic Paper", description: "Kuat dan tidak mudah sobek", href: "/material/synthetic-paper" },
    { title: "Film White", description: "Tahan air dan minyak", href: "/material/film-white" },
    { title: "Film Silver", description: "Efek metalik yang premium", href: "/material/film-silver" },
    { title: "Film Transparan", description: "Isi produk terlihat", href: "/material/film-transparan" },
    { title: "Film Pearlized", description: "Kilau mutiara yang elegan", href: "/material/pearlized" },
    { title: "Clear on Clear", description: "Menyatu dengan kemasan bening", href: "/material/clear-on-clear" },
  ],
  "Jenis Bisnis": [
    { title: "Makanan & Snack", description: "Label food-grade untuk toples, pouch, dan box", href: "/bisnis/makanan" },
    { title: "Minuman", description: "Tahan embun untuk botol dingin", href: "/bisnis/minuman" },
    { title: "Kosmetik & Skincare", description: "Finishing yang menaikkan kesan premium", href: "/bisnis/kosmetik" },
    { title: "Rumah Tangga", description: "Label kuat untuk produk harian", href: "/bisnis/rumah-tangga" },
    { title: "Farmasi & Herbal", description: "Aturan pakai tetap jelas dibaca", href: "/bisnis/farmasi" },
    { title: "Essential Oil & Aromaterapi", description: "Warna tajam untuk botol kecil", href: "/bisnis/essential-oil" },
    { title: "Kimia & Produk Cleaning", description: "Tahan cairan dan tetap terbaca", href: "/bisnis/kimia" },
  ],
  Lainnya: [
    { title: "Tentang Kami", description: "Kenali KitaLabel lebih dekat" },
    { title: "Bantuan", description: "Temukan jawaban dan panduan" },
  ],
};

const navItemClass = (active = false) =>
  `relative flex h-[62px] items-center gap-2 whitespace-nowrap px-3 text-[13px] font-medium text-gray-900 transition-colors hover:text-black after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-[#ff8800] after:transition-transform hover:after:scale-x-100 xl:px-4 xl:after:inset-x-3 ${active ? "after:scale-x-100" : ""}`;

function Navbar() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleMenu = (name: string) => setOpenMenu((current) => current === name ? null : name);

  return (
    <>
      {openMenu && <Button variant={"unstyled"} aria-label="Tutup menu" className="fixed inset-0 z-40 cursor-default w-screen h-screen bg-black/25 backdrop-blur-[5px]" onClick={() => setOpenMenu(null)} />}
      <nav ref={rootRef} aria-label="Navigasi utama" className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
        <div className="relative mx-auto flex min-h-[62px] items-center justify-between rounded-[20px] border border-gray-200 bg-white px-4 shadow-sm sm:px-4">
          <Link href="/" aria-label="KitaLabel beranda" className="shrink-0">
            <Image src="/logo.webp" alt="KitaLabel" width={150} height={42} priority className="h-auto w-[128px] sm:w-[150px]" />
          </Link>

          <div className="hidden h-full items-center gap-0 lg:flex">
            <Button variant={"unstyled"} onClick={() => toggleMenu("Produk")} onMouseEnter={() => setOpenMenu("Produk")} aria-expanded={openMenu === "Produk"} className={navItemClass(openMenu === "Produk")}>
              Produk <ChevronDown className={`size-4 transition-transform ${openMenu === "Produk" ? "rotate-180" : ""}`} />
            </Button>
            <Button variant={"unstyled"} onClick={() => toggleMenu("Material")} onMouseEnter={() => setOpenMenu("Material")} aria-expanded={openMenu === "Material"} className={navItemClass(openMenu === "Material")}>
              Material <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-indigo-700">New</span><ChevronDown className={`size-4 transition-transform ${openMenu === "Material" ? "rotate-180" : ""}`} />
            </Button>
            <Button variant={"unstyled"} onClick={() => toggleMenu("Jenis Bisnis")} onMouseEnter={() => setOpenMenu("Jenis Bisnis")} aria-expanded={openMenu === "Jenis Bisnis"} className={navItemClass(openMenu === "Jenis Bisnis")}>
              Jenis Bisnis <ChevronDown className={`size-4 transition-transform ${openMenu === "Jenis Bisnis" ? "rotate-180" : ""}`} />
            </Button>
            <Link href="/design-studio" onMouseEnter={() => setOpenMenu(null)} className={navItemClass()}>Design Studio <ArrowUpRight className="size-3.5 text-gray-500" /></Link>
            <Button variant={"unstyled"} onClick={() => toggleMenu("Lainnya")} onMouseEnter={() => setOpenMenu("Lainnya")} aria-expanded={openMenu === "Lainnya"} className={navItemClass(openMenu === "Lainnya")}>
              Lainnya <ChevronDown className={`size-4 transition-transform ${openMenu === "Lainnya" ? "rotate-180" : ""}`} />
            </Button>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Button variant={"unstyled"} aria-label="Cari" className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-black"><Search className="size-[18px]" /></Button>
            <Button variant={"unstyled"} aria-label="Keranjang belanja, 2 barang" className="relative border-r border-gray-200 px-3 py-1 text-gray-900">
              <ShoppingCart className="size-[19px]" /><span className="absolute -right-0.5 -top-1 flex size-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-semibold text-white">2</span>
            </Button>
            <Button variant={"unstyled"} className="flex items-center gap-2 pl-2 text-sm font-medium"><span className="flex size-7 items-center justify-center rounded-full bg-orange-500 text-[11px] font-bold text-black">RP</span><span className="hidden xl:inline">Rani</span></Button>
            <Link href="/#cek-harga" className="ml-1 rounded-2xl bg-[#ff8800] px-5 py-3 text-xs font-semibold text-black transition hover:bg-orange-500">Cek Harga</Link>
          </div>

          <Button variant={"unstyled"} className="rounded-lg p-2 text-gray-800 sm:hidden" aria-label={mobileOpen ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((value) => !value)}>
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>

        {openMenu === "Produk" && <div onMouseLeave={() => setOpenMenu(null)} className="absolute left-3 right-3 top-[calc(100%+6px)] z-50 max-h-[calc(100vh-90px)] overflow-y-auto rounded-[22px] border border-gray-200 bg-white py-6 shadow-[0_16px_48px_rgba(0,0,0,0.15)] sm:left-5 sm:right-5 lg:py-7">
          <div className="mx-auto grid w-full max-w-[1512px] gap-6 px-7 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0">
              <p className="mb-4 pl-1 text-[11px] font-medium uppercase tracking-[0.06em] text-gray-500">Pilih yang cocok buat produkmu</p>
              <div className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => <Link key={product.title} href={product.href} onClick={() => setOpenMenu(null)} className="group flex min-w-0 items-center gap-3 rounded-xl p-2 transition hover:bg-gray-50">
                  <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[15px] bg-gray-100"><Image src={product.image} alt="" width={56} height={56} className="size-full object-contain" /></span>
                  <span className="min-w-0"><span className="block text-[13px] font-semibold leading-5 text-gray-950">{product.title}</span><span className="block text-xs leading-[18px] text-gray-500">{product.description}</span></span>
                </Link>)}
              </div>
              <Link href="/produk/paket-label" onClick={() => setOpenMenu(null)} className="group mt-3 flex w-fit items-center gap-2 rounded-lg px-2 py-1 text-[13px] font-medium text-gray-900 hover:text-blue-700">
                Produkmu lebih dari 1 varian? Lihat paket label <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <aside className="relative flex min-h-[240px] flex-col overflow-hidden rounded-[20px] bg-[#0715ff] p-6 text-white sm:min-h-[260px] lg:min-h-[300px]">
              <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-medium">Cetak sampel</span>
              <h2 className="mt-3 max-w-[250px] text-xl font-bold leading-[1.3]">Cek dulu sebelum cetak banyak.</h2>
              <p className="mt-2 max-w-[245px] text-[13px] leading-5 text-blue-50">Lihat warna, bahan, dan ukurannya langsung di kemasanmu.</p>
              <Link href="/produk/cetak-sampel" onClick={() => setOpenMenu(null)} className="mt-auto w-fit rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-gray-950 transition hover:bg-blue-50">Cetak Sampel</Link>
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-5 -right-3 flex rotate-[-12deg] gap-1 opacity-90">
                <Image src="/navbar/makanan.webp" alt="" width={72} height={92} className="rounded-xl bg-white object-contain shadow-lg" />
                <Image src="/navbar/makanan.webp" alt="" width={62} height={78} className="mt-3 rounded-xl bg-white object-contain shadow-lg" />
              </div>
            </aside>
          </div>
        </div>}

        {(openMenu === "Material" || openMenu === "Jenis Bisnis") && menuLinks[openMenu] && <div onMouseLeave={() => setOpenMenu(null)} className="absolute left-3 right-3 top-[calc(100%+6px)] z-50 rounded-[22px] border border-gray-200 bg-white py-6 shadow-[0_16px_48px_rgba(0,0,0,0.15)] sm:left-5 sm:right-5">
          <div className="mx-auto w-full max-w-[1512px] px-7">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-gray-500">Jelajahi {openMenu.toLowerCase()}</p>
            <div className="grid max-w-[580px] gap-2 sm:grid-cols-2">{menuLinks[openMenu].map((item) => <Link key={item.title} href={item.href ?? "/produk"} onClick={() => setOpenMenu(null)} className="rounded-xl p-3 hover:bg-gray-50"><span className="block text-sm font-semibold">{item.title}</span><span className="text-xs text-gray-500">{item.description}</span></Link>)}</div>
          </div>
        </div>}

        {openMenu === "Lainnya" && menuLinks.Lainnya && <div onMouseLeave={() => setOpenMenu(null)} className="absolute left-1/2 top-[calc(100%+6px)] z-50 w-[min(580px,calc(100vw-32px))] -translate-x-1/2 rounded-[20px] border border-gray-200 bg-white p-5 shadow-xl">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-gray-500">Jelajahi lainnya</p><div className="grid gap-2 sm:grid-cols-2">{menuLinks.Lainnya.map((item) => <Link key={item.title} href={item.href ?? "/produk"} onClick={() => setOpenMenu(null)} className="rounded-xl p-3 hover:bg-gray-50"><span className="block text-sm font-semibold">{item.title}</span><span className="text-xs text-gray-500">{item.description}</span></Link>)}</div>
        </div>}

        {mobileOpen && <div className="absolute left-3 right-3 top-[calc(100%+6px)] z-50 rounded-[20px] border border-gray-200 bg-white p-4 shadow-xl sm:hidden">
          <div className="flex flex-col">
            {["Produk", "Material", "Jenis Bisnis", "Lainnya"].map((item) => <Button variant={"unstyled"} key={item} onClick={() => { setMobileOpen(false); setOpenMenu(item); }} className="flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium hover:bg-gray-50">{item}<ChevronDown className="size-4" /></Button>)}
            <Link href="/design-studio" className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-gray-50">Design Studio</Link>
            <Link href="/#cek-harga" className="mt-2 rounded-xl bg-[#ff8800] px-4 py-3 text-center text-sm font-semibold">Cek Harga</Link>
          </div>
        </div>}
      </nav>
    </>
  );
}

export default Navbar;
