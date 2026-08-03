/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

const plugin = (name) => ({
  displayName: name,
  rootDir: `plugins/${name}`,
  testMatch: ["<rootDir>/{src/__tests__,tests}/**/*.js"],
  collectCoverageFrom: ["src/**/*.js", "!src/__tests__/**"],
});

export default {
  projects: [
    {
      displayName: "sync-api-docs",
      rootDir: "sync-api-docs",
      testMatch: ["<rootDir>/__tests__/**/*.test.js"],
      collectCoverageFrom: ["*.js"],
    },
    {
      displayName: "scripts",
      rootDir: "scripts",
      testMatch: ["<rootDir>/__tests__/**/*.test.js"],
      collectCoverageFrom: ["generate-llms-txt.js", "update-redirect/index.js"],
      // Transpiled sidebar written by generate-llms-txt while it runs.
      coveragePathIgnorePatterns: ["<rootDir>/temp-sidebar.js"],
    },
    plugin("remark-codeblock-language-as-title"),
    plugin("remark-lint-no-dead-urls"),
    plugin("remark-snackplayer"),
  ],
};
