import { Directory } from "@/components/directory";
import { Footer } from "@/components/footer";
import { Walk } from "@/components/walk";

export default function Home() {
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
