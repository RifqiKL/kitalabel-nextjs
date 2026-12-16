import { Hero } from "@/containers/home/Hero";
import { CekHarga } from "@/containers/home/CekHarga";
import { HasilCetak } from "@/containers/home/HasilCetak";
import { Faq } from "@/containers/home/Faq";

export default function Home() {
  return (
    <div className="pt-24">
      <Hero />
      <CekHarga />
      <HasilCetak />
      <Faq />
    </div>
  );
}
