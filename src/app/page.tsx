import { Hero } from "@/containers/home/Hero";
import { HasilCetak } from "@/containers/home/HasilCetak";

export default function Home() {
  return (
    <div className="pt-24">
      <Hero />
      <HasilCetak />
    </div>
  );
}
