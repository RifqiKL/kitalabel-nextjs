import Image from "next/image";
import Link from "next/link";
import { ClockIcon, MailIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const footerNavigations = [
  {
    title: "Produk",
    links: ["Label Makanan", "Label Minuman", "Label Kosmetik", "Label Kemasan Lainnya", "Label Barcode", "Label Obat"],
    hrefs: ["/bisnis/label-makanan", "/bisnis/label-minuman", "/bisnis/label-kosmetik", "/bisnis/label-kemasan-lainnya", "/bisnis/label-barcode", "/bisnis/label-obat"],
  },
  {
    title: "Material",
    links: ["Label Paper White", "Label Film White", "Label Film Silver", "Label Film Transparan", "Label Synthetic Paper"],
    hrefs: ["/material/label-paper-white", "/material/label-film-white", "/material/label-film-silver", "/material/label-film-transparan", "/material/label-synthetic-paper"],
  },
  {
    title: "Packing",
    links: ["Label Roll", "Label Sheet"],
    hrefs: ["/packing/label-roll", "/packing/label-sheet"],
  },
  {
    title: "KitaLabel",
    links: ["Tentang Kami", "Kontak Kami", "FAQ", "Blog"],
    hrefs: ["/tentang-kami", "/kontak-kami", "/faq", "/blog"],
  },
];

export function Footer() {
  return (
    <footer className="flex flex-col px-[44px] pt-14 pb-6">
      <div className="flex xl:flex-row flex-col space-y-10 xl:space-y-0 justify-between">
        <div className="flex flex-col gap-4 max-w-[280px]">
          <Image src="/logo.webp" alt="KitaLabel" width={154} height={52} />
          <div>
            <h3 className="text-lg font-bold">Cetak label? Kitalabel aja.</h3>
            <p className="text-sm text-gray-500 mt-2">Pesan label custom secara online, dari mana saja dan kapan saja.</p>
          </div>
          <div>
            <p className="text-sm font-bold">Pabrik</p>
            <p className="text-sm text-gray-500 mt-2">Delta Silikon 3, Lippo Cikarang, Jababeka</p>
          </div>
          <div>
            <p className="text-sm font-bold">Showroom</p>
            <p className="text-sm text-gray-500 mt-2">The Mansion Bougenville Tower Fontana | BF-33JI-4, Jl. Trembesi Blok D, Pademangan Timur, Jakarta Utara 14410 (dengan janji temu)</p>
          </div>
        </div>
        <div className="flex flex-row gap-12">
          {footerNavigations.map((navigation, index) => (
            <div key={index} className="flex flex-col gap-3">
              <p className="font-semibold text-sm">{navigation.title}</p>
              <div className="flex flex-col gap-6">
                {navigation.links.map((link, index) => {
                  return (
                    <Link key={index} href={navigation.hrefs[index]} className="text-sm text-gray-500">{link}</Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="max-w-[432px] xl:max-w-[340px] rounded-[20px] bg-gray-100 border border-[#EDEDED] p-5">
          <div className="border-b border-[#EDEDED]">
            <p className="font-semibold">Masih bingung pilih material?</p>
            <p className="text-sm text-gray-500 mt-2">Tim kami bantu pilih bahan dan ukurannya.</p>
          </div>
          <Button variant="outline" className="mt-4 flex flex-row bg-gray-100 gap-2 p-6 justify-center items-center rounded-full">
            <MessageCircleIcon />
            <span>Konsultasi</span>
          </Button>
          <hr className="my-4" />
          <div className="flex flex-col gap-5">
            <div className="flex flex-row gap-4">
              <PhoneIcon className="text-[#FF8A00]" />
              <Link href="tel:+62811858858" className="text-[13px] hover:underline text-gray-500">+62 811 858 858</Link>
            </div>
            <div className="flex flex-row gap-4">
              <MailIcon className="text-[#FF8A00]" />
              <Link href="mailto:info@kitalabel.id" className="text-[13px] hover:underline text-gray-500">info@kitalabel.id</Link>
            </div>
            <div className="flex flex-row gap-4">
              <ClockIcon className="text-[#FF8A00]" />
              <p className="text-[13px] text-gray-500">Senin sampai Jumat, 09.00 - 17.00 WIB</p>
            </div>
          </div>
        </div>
      </div>
      <hr className="my-6" />
      <div>
        <p className="text-sm text-gray-500">Copyright © KitaLabel. All rights reserved.</p>
      </div>
    </footer>
  );
}

