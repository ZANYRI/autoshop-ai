import type { Metadata } from "next";
import { Footer, Header } from "@/components";
import "./globals.css";

export const metadata: Metadata = {
  title: "Автозапчасти онлайн - AutoParts Shop",
  description: "Каталог автозапчастей, подбор по артикулу и помощь с совместимостью по России",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="page-grid min-h-full flex flex-col">
        <Header />
        <main className="flex-1 w-full px-4 pb-12 pt-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
        <Footer />
      </body>
    </html>
  );
}
