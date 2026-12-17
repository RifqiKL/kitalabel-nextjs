import { Hero } from "@/containers/home/Hero";
import { CekHarga } from "@/containers/home/CekHarga";
import { HasilCetak } from "@/containers/home/HasilCetak";
import { Faq } from "@/containers/home/Faq";
import { Skala } from "@/containers/home/Skala";

export default function Home() {
  return (
    <div className="pt-24">
      <Hero />
      <CekHarga />
      <HasilCetak />
      <Skala />
      <Faq />
    </div>
  );
}
