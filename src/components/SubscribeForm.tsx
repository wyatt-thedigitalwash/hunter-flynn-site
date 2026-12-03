import RivetSignup from "@/components/rivet/RivetSignup";
import { RIVET_THEME_CSS } from "@/components/rivet/rivetTheme";
import { RIVET_SIGNUP_WIDGET_ID } from "@/lib/rivet";

// Footer signup: the Rivet fan signup widget (managed in the Rivet dashboard),
// restyled to the original footer form. The footer has no heading over the
// form, so Rivet's title/subtitle stay hidden too.
export default function SubscribeForm() {
  return (
    <div className="w-full mb-4">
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
        loadingClassName="min-h-[470px] md:min-h-[300px]"
        fallbackClassName="font-adobe text-white/60 text-sm text-center py-4"
      />
    </div>
  );
}
