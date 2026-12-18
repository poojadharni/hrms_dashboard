const translatorScriptPath = "/assets/custom_login/js/desk_auto_translate.js";
const languageLabels = {
  en: "English",
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
  ta: "Tamil (தமிழ்)",
  te: "Telugu (తెలుగు)",
};

function getTranslator() {
  return window.frappe?.custom_login?.translator?.open;
}

function waitForTranslator(timeout = 1500) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const poll = () => {
      const open = getTranslator();
      if (typeof open === "function") return resolve(open);
      if (Date.now() - startedAt >= timeout) {
        return reject(new Error("The Desk Translator did not initialize."));
      }
      window.setTimeout(poll, 100);
    };
    poll();
  });
}

async function fetchTranslatorSettings() {
  const response = await fetch("/api/method/custom_login.api.translator.get_settings", {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.exc || !payload.message) {
    throw new Error(payload.exception || payload.message || "Could not load Desk Translator settings.");
  }
  if (!payload.message.enabled) throw new Error("The Desk Translator is disabled on this site.");
  return payload.message;
}

function openSharedTranslatorDialog(settings) {
  const frappe = window.frappe;
  if (!frappe?.ui?.Dialog) throw new Error("Frappe's dialog interface is unavailable.");

  const storage = {
    language: "desk_auto_translate_language",
    approval: "desk_auto_translate_approved",
  };
  let approved = localStorage.getItem(storage.approval) === "1";
  let language = localStorage.getItem(storage.language) || settings.default_language;
  if (!settings.languages.includes(language)) language = settings.default_language;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[character]);
  const options = settings.languages.map((code) =>
    `<option value="${escapeHtml(code)}">${escapeHtml(languageLabels[code] || code)}</option>`
  ).join("");
  const dialog = new frappe.ui.Dialog({
    title: frappe._ ? frappe._("Translator") : "Translator",
    size: "small",
    fields: [{ fieldtype: "HTML", fieldname: "translator" }],
    primary_action_label: frappe._ ? frappe._("Apply") : "Apply",
    primary_action: () => {
      const select = dialog.fields_dict.translator.$wrapper.find(".dat-language-select")[0];
      const target = select?.value;
      if (!settings.languages.includes(target)) return;
      const apply = () => {
        approved = true;
        language = target;
        localStorage.setItem(storage.approval, "1");
        localStorage.setItem(storage.language, target);
        document.cookie = target === settings.default_language
          ? `googtrans=;path=/;max-age=0;SameSite=Lax`
          : `googtrans=/${settings.default_language}/${target};path=/;max-age=31536000;SameSite=Lax`;
        if (target === settings.default_language) {
          localStorage.removeItem("__GT_TRANSLATE_LANGS");
          window.__GT?.translator?.revert?.();
        } else {
          localStorage.setItem("__GT_TRANSLATE_LANGS", JSON.stringify({
            srcLang: settings.default_language,
            tgtLang: target,
          }));
          loadTranslationWidget(settings);
          if (typeof window.doGTranslate === "function") {
            window.doGTranslate(`${settings.default_language}|${target}`);
          }
        }
        dialog.hide();
      };
      if (!approved && settings.require_approval) {
        frappe.confirm(
          "Enable GTranslate translation? This loads GTranslate and sends visible page text to GTranslate for translation.",
          apply,
          () => { select.value = language; }
        );
      } else {
        apply();
      }
    },
  });
  dialog.fields_dict.translator.$wrapper.html(`
    <div class="dat-translator-dialog notranslate">
      <label class="dat-language-label" for="dat-dialog-language-select">${frappe._ ? frappe._("Display language") : "Display language"}</label>
      <select id="dat-dialog-language-select" class="dat-language-select">${options}</select>
      <button type="button" class="dat-retranslate">${frappe._ ? frappe._("Re-translate this page") : "Re-translate this page"}</button>
      <div class="dat-consent-note"></div>
    </div>
  `);
  const select = dialog.fields_dict.translator.$wrapper.find(".dat-language-select")[0];
  select.value = language;
  dialog.fields_dict.translator.$wrapper.find(".dat-retranslate").on("click", () => {
    if (!approved || language === settings.default_language) return;
    window.__GT?.translator?.revert?.();
    window.setTimeout(() => window.doGTranslate?.(`${settings.default_language}|${language}`), 150);
  });
  dialog.show();
}

function loadTranslationWidget(settings) {
  if (window.doGTranslate || document.querySelector("script[data-dashboard-gtranslate]")) return;
  window.gtranslateSettings = {
    default_language: settings.default_language,
    languages: settings.languages,
    wrapper_selector: settings.wrapper_selector,
    native_language_names: settings.native_language_names,
    select_language_label: settings.select_language_label,
    detect_browser_language: false,
  };
  let wrapper = document.querySelector(settings.wrapper_selector);
  if (!wrapper) {
    wrapper = document.createElement("div");
    wrapper.className = "desk-auto-translate-widget-wrapper notranslate";
    wrapper.style.display = "none";
    document.body.appendChild(wrapper);
  }
  const script = document.createElement("script");
  script.src = settings.widget_url;
  script.async = true;
  script.dataset.dashboardGtranslate = "1";
  document.head.appendChild(script);
}

export async function openDeskTranslator() {
  const existingOpen = getTranslator();
  if (typeof existingOpen === "function") {
    existingOpen();
    return;
  }

  // The Desk bundle may not be included on every deployed dashboard route.
  // Load its own implementation so language options, approval, cookie, and
  // saved preference remain identical to the Desk Translator.
  if (!window.__CUSTOM_LOGIN_TRANSLATOR_LOADED__) {
    const existingScript = [...document.scripts].find((script) =>
      script.src.includes("/assets/custom_login/js/desk_auto_translate.js")
    );
    if (!existingScript) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = translatorScriptPath;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error("Could not load the Desk Translator."));
        document.head.appendChild(script);
      });
    }
  }

  try {
    const open = await waitForTranslator();
    open();
    return;
  } catch {
    // Some deployed Desk bundles load before the dashboard but never expose
    // their API (for example, app_ready already fired). Use the same backend
    // settings and storage keys to open an equivalent dialog here.
  }
  const settings = await fetchTranslatorSettings();
  openSharedTranslatorDialog(settings);
}
