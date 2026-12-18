const translatorScriptPath = "/assets/custom_login/js/desk_auto_translate.js";

function getTranslator() {
  return window.frappe?.custom_login?.translator?.open;
}

function waitForTranslator(timeout = 5000) {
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

  const open = await waitForTranslator();
  open();
}
