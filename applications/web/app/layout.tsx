import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RouterHashFix from "@/components/layout/RouterHashFix";
import Toasts from "@/components/layout/Toasts";
import { getProfile, getProjects, getSectionVisibility } from "@/lib/data";
import { getContactEmail, getHandle, getSiteUrl, getSocialLinks, getVisibleSections, site } from "@/lib/site";
import { themeScript } from "@/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "Portfólio Profissional | Projetos e Experiências",
  description: site.description,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: `Portfolio | ${site.name}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
  colorScheme: "dark light",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, projects, visibility] = await Promise.all([getProfile(), getProjects(), getSectionVisibility()]);
  const handle = getHandle(profile);
  const socialLinks = getSocialLinks(profile);
  const sections = getVisibleSections(visibility);

  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      data-theme-pref="dark"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-svh overflow-x-clip font-sans antialiased">
        <a href="#main" className="skip-link">
          Pular para o conteúdo
        </a>
        <div aria-hidden className="scroll-progress fixed inset-x-0 top-0 z-[60] h-0.5 bg-accent-text" />
        <Navbar
          handle={handle}
          email={getContactEmail(profile)}
          socialLinks={socialLinks}
          sections={sections}
          projects={projects.map((project) => ({ title: project.title, slug: project.slug }))}
        />
        {children}
        <Footer handle={handle} name={profile?.name ?? site.name} socialLinks={socialLinks} sections={sections} />
        <Toasts />
        <RouterHashFix />
      </body>
    </html>
  );
}
