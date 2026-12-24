import { Hero } from "@/containers/home/Hero";
import { CekHarga } from "@/containers/home/CekHarga";
import { HasilCetak } from "@/containers/home/HasilCetak";
import { Faq } from "@/containers/home/Faq";
import { Skala } from "@/containers/home/Skala";
import { CeritaPelanggan } from "@/containers/home/CeritaPelanggan";
import { CaraPesan } from "@/containers/home/CaraPesan";
import { DesainLabel } from "@/containers/home/DesainLabel";
import { InspirasiDesain } from "@/containers/home/InspirasiDesain";
import { MulaiLabel } from "@/containers/home/MulaiLabel";

export default function Home() {
  return (
    <div className="pt-24">
      <Hero />
      <CekHarga />
      <HasilCetak />
      <DesainLabel />
      <InspirasiDesain />
      <Skala />
      <CeritaPelanggan />
      <CaraPesan />
      <Faq className="px-4 md:px-6" />
      <MulaiLabel />
    </div>
  );
}
