// Profilul telefonului de referință pentru teste: Samsung Galaxy S26 Ultra (ecran ~6,9", ~412 px CSS lățime,
// densitate mare, atingere). Valorile sunt cele ale clasei de telefoane Ultra; Chromium nu emulează One UI.
// Limba implicită a testelor e româna (ro-RO); test_i18n.js o suprascrie cu en-GB.
module.exports = {
  name: "Galaxy S26 Ultra (profil de test)",
  context: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 3.5, isMobile: true, hasTouch: true, locale: "ro-RO",
             userAgent: "Mozilla/5.0 (Linux; Android 16; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36 wv" },
  // Pentru verificări automate densitatea 1 e suficientă; capturile pentru oameni folosesc context (3,5).
  check: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ro-RO" },
};
