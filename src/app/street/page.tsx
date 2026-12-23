import { Directory } from "@/components/street/directory";
import { Footer } from "@/components/street/footer";
import { Walk } from "@/components/street/walk";

export default function Street() {
  return (
    <>
      <main id="main">
        <Walk />
        <Directory />
      </main>
      <Footer />
    </>
  );
}
