import type { Metadata } from "next"; import "./globals.css";
export const metadata: Metadata={title:"Cyber Rescue | Operation Dark Trace",description:"Cyber Escape Challenge"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fr"><body>{children}</body></html>}
