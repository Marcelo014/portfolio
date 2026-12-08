import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import ParticleNetwork from "./components/ParticleNetwork";
import { ASSETS, assetExists } from "./lib/assets";

const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const plexSans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"] });
// IBM Plex Mono isn't a variable font, so its weights are listed.
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

const title = "Marcelo | Portfolio";
const description = "Computer Science student building cool things on the web.";

// Asset slots (see CLAUDE.md): the favicon and social card images are added only
// when their files exist in /public. Otherwise app/favicon.ico stays the icon and
// there's no OG image. On Vercel, Next resolves the relative image URL against the
// production domain automatically.
export function generateMetadata() {
  const metadata = { title, description };

  if (assetExists(ASSETS.monogramFavicon)) {
    metadata.icons = {
      icon: [{ url: ASSETS.monogramFavicon, type: "image/png" }],
      apple: [{ url: ASSETS.monogramFavicon, type: "image/png" }],
    };
  }

  if (assetExists(ASSETS.ogImage)) {
    const image = { url: ASSETS.ogImage, width: 1200, height: 630, alt: title };
    metadata.openGraph = { title, description, type: "website", images: [image] };
    metadata.twitter = { card: "summary_large_image", title, description, images: [image] };
  }

  return metadata;
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col">
        <ParticleNetwork />
        {children}
      </body>
    </html>
  );
}
