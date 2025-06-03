import { Montserrat } from "next/font/google";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Toaster } from "sonner";

const montserrat = Montserrat({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata = {
  title: "Rabt Naturals",
  description: "Natural skincare products for healthy, glowing skin",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${montserrat.className} antialiased`}
      >
        <Header />
        {children}
        <Footer />
        <Toaster 
          position="top-right"
          richColors
          expand={true}
          duration={4000}
          closeButton
        />
      </body>
    </html>
  );
}
