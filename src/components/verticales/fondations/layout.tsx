import type { ReactNode } from "react";
import { BannerManager } from "#/components/banner/banner-manager";
import { NPSBanner } from "#/components/banner/nps";
import Footer from "#/components/footer";
import { Question } from "#/components/question";
import SocialNetworks from "#/components/social-network";
import { BackToTop } from "#/components-ui/back-to-top";
import type { IUniteLegale } from "#/models/core/types";
import { FondationHeader } from "./header";

export function FondationLayout({
  children,
  uniteLegale: _,
}: {
  children: ReactNode;
  uniteLegale: IUniteLegale | null;
}) {
  return (
    <>
      <NPSBanner />
      <BannerManager />
      <FondationHeader />
      <main className="fr-container">
        <div className="content-container">{children}</div>
      </main>
      <SocialNetworks />
      <Question />
      <Footer />
      <BackToTop />
    </>
  );
}
