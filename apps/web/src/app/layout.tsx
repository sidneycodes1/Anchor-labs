import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { PrivyWrapper } from "@/components/privy-provider"
import { Navigation } from "@/components/navigation"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "AnchorLab — Prove it happened. Prove it hasn't changed.",
  description: "DeSci provenance/trust web app using the Vera Anchor SDK",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <PrivyWrapper>
          <Navigation />
          {children}
        </PrivyWrapper>
      </body>
    </html>
  )
}
