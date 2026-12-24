import Navbar from "@/components/ui/navbar";
import { Footer } from "@/containers/Footer";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
