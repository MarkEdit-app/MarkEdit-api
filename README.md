# MarkEdit-api

Type definitions for the latest [MarkEdit](https://github.com/MarkEdit-app/MarkEdit) API.

Build extensions that customize editing, add native menus and toolbar controls, work with documents and files, and integrate with macOS services. MarkEdit provides the runtime; this package provides its TypeScript declarations, not a standalone implementation.

## References

- [MarkEdit Customization Guide](https://github.com/MarkEdit-app/MarkEdit/wiki/Customization)
- [MarkEdit Extensions](https://markedit-app.github.io/extensions/)
- [Complete API declarations](index.d.ts)
- [Example: Markdown Table Editor](https://github.com/MarkEdit-app/MarkEdit-mte)
- [Example: Text Highlight](https://github.com/MarkEdit-app/MarkEdit-highlight)
- [Example: Vue Language Package](https://github.com/MarkEdit-app/MarkEdit-lang-vue)

## Creating Themes

Modern CSS themes are recommended instead of JavaScript extensions for theming MarkEdit. See the [Theming guide](https://github.com/MarkEdit-app/MarkEdit/wiki/Theming) to get started.

## Usage

Add `markedit-api` to your TypeScript project's devDependencies:

```sh
npm install --save-dev markedit-api
```

Import the host-provided API:

```ts
import { MarkEdit } from 'markedit-api';
```

Use `import type` for interfaces such as `MenuItem`, `ToolbarItem`, and `TextRange`. The `MarkEdit` import itself is a runtime value: keep `markedit-api` external when [building](#building), because the package's JavaScript exports are only stubs.

### Extending the Editor

Use [CodeMirror extensions](https://codemirror.net/docs/extensions/) for editor behavior and [Lezer parsers](https://lezer.codemirror.net/) for syntax. Import supported modules normally; MarkEdit supplies them at runtime.

For example, register a keyboard command:

```ts
import { keymap } from '@codemirror/view';
import { insertTab } from '@codemirror/commands';

MarkEdit.addExtension(keymap.of([
  { key: 'Mod-Shift-i', run: insertTab },
]));
```

- `addExtension(extension)` accepts a CodeMirror extension, including an array of extensions. Use it for keymaps, decorations, view plugins, themes, and update listeners.
- `addMarkdownConfig(config)` accepts a [MarkdownConfig](https://github.com/lezer-parser/markdown?tab=readme-ov-file#user-content-markdownconfig) or an array of configs to extend Markdown parsing.
- `addCodeLanguage(language)` accepts a CodeMirror `LanguageDescription` or an array of descriptions to highlight fenced code blocks. See [Language Packages](https://codemirror.net/examples/lang-package/) for creating your own.
- `overrideHTMLLanguage(provider)` replaces the built-in HTML language. The provider receives an optional `matchClosingTags` configuration and returns `LanguageSupport`.

Register extensions, Markdown configs, and languages during initial script execution so they are available when editors are created. Bundle language packages that MarkEdit does not provide rather than marking them external.

### Lifecycle and Configuration

- Declare main-menu and toolbar items **once, synchronously when the script runs**. Do not defer registration to a ready callback or an asynchronous operation.
- Use `onAppReady(listener)` for application-level initialization. For a user script, the listener is called only once during the app lifecycle.
- Use `onEditorReady(editorView => { ... })` for editor initialization. Work with the supplied view rather than assuming a single editor exists.
- Read `editorConfig` for the current editor's theme, font, line wrapping, read-only mode, and other settings. Use `onEditorConfigChange((key, value) => { ... })` to react to changes.
- Read extension preferences from `userSettings`, which contains user-defined values from [settings.json](https://github.com/MarkEdit-app/MarkEdit/wiki/Customization#advanced-settings). Namespace your keys and validate their JSON values before using them.

These declarations describe the latest API, not necessarily every installed MarkEdit version. Document your extension's requirements and feature-detect optional integrations when supporting older releases. `runtimeInfo()` reports the app version and build, macOS version, and WebKit version for diagnostics.

Use `MarkEdit.runtimeInfo().layoutDirection` to arrange interface elements such as side-by-side panes. This reflects MarkEdit's interface, not the document's writing direction.

### Editing Text

`editorAPI` provides convenient text operations:

- `getText(range?)` and `setText(text, range?)` read or replace a `{ from, to }` range. **Omitting the range reads or replaces the entire document.**
- `getSelections()` and `setSelections(ranges)` work with multiple selections.
- `getLineNumber(position)` and `getLineRange(row)` use **zero-based** line numbers. `getLineCount()`, `getLineBreak()`, and `getNodeName(position)` help inspect the document.
- `undo()` and `redo()` use the editor's undo history.

Use `editorView` for full CodeMirror access. Dispatch transactions instead of modifying the editor DOM; `view.state.replaceSelection(text)` replaces all selections, and `view.state.changeByRange(...)` supports per-selection transformations.

Respect `editorConfig.readOnlyMode`. When work is asynchronous, do not blindly apply a result to whatever document or selection is current afterward: keep track of the originating view and revalidate the target, or ask the user to apply the result.

## Handling User Input

Prefer native controls for commands, prompts, and file selection when a custom JavaScript/CSS interface is unnecessary.

### Menus and Toolbars

`addMainMenuItem` adds commands to the **Extensions** submenu. Items support actions, state getters, icons, separators, keyboard shortcuts, and nested `children`.

This example shares a command between a menu item and a native toolbar button:

```ts
function playSystemBeep() {
  MarkEdit.playSystemBeep();
}

MarkEdit.addMainMenuItem({
  title: 'Play System Beep',
  key: 'b',
  modifiers: ['Command', 'Option'],
  action: playSystemBeep,
});

MarkEdit.addToolbarItem({
  id: 'com.example.sound.beep',
  type: 'button',
  title: 'Play System Beep',
  icon: 'speaker.wave.2',
  action: playSystemBeep,
});
```

Menu modifiers are case-sensitive: `Shift`, `Control`, `Command`, and `Option`. An uppercase `key` automatically enables `Shift`. Icons can be SF Symbol names or base64 image data.

Toolbar items support four shapes:

| Type | Purpose |
| --- | --- |
| `button` | A single action. |
| `menu` | A button opening menu entries, including separators and submenus. |
| `segmented` | A nonempty list of mutually exclusive choices. Each segment supplies a state getter; at most one may be selected, and no selection is allowed. |
| `group` | A nonempty list of independent buttons moved as one item. Nested groups and menus are not supported. |

Use stable, extension-namespaced toolbar IDs; never localize them. Duplicate IDs are rejected. By default, an item is offered in **Customize Toolbar**. Set `initialPlacement: 'toolbar'` to place a newly introduced ID at the leading end of the toolbar; changing this option later does not reposition it.

The item set and structure stay fixed after registration. Use synchronous, side-effect-free state getters for runtime changes. Button and menu state can override `isEnabled`, `title`, and `icon`; segment state supplies `isSelected` and optionally `isEnabled`.

Toolbar state refreshes after actions, but asynchronous actions are **not awaited**. Call `invalidateToolbarItem(id)` after asynchronous work or changes outside toolbar actions. Use the group's ID to refresh all its buttons. Handle rejected asynchronous operations in your command and report errors to the user.

### Prompts and Panels

| API | Behavior and result |
| --- | --- |
| `showContextMenu(items, location?, options?)` | Opens at the caret by default, or at a supplied `{ x, y }` location. `highlightedIndex` can select an initial menu entry. |
| `showAlert(alert)` | Accepts a title string or `{ title, message, buttons }`; resolves to the chosen button's **zero-based index**. |
| `showTextBox(textBox?)` | Accepts a title string or `{ title, placeholder, defaultValue }`; resolves to a string, or `undefined` if no value is provided. |
| `showOpenPanel(options?)` | Selects files, directories, or both, optionally allowing multiple selections. Resolves to a nonempty array of absolute paths, or `undefined` on cancellation or failure. It does **not** open the selected files. |
| `showSavePanel(options)` | Saves supplied text (`string`) or base64 data (`data`), optionally using `fileName`; resolves to whether saving succeeded. |
| `showPrintPanel(options)` | Prints base64 PDF data with `type: 'pdf'` and an optional title; resolves to whether the print operation was accepted. |

Treat cancellation as an expected outcome. Check text-box results against `undefined` rather than truthiness when an empty string is valid. For destructive confirmations, provide explicit button titles and compare the returned index.

## Working with Documents and Files

Document operations act on MarkEdit documents; file operations act on the file system:

| Task | APIs and considerations |
| --- | --- |
| Open a document | `openDocument(path, { target: 'automatic' \| 'window' \| 'tab' })` opens a text file or folder in MarkEdit, or focuses it if already open. It returns `false` on failure without falling back to an external app. |
| Save or close | `saveDocument()` and `closeDocument()` act on the current document and resolve to booleans. |
| Find recent documents | `recentDocumentPaths()` returns file and folder paths, most recent first. |
| Read files | `getFileContent(path?)`, `getFileObject(path?)`, and `getFileInfo(path?)` default to the current file. They return `undefined` on failure or when not found, as documented in the declarations. |
| Browse directories | `listFiles(path)` returns file names, or `undefined` on failure. `getDirectoryPath(type)` resolves `home`, `documents`, `library`, `caches`, `temporary`, or `sharedContainer`. |
| Create, move, or delete | `createFile(options)`, `moveFile(options)`, and `deleteFile(path)` return success booleans. Creating and moving can explicitly opt into overwriting with `overwrites: true`; `createFile` can also create a directory. |
| Open or reveal a file | `openFile(path)` opens a file through the system; `revealFile(path?)` reveals it in Finder, defaulting to the current file. |

Use `editorAPI.getText()` for the live editor contents, including unsaved edits; use file APIs when you need content from disk. Check boolean and `undefined` results rather than assuming an operation succeeded.

`FileObject.data` is **base64**, not plain text, and can be accompanied by `typeIdentifier` (UTI), `mimeType`, and `filenameExtension`. Preserve type information when passing binary content to another API. `FileInfo` includes the path, size, parent directory, directory flag, and creation/modification dates.

### Workspaces

Opening a folder creates a workspace. For files inside the calling editor's workspace, `openDocument(path)` opens in place, `target: 'tab'` opens a workspace tab, and `target: 'window'` opens a standalone window. Use `openFile(path)` to let macOS choose the application instead.

`getWorkspaceInfo()` returns `undefined` for a standalone editor. Otherwise, it returns a snapshot of the calling editor's workspace. All paths are absolute.

- `rootPath` is the workspace folder, which may differ from the current file's parent.
- `currentFilePath` identifies the calling editor's document, regardless of focus.
- `openFilePaths` lists files displayed in the workspace's tabs and windows, including Quick Look previews. It excludes hidden editors and standalone windows.

### Document Versions

Use `getFileVersions()` to list versions of the current document, newest first, and `getFileVersionContent(id)` to preview a version. `restoreFileVersion(id)` restores it; confirm with the user before replacing their work.

Version IDs are valid only for the current session. `deleteLocalFileVersions(ids)` works only for local versions, so check `isLocal` before offering deletion. Restoration and deletion return success booleans.

### Pasteboard and System Services

- `getPasteboardString()` reads text from the native general pasteboard, returning `undefined` when unavailable.
- `getPasteboardItems()` returns typed items with base64 `data` and an optional `string` representation.
- `runService(name, input?)` invokes a [macOS system service](https://support.apple.com/guide/mac-help/mchlp1012/mac) and reports success.
- `openApplication(bundleIdentifier)` launches or activates an app by bundle identifier (e.g., `com.apple.Terminal`). It resolves to `false` if the app can't be found or opened.
- `relaunchApp()` and `terminateApp()` prompt for unsaved changes. Reserve application-wide actions for explicit user commands.

## Storing Secrets

Use `secretStorage` instead of settings or source code for credentials. Storage is backed by macOS Keychain and isolated to the current script.

| Method | Result |
| --- | --- |
| `has(key)` | Checks existence without retrieving the value or showing MarkEdit confirmation. `false` means the secret does not exist. |
| `get(key)` | Requests native confirmation **on every call**, showing the key, script identity, and script path. Returns `undefined` only when the secret does not exist. |
| `set(key, value)` | Stores or replaces a secret. |
| `delete(key)` | Deletes a secret; `false` means it did not exist. |

All operations are asynchronous and can **reject** if access is denied or cancelled, no script context exists, or storage fails. macOS may also require authentication for any operation. Do not treat rejection as a missing secret, repeatedly prompt during editor updates, or log secret values.

The global `__FILE_PATH__` identifies the current user script. It is `undefined` outside a script context, such as in the DevTools console; account for this when debugging script-scoped features.

## Language Models and Translation

### Generating Text

Retrieve the system model with `languageModel('Apple-Foundation-Models')`, check `availability()`, and create a session with optional instructions:

```ts
async function summarize(text: string): Promise<string> {
  const model = MarkEdit.languageModel('Apple-Foundation-Models');
  const availability = await model.availability();
  if (!availability.isAvailable) {
    throw new Error(availability.unavailableReason ?? 'The language model is unavailable.');
  }

  const session = await model.createSession({
    instructions: 'Summarize the supplied text concisely.',
  });

  const response = await session.respondTo(text, {
    maximumResponseTokens: 256,
  });

  if (response.error !== undefined) {
    throw new Error(response.error);
  }

  if (response.content === undefined) {
    throw new Error('The language model returned no text.');
  }

  return response.content;
}
```

Call this from a user command, handle errors with an appropriate UI, and let the user review the result before replacing document text.

- `respondTo(prompt, options?)` resolves to `{ content?, error?, done }`; non-streaming responses always have `done: true`.
- `streamResponseTo(prompt, callback)` or `streamResponseTo(prompt, options, callback)` delivers **complete content snapshots, not incremental chunks**. Replace displayed output instead of appending each update, handle `error`, and use `done` to detect completion.
- `isResponding()` reports whether a session is generating a response. Avoid overlapping requests on a busy session.
- Generation options include `sampling`, `temperature`, and `maximumResponseTokens`. `attachments` accepts `FileObject[]` on **macOS 27.0 and later**.

Check availability rather than assuming that a supported API guarantees a usable model. Only include document text or attachments the user intends to process.

### Translating Text

`translationService.translate(text, { from, to })` uses BCP-47 language tags such as `en-US` and `zh-CN`; both the language options and their individual fields are optional.

The result is a discriminated union: check `succeeded` before accessing `text`; a failed result contains `error` instead. As with generated text, surface failures and avoid overwriting a document that changed while translation was running.

## Building

MarkEdit and its bundled CodeMirror/Lezer modules must stay **external**. This ensures scripts use the same module instances as the editor instead of bundling incompatible copies.

Here is a [Vite](https://vite.dev/) configuration for a single CommonJS script. The external list covers all modules currently exposed by MarkEdit:

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      external: [
        'markedit-api',
        '@codemirror/view',
        '@codemirror/state',
        '@codemirror/language',
        '@codemirror/lang-markdown',
        '@codemirror/commands',
        '@codemirror/search',
        '@codemirror/autocomplete',
        '@lezer/common',
        '@lezer/highlight',
        '@lezer/markdown',
        '@lezer/lr',
      ],
      output: {
        inlineDynamicImports: true,
      },
    },
    lib: {
      entry: 'main.ts',
      formats: ['cjs'],
      fileName: () => 'my-extension.js',
    },
  },
});
```

Do **not** externalize every `@codemirror/*` or `@lezer/*` package indiscriminately. Packages MarkEdit does not supply, such as [@codemirror/lang-vue](https://github.com/codemirror/lang-vue), must be bundled. Their dependencies that are supplied by MarkEdit should remain external.

CommonJS is recommended; UMD can also be used. For an IIFE build, map each external import to its host global using `rollupOptions.output.globals`. For example:

```ts
globals: {
  'markedit-api': '({ MarkEdit })',
  '@codemirror/view': 'MarkEdit.codemirror.view',
  '@codemirror/state': 'MarkEdit.codemirror.state',
  '@lezer/markdown': 'MarkEdit.lezer.markdown',
}
```

Map any additional imported modules in the same way. The CodeMirror properties are `view`, `state`, `language`, `langMarkdown`, `commands`, `search`, and `autocomplete`; the Lezer properties are `common`, `highlight`, `markdown`, and `lr`.

### Installing and Testing

1. Build a **single JavaScript file**, without additional runtime chunks. The example above inlines dynamic imports for its single entry point.
2. Copy the built script to `~/Library/Containers/app.cyan.markedit/Data/Documents/scripts/`.
3. Restart MarkEdit and test the extension in the app, not against this package's stub exports.

Check multiple documents, multiple selections, read-only mode, cancelled prompts, and failed asynchronous operations. Test the MarkEdit/macOS versions you intend to support, especially for newer native APIs.

> [!TIP]
> Use [MarkEdit-vite](https://github.com/MarkEdit-app/MarkEdit-vite) to simplify the build and installation workflow.

## Using JavaScript

For a small script or quick prototype, access the global `MarkEdit` object directly without imports or a bundler:

```js
const keymap = MarkEdit.codemirror.view.keymap;
const insertTab = MarkEdit.codemirror.commands.insertTab;
const editorAPI = MarkEdit.editorAPI;

MarkEdit.addExtension(keymap.of([
  { key: 'Mod-Shift-i', run: insertTab },
]));
```

Lezer modules are available through `MarkEdit.lezer`. The same lifecycle, registration, and error-handling requirements apply to plain JavaScript scripts.
