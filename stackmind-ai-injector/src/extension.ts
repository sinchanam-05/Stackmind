import * as vscode from "vscode";
// Use dynamic import for 'node-fetch' to handle TypeScript compatibility
// In newer Node.js/VS Code environments, 'fetch' might be built-in, but this is safer.
const fetch = require("node-fetch");

// The URL of your running Express server
const API_URL = "http://localhost:3000/api/queries";

/**
 * Main function called when the extension is activated.
 */
export function activate(context: vscode.ExtensionContext) {
  // Register a command that will be available in the VS Code Command Palette (Ctrl+Shift+P)
  let disposable = vscode.commands.registerCommand(
    "stackmind-ai-injector.injectSnippet",
    async () => {
      // 1. Fetch saved queries from the Express backend
      let queries: any[] = [];
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        queries = await response.json();
      } catch (error) {
        vscode.window.showErrorMessage(
          `StackMind Connection Error: Could not connect to backend at ${API_URL}. Ensure server is running.`
        );
        console.error(error);
        return; // Stop execution on error
      }

      // 2. Prepare data for the VS Code Quick Pick menu
      const quickPickItems = queries.map((q) => ({
        label: q.title,
        description: q.url,
        snippet: q.snippet || "No executable snippet captured.",
        detail: `Saved: ${new Date(q.timestamp).toLocaleDateString()}`,
      }));

      // 3. Show the Quick Pick menu and wait for user selection
      const selection = await vscode.window.showQuickPick(quickPickItems, {
        placeHolder:
          "Select a saved StackMind snippet to inject into your editor...",
      });

      if (!selection || !selection.snippet) {
        return; // User cancelled or snippet is empty
      }

      // 4. Inject the selected snippet into the active editor
      const editor = vscode.window.activeTextEditor;
      if (editor) {
        editor.edit((editBuilder) => {
          // Insert the snippet at the current cursor position
          editBuilder.insert(editor.selection.start, selection.snippet);
        });
        vscode.window.showInformationMessage(
          `StackMind Injected: ${selection.label}`
        );
      } else {
        vscode.window.showErrorMessage("No active text editor found.");
      }
    }
  );

  // Add the command registration to the context so it's disposed when the extension is deactivated
  context.subscriptions.push(disposable);
}

// Function called when the extension is deactivated (clean-up)
export function deactivate() {}
