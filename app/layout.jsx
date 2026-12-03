import "./globals.css";

export const metadata = {
  title: "BNF Shopping Centre — Mens Wear, Chowk Azam Layyah",
  description:
    "BNF Shopping Centre, Saddar Bazaar, Layyah Road, Chowk Azam, Layyah. Mens wear for customers who like to wear brands — winter stock, sweat shirts, tracksuits, safari suits, baggy denim, waistcoats. Order on WhatsApp: 03116471209. Price on WhatsApp.",
  openGraph: {
    title: "BNF Shopping Centre — Mens Wear, Chowk Azam Layyah",
    description:
      "Mens wear for customers who like to wear brands. Order on WhatsApp — price on WhatsApp.",
    type: "website",
  },
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
