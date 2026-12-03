// Rivet API fixtures. Shapes mirror what inline_signup.js reads (see the
// widget's R(), b(), O(), v(), y() helpers and the ub/uO/uA components).
const f = (id, field, placeholder, label, is_optional, row, col, show_label = false) => ({
  field: { id, field, placeholder, label, is_optional, show_label },
  row_order: row,
  col_order: col,
});

// Same six fields, order and placeholders as the original SubscribeForm.
const FIELDS = (showLabel) => [
  f("f1", "first_name", "First Name", "First Name", true, 0, 0, showLabel),
  f("f2", "last_name", "Last Name", "Last Name", true, 0, 1, showLabel),
  f("f3", "email", "Email*", "Email", false, 1, 0, showLabel),
  f("f4", "phone", "555-555-5555", "Phone Number", true, 1, 1, showLabel),
  f("f5", "country", "Country", "Country", true, 2, 0, showLabel),
  f("f6", "zip", "Zip Code", "Zip Code", true, 2, 1, showLabel),
];

export function widgetConfig(variant, widgetId) {
  const loud = variant === "loud";
  return {
    user_id: "u_fixture",
    disable_default_branding: false,
    widget: {
      id: widgetId,
      is_inline: true,
      fan_survey_id: "s_fixture",
      success_title: "You're in",
      success_subtitle: "Thanks for subscribing. Watch your inbox for news from Hunter.",
      success_redirect_url: null,
      spotify_action: null,
      hide_consent_text: false,
      hide_rivet_logo: false,
      font_assets: null,
      // Rivet passes raw dashboard numbers; the script appends rem/px itself.
      styles: loud
        ? {
            border_radius: "24",
            background_color: "#3B0A6B",
            padding_top: "4",
            padding_left: "3",
            padding_right: "3",
            title_color: "#FFD400",
            title_font_size: "2.5",
            focus_outline_color: "#00FF88",
            field_background_color: "#FFFFFF",
            field_text_color: "#111111",
            field_border_color: "#FF00AA",
            field_border_radius: "30",
            field_border_width_bottom: "4",
            field_placeholder_color: "#FF00AA",
            field_height: "3.5",
            field_text_font_size: "1.25",
            button_color: "#FF00AA",
            button_text_color: "#FFFF00",
            button_border_radius: "40",
            button_width: "12",
            consent_text_color: "#00FFFF",
            consent_text_font_size: "1",
            inline_fields_gap: "3",
            fields_gap: "3",
            error_color: "#00FF00",
          }
        : {},
      steps: [
        {
          id: "st1",
          order: 0,
          title: loud ? "Join the list" : "",
          subtitle: loud ? "News, tour dates and new music first." : "",
          image_path: loud ? "widgets/fixture.jpg" : null,
          submit_button_text: "Subscribe",
          is_submit_button_inline: false,
          fields: FIELDS(loud),
          questions: [],
        },
      ],
    },
  };
}

export const FINE_PRINT = {
  fine_print:
    "By signing up, you agree to receive recurring automated marketing messages from Hunter Flynn at the number and email provided. Consent is not a condition of purchase. Msg & data rates may apply. Reply STOP to cancel. See our [Terms](https://www.rivet.app/terms) and [Privacy Policy](https://www.rivet.app/privacy).",
};

export const CHECKBOXES = (variant) =>
  variant === "loud"
    ? {
        checkboxes: [
          { id: "cb1", text: "I agree to receive **SMS** updates", required: true, default_checked: false, order: 0 },
        ],
      }
    : { checkboxes: [] };
