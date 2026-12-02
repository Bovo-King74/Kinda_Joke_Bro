import original from "../../playwright.config";

export default {
  ...original,
  testDir: "../../tests/e2e",
  outputDir: "../../build/qa/revision",
  use: { ...original.use, baseURL: "http://127.0.0.1:5175" },
  webServer: undefined,
};
