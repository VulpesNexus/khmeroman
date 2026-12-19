// Takes docs/preview.png again: the top of the page with a sentence in it, 1200 by 630, in a headless browser.
// The text box is drawn short so that two systems show. Usage: node tools/preview.js
const path = require("node:path"), { open } = require("../tests/browser.js");
(async () => {
  const b = await open({ width: 1000, height: 525 });
  try {
    await b.send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 525, deviceScaleFactor: 1.2, mobile: false });
    await b.send("Emulation.setScrollbarsHidden", { hidden: true });
    await b.type("ព្រះរាជាណាចក្រកម្ពុជា ជាប្រទេសមួយនៅអាស៊ីអាគ្នេយ៍។");
    await new Promise(r => setTimeout(r, 2500));
    await b.run(`(() => { const t = document.getElementById("khmerInput"); t.style.minHeight = "0"; t.style.height = "78px"; t.style.resize = "none"; })(); document.activeElement.blur(); scrollTo(0, 0)`);
    await new Promise(r => setTimeout(r, 400));
    await b.shot(path.join(__dirname, "..", "docs", "preview.png"));
  } finally { await b.close(); }
})();
