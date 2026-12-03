"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import RivetSignup, { type RivetView } from "@/components/rivet/RivetSignup";
import { RIVET_THEME_CSS } from "@/components/rivet/rivetTheme";

// Rivet fan signup widget (managed in the Rivet dashboard), restyled to the
// original subscribe bar. The section keeps its own heading; once Rivet shows
// its confirmation, that takes the heading's place.
export const RIVET_SIGNUP_WIDGET_ID = "18c4b10a-1ed0-4449-b9dd-102fb9e0376b";

export default function SubscribeBar() {
  const pathname = usePathname();
  const [view, setView] = useState<RivetView>("loading");

  // Giveaway pages carry their own entry form; a second signup bar competes with it.
  if (pathname?.startsWith("/giveaways")) return null;

  const done = view === "success";

  return (
    <section
      className="w-full bg-black px-8 py-12 md:px-20 md:py-16"
      style={{ borderTop: "1px solid #1a1a1a" }}
      aria-label="Subscribe"
      hidden={view === "failed"}
    >
      <div className="max-w-[900px] mx-auto">
        {!done && (
          <div className="text-center mb-8">
            <h2 className="font-[family-name:var(--font-display)] text-[28px] md:text-[36px] uppercase text-white leading-none">
              Stay Connected
            </h2>
            <p
              className="font-[family-name:var(--font-body)] text-[14px] mt-3"
              style={{ color: "#717171" }}
            >
              Subscribe for news, releases, and tour announcements from Big Machine Records and Nashville Harbor Records.
            </p>
          </div>
        )}

        <RivetSignup
          widgetId={RIVET_SIGNUP_WIDGET_ID}
          theme={RIVET_THEME_CSS}
          labels="sr-only"
          header="hidden"
          placeholders={{
            first_name: "First Name",
            last_name: "Last Name",
            email: "Email",
            phone: "555-555-5555",
            zip: "Zip Code",
            country: "Country",
          }}
          requiredMark="*"
          // The fine print saved in Rivet links the retired /privacy page.
          linkFixes={{
            "https://www.bigmachinerecords.com/privacy": "https://www.bigmachinerecords.com/legal/privacy",
          }}
          onViewChange={setView}
          loadingClassName="min-h-[520px] md:min-h-[330px]"
        />
      </div>
    </section>
  );
}
