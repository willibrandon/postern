import { readFile } from "node:fs/promises";

// vscode-languageclient 11 uses makeRe() only to validate these patterns.
// Minimatch 11 no longer builds regular expressions; an empty parsed set
// still identifies an empty/comment pattern. vscode-languageclient 12
// includes this compatibility change, so accept both source shapes.
export const languageClientMinimatch = {
  name: "languageclient-minimatch",
  setup(build) {
    build.onLoad(
      {
        filter:
          /[\\/]vscode-languageclient[\\/]lib[\\/]common[\\/](fileOperations|utils[\\/]globPattern)\.js$/,
      },
      async ({ path }) => {
        const contents = await readFile(path, "utf8");
        const legacyCheck = "if (!matcher.makeRe()) {";
        const currentCheck = "if (matcher.set.length === 0) {";
        if (contents.includes(currentCheck)) {
          return { contents, loader: "js" };
        }
        if (!contents.includes(legacyCheck)) {
          throw new Error(`Review the Minimatch compatibility patch for ${path}`);
        }
        return {
          contents: contents.replace(legacyCheck, currentCheck),
          loader: "js",
        };
      },
    );
  },
};
