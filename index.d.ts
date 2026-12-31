/**
 * https://github.com/MarkEdit-app/MarkEdit-api
 *
 * - [MarkEdit Customization Guide](https://github.com/MarkEdit-app/MarkEdit/wiki/Customization)
 * - [Example: Markdown Table Editor](https://github.com/MarkEdit-app/MarkEdit-mte)
 * - [Example: Text Highlight](https://github.com/MarkEdit-app/MarkEdit-highlight)
 * - [Example: Vue Language Package](https://github.com/MarkEdit-app/MarkEdit-lang-vue)
 */

import type { EditorView } from '@codemirror/view';
import type { Extension } from '@codemirror/state';
import type { LanguageDescription, LanguageSupport } from '@codemirror/language';
import type { MarkdownConfig } from '@lezer/markdown';

import type * as cmView from '@codemirror/view';
import type * as cmState from '@codemirror/state';
import type * as cmLanguage from '@codemirror/language';
import type * as cmLangMarkdown from '@codemirror/lang-markdown';
import type * as cmCommands from '@codemirror/commands';
import type * as cmSearch from '@codemirror/search';
import type * as cmAutocomplete from '@codemirror/autocomplete';

import type * as lezerCommon from '@lezer/common';
import type * as lezerHighlight from '@lezer/highlight';
import type * as lezerMarkdown from '@lezer/markdown';
import type * as lezerLr from '@lezer/lr';

declare global {
  /**
   * File path of the current user script, or undefined if not applicable (e.g., in the DevTools console, which is not a user script context).
   */
  const __FILE_PATH__: string | undefined;
}

export const MarkEdit: Readonly<MarkEdit>;

export interface MarkEdit {
  /**
   * Configuration of the current editor.
   */
  editorConfig: EditorConfig;

  /**
   * User-defined settings loaded from the [settings.json](https://github.com/MarkEdit-app/MarkEdit/wiki/Customization#advanced-settings) file.
   *
   * For example, user-defined scripts can use this to provide additional configurations.
   */
  userSettings: JSONObject;

  /**
   * CodeMirror EditorView instance of the current editor.
   */
  editorView: EditorView;

  /**
   * Convenient text editing interfaces.
   */
  editorAPI: TextEditable;

  /**
   * Keychain-backed secret storage for the current script.
   */
  secretStorage: SecretStorage;

  /**
   * Retrieves a generative language model by name.
   */
  languageModel(name: LanguageModelName): LanguageModel;

  /**
   * Retrieves the system translation service.
   */
  translationService: TranslationService;

  /**
   * CodeMirror modules used by MarkEdit.
   */
  codemirror: {
    /**
     * The `@codemirror/view` module.
     */
    view: typeof cmView;

    /**
     * The `@codemirror/state` module.
     */
    state: typeof cmState;

    /**
     * The `@codemirror/language` module.
     */
    language: typeof cmLanguage;

    /**
     * The `@codemirror/lang-markdown` module.
     */
    langMarkdown: typeof cmLangMarkdown;

    /**
     * The `@codemirror/commands` module.
     */
    commands: typeof cmCommands;

    /**
     * The `@codemirror/search` module.
     */
    search: typeof cmSearch;

    /**
     * The `@codemirror/autocomplete` module.
     */
    autocomplete: typeof cmAutocomplete;
  };

  /**
   * Lezer modules used by MarkEdit.
   */
  lezer: {
    /**
     * The `@lezer/common` module.
     */
    common: typeof lezerCommon;

    /**
     * The `@lezer/highlight` module.
     */
    highlight: typeof lezerHighlight;

    /**
     * The `@lezer/markdown` module.
     */
    markdown: typeof lezerMarkdown;

    /**
     * The `@lezer/lr` module.
     */
    lr: typeof lezerLr;
  };

  /**
   * Get information about the runtime.
   */
  runtimeInfo(): RuntimeInfo;

  /**
   * Terminate the application. Unsaved changes will prompt for confirmation.
   */
  terminateApp(): void;

  /**
   * Relaunch the application. Unsaved changes will prompt for confirmation.
   */
  relaunchApp(): void;

  /**
   * Play the system beep.
   */
  playSystemBeep(): void;

  /**
   * Get notified when the app is ready.
   *
   * For a user script, this is ensured to be called only once during the app lifecycle.
   * @param listener The callback function to be called when the app is ready.
   */
  onAppReady(listener: () => void): void;

  /**
   * Get notified when the editor is initialized.
   * @param listener The callback function with the initialized editor instance.
   */
  onEditorReady(listener: (editorView: EditorView) => void): void;

  /**
   * Get notified when the editor configuration changes.
   * @param listener The callback function with the changed key and new value.
   */
  onEditorConfigChange(listener: (key: EditorConfigChange[0], value: EditorConfigChange[1]) => void): void;

  /**
   * Open a plain text file or a folder in MarkEdit. Folders open as workspaces.
   * If the document is already open, MarkEdit focuses it instead.
   *
   * For files in the current workspace, `automatic` opens the file in place,
   * `tab` opens it in a new workspace tab, and `window` opens it in a standalone window.
   * Otherwise, `automatic` follows the system tabbing preference.
   *
   * @param path The file or folder path.
   * @param options Where to open the document. The default target is `automatic`.
   * @returns True on success; false on failure, without external fallback.
   */
  openDocument(path: string, options?: { target?: 'automatic' | 'window' | 'tab' }): Promise<boolean>;

  /**
   * Save the current document to disk.
   * @returns True if the document was successfully saved.
   */
  saveDocument(): Promise<boolean>;

  /**
   * Close the current document.
   * @returns True if the document was successfully closed.
   */
  closeDocument(): Promise<boolean>;

  /**
   * Get the paths of recently opened documents, sorted most recent first.
   * @returns The file-system paths, or an empty array if there are no recent documents.
   */
  recentDocumentPaths(): Promise<string[]>;

  /**
   * Get a snapshot of the workspace containing the calling editor.
   * @returns The workspace information, or undefined for a standalone editor.
   */
  getWorkspaceInfo(): Promise<WorkspaceInfo | undefined>;

  /**
   * Open a file in the file system.
   * @param path The file path.
   * @returns True if the file was successfully opened.
   */
  openFile(path: string): Promise<boolean>;

  /**
   * Create a file in the file system.
   * @param options The options, including path and content.
   * @returns True if the file was successfully created.
   */
  createFile(options: CreateFileOptions): Promise<boolean>;

  /**
   * Delete a file from the file system.
   * @param path The file path.
   * @returns True if the file was successfully deleted.
   */
  deleteFile(path: string): Promise<boolean>;

  /**
   * Move a file in the file system.
   * @param options The source and destination paths.
   * @returns True if the file was successfully moved.
   */
  moveFile(options: MoveFileOptions): Promise<boolean>;

  /**
   * Reveal a file in Finder.
   * @param path The file path. The current file is used as a fallback.
   * @returns True if the file was successfully revealed.
   */
  revealFile(path?: string): Promise<boolean>;

  /**
   * List all files under a directory.
   * @param path The directory path.
   * @returns All file names as a string array, or undefined if failed.
   */
  listFiles(path: string): Promise<string[] | undefined>;

  /**
   * Get the content of a file.
   * @param path The file path. The current file is used as a fallback.
   * @returns The file content as a string, or undefined if failed.
   */
  getFileContent(path?: string): Promise<string | undefined>;

  /**
   * Get the binary data and type information of a file.
   * @param path The file path. The current file is used as a fallback.
   * @returns The file object, or undefined if failed.
   */
  getFileObject(path?: string): Promise<FileObject | undefined>;

  /**
   * Get the information of a file.
   * @param path The file path. The current file is used as a fallback.
   * @returns The file information, or undefined if not found.
   */
  getFileInfo(path?: string): Promise<FileInfo | undefined>;

  /**
   * Get the path of a standard directory.
   * @param type The directory type.
   * @returns The directory path.
   */
  getDirectoryPath(type: DirectoryType): string;

  /**
   * Get all available versions of the current document, sorted newest to oldest.
   * @returns The list of file versions, or an empty array if no versions are available.
   */
  getFileVersions(): Promise<FileVersion[]>;

  /**
   * Get the text content of a specific file version.
   * @param id The unique identifier of the version.
   * @returns The text content, or undefined if the version is not found.
   */
  getFileVersionContent(id: string): Promise<string | undefined>;

  /**
   * Restore the document to a specific file version.
   * @param id The unique identifier of the version.
   * @returns True if the version was successfully restored.
   */
  restoreFileVersion(id: string): Promise<boolean>;

  /**
   * Delete specific file versions, this works for local versions only.
   * @param ids The unique identifiers of the versions to delete.
   * @returns True if the versions were successfully deleted.
   */
  deleteLocalFileVersions(ids: string[]): Promise<boolean>;

  /**
   * Get all items from the native pasteboard.
   * @returns The items from the native (general) pasteboard.
   */
  getPasteboardItems(): Promise<PasteboardItem[]>;

  /**
   * Get the string from the native pasteboard.
   * @returns The string from the native (general) pasteboard, if applicable.
   */
  getPasteboardString(): Promise<string | undefined>;

  /**
   * Add an extension to MarkEdit.
   * @param extension CodeMirror extension.
   */
  addExtension(extension: Extension): void;

  /**
   * Add a Markdown config to MarkEdit.
   * @param config Markdown config.
   */
  addMarkdownConfig(config: MarkdownConfig | MarkdownConfig[]): void;

  /**
   * Add a language to be highlighted (in code blocks) to MarkEdit.
   * @param language The language description.
   */
  addCodeLanguage(language: LanguageDescription | LanguageDescription[]): void;

  /**
   * Override the built-in HTML language.
   * @param provider A function that returns a LanguageSupport instance for HTML.
   */
  overrideHTMLLanguage(provider: (config?: { matchClosingTags?: boolean }) => LanguageSupport): void;

  /**
   * Declare a main-menu item once, synchronously when your script runs.
   * @param item The menu item to add, which will be placed under the "Extensions" submenu. It can either perform an action or contain a submenu.
   */
  addMainMenuItem(item: MenuItem | MenuItem[]): void;

  /**
   * Register a toolbar item once, synchronously when your script runs.
   * @param item The toolbar item to register, or an array of items.
   */
  addToolbarItem(item: ToolbarItem | ToolbarItem[]): void;

  /**
   * Refresh state for an item and its group buttons, segments, or menu entries in the current editor.
   * Button and menu state getters can also override the item's title and icon.
   * Call for changes outside toolbar actions or after async work.
   * Unknown IDs are logged and ignored.
   */
  invalidateToolbarItem(id: string): void;

  /**
   * Present a contextual menu to receive user input.
   * @param items The items in the menu.
   * @param location The location to show the menu, with the default value set to the caret position.
   * @param options The menu's presentation behavior.
   */
  showContextMenu(items: MenuItem[], location?: Point, options?: ContextMenuOptions): void;

  /**
   * Present an alert to receive user input.
   * @param alert The alert to present.
   * @returns The index of the chosen button, 0-indexed.
   */
  showAlert(alert: Alert): Promise<number>;

  /**
   * Present a text box to receive user input.
   * @param textBox The text box to present.
   * @returns The input string, or undefined if no value is provided.
   */
  showTextBox(textBox?: TextBox): Promise<string | undefined>;

  /**
   * Present an open panel for selecting files or folders without opening them.
   * @param options The panel information and selection behavior.
   * @returns A nonempty array of absolute file paths, or undefined if cancelled or failed.
   */
  showOpenPanel(options?: OpenPanelOptions): Promise<string[] | undefined>;

  /**
   * Present a save panel for saving the file.
   * @param options The panel information, including the data and optionally a default file name.
   * @returns True if the file was successfully saved.
   */
  showSavePanel(options: SavePanelOptions): Promise<boolean>;

  /**
   * Present the print panel for content of a supported type.
   * @param options The content to print and optionally a job title.
   * @returns True if the print operation was accepted.
   */
  showPrintPanel(options: PrintPanelOptions): Promise<boolean>;

  /**
   * Run a [system service](https://support.apple.com/guide/mac-help/mchlp1012/mac) with input.
   * @param name The name of the system service.
   * @param input The input to pass to the service.
   * @returns True if the service performed successfully.
   */
  runService(name: string, input?: string): Promise<boolean>;

  /**
   * Launch an application or activate it if it's already running.
   * @param bundleIdentifier The application's bundle identifier, such as `com.apple.Terminal`.
   * @returns True on success; false if the application can't be found or opened.
   */
  openApplication(bundleIdentifier: string): Promise<boolean>;
}

export interface EditorConfig {
  theme: string;
  fontFace: { family: string; weight?: string; style?: string; };
  fontSize: number;
  showLineNumbers: boolean;
  showActiveLineIndicator: boolean;
  invisiblesBehavior: 'never' | 'selection' | 'trailing' | 'always';
  readOnlyMode: boolean;
  typewriterMode: boolean;
  focusMode: boolean;
  lineWrapping: boolean;
  lineHeight: number;
  suggestWhileTyping: boolean;
  standardDirectories: { [key: string]: string };
  runtimeInfo?: RuntimeInfo;
  defaultLineBreak?: string;
  tabKeyBehavior?: number;
  indentUnit?: string;
  smartQuotesEnabled: boolean;
}

export type EditorConfigChange = {
  [Key in keyof EditorConfig]-?: [key: Key, value: EditorConfig[Key]];
}[keyof EditorConfig];

/**
 * Information about the runtime.
 */
export type RuntimeInfo = {
  /**
   * Application version, such as `1.0`.
   */
  appVersion: string;

  /**
   * Application build number, such as `100`.
   */
  appBuild: string;

  /**
   * Operating system version, such as `15.0`.
   */
  osVersion: string;

  /**
   * WebKit version, such as `620.1.16`.
   */
  webkitVersion: string;

  /**
   * Layout direction of the application interface, independent of the document's writing direction.
   */
  layoutDirection?: 'ltr' | 'rtl';
};

/**
 * Abstract editor to provide convenient text editing interfaces.
 */
export interface TextEditable {
  /**
   * Get text of the document.
   * @param range The range of the text. If no range is provided, the entire document is returned.
   */
  getText(range?: TextRange): string;

  /**
   * Set text for the document.
   * @param text The text to set.
   * @param range The range of the text. If no range is provided, the entire document is overwritten.
   */
  setText(text: string, range?: TextRange): void;

  /**
   * Get text selections.
   */
  getSelections(): TextRange[];

  /**
   * Set text selections.
   * @param ranges Text ranges to set.
   */
  setSelections(ranges: TextRange[]): void;

  /**
   * Get the line number (0-indexed) of given text position.
   * @param position The text position.
   */
  getLineNumber(position: number): number;

  /**
   * Get line range of given row (0-indexed).
   * @param row The line number.
   */
  getLineRange(row: number): TextRange;

  /**
   * Get number of lines.
   */
  getLineCount(): number;

  /**
   * Get line separator.
   */
  getLineBreak(): string;

  /**
   * Get CodeMirror syntax node name of given position.
   * @param position The text position.
   */
  getNodeName(position: number): string;

  /**
   * Undo a change.
   */
  undo(): void;

  /**
   * Redo a change.
   */
  redo(): void;
}

/**
 * Secret storage in macOS Keychain, each extension has its own store.
 *
 * Reading a secret requires MarkEdit confirmation to provide context to the user.
 * macOS may separately require authentication for any operation.
 *
 * Operations reject if the user denies or cancels access, no script context is available, or storage fails.
 */
export interface SecretStorage {
  /**
   * Check whether a secret exists without retrieving its value or showing MarkEdit confirmation.
   * @returns True if the secret exists, or false only if it does not exist.
   */
  has(key: string): Promise<boolean>;

  /**
   * Get a secret after native confirmation showing its key, script identity, and script path.
   *
   * Each call requires approval before accessing Keychain.
   * @returns The secret, or undefined only if it does not exist.
   */
  get(key: string): Promise<string | undefined>;

  /**
   * Store or replace a secret.
   */
  set(key: string, value: string): Promise<void>;

  /**
   * Delete a secret.
   * @returns True if deleted, or false only if the secret did not exist.
   */
  delete(key: string): Promise<boolean>;
}

/**
 * Unique identifier of a generative language model.
 */
export type LanguageModelName = 'Apple-Foundation-Models';

/**
 * Response of a language model content generation.
 *
 * For non-streaming scenarios, `done` is always true.
 */
export type LanguageModelResponse = {
  content?: string;
  error?: string;
  done: boolean;
};

/**
 * Response notifier for language model streaming responses.
 */
export type LanguageModelStream = (response: LanguageModelResponse) => void;

/**
 * Interfaces for a generative language model.
 */
export interface LanguageModel {
  /**
   * Check the language model availability.
   */
  availability(): Promise<LanguageModelAvailability>;

  /**
   * Create a new language model session.
   */
  createSession(options?: { instructions?: string }): Promise<LanguageModelSession>;
}

/**
 * Generative language model session.
 */
export interface LanguageModelSession {
  /**
   * Indicates a response is being generated.
   */
  isResponding(): Promise<boolean>;

  /**
   * Produces a response to a prompt.
   */
  respondTo(prompt: string, options?: LanguageModelGenerationOptions): Promise<LanguageModelResponse>;

  /**
   * Produces a response stream to a prompt.
   *
   * Each update delivers the latest snapshot of the content, not partial chunks.
   */
  streamResponseTo(
    prompt: string,
    options: LanguageModelGenerationOptions | LanguageModelStream,
    stream?: LanguageModelStream,
  ): void;
}

export type LanguageModelAvailability = {
  isAvailable: boolean;
  unavailableReason?: string;
};

export type LanguageModelGenerationOptions = {
  /**
   * In macOS 27.0 and later, provide attachments to the language model.
   */
  attachments?: FileObject[];
  sampling?: LanguageModelSampling;
  temperature?: number;
  maximumResponseTokens?: number;
};

export type LanguageModelSampling =
  | { mode: 'greedy' }
  | { mode: 'top-k' | 'top-p'; value: number; seed?: number };

/**
 * The system translation service.
 */
export interface TranslationService {
  /**
   * Translate the text with language pair.
   *
   * Use BCP-47 language tags, such as `en-US`, `zh-CN`.
   */
  translate(text: string, languages?: { from?: string; to?: string }): Promise<TranslationResponse>;
}

export type TranslationResponse =
  | { succeeded: true; text: string }
  | { succeeded: false; error: string };

/**
 * A snapshot of an open workspace.
 */
export type WorkspaceInfo = {
  /**
   * Absolute path of the workspace's root folder.
   */
  rootPath: string;

  /**
   * Absolute path of the calling editor's document, regardless of which window has focus.
   */
  currentFilePath: string;

  /**
   * Absolute paths of the files currently displayed in this workspace's tabs and windows,
   * including Quick Look previews. Excludes hidden editors and standalone windows.
   */
  openFilePaths: string[];
};

/**
 * Represents a file object with data and type information.
 */
export type FileObject = {
  /**
   * Base64 representation of the file.
   */
  data: string;

  /**
   * Uniform Type Identifier (UTI) of the file.
   */
  typeIdentifier?: string;

  /**
   * MIME type of the file.
   */
  mimeType?: string;

  /**
   * File extension of the file.
   */
  filenameExtension?: string;
}

/**
 * Information of a file in the file system.
 */
export type FileInfo = {
  filePath: string;
  fileSize: number;
  creationDate: Date;
  modificationDate: Date;
  parentPath: string;
  isDirectory: boolean;
};

/**
 * Represents a native pasteboard item.
 */
export type PasteboardItem = {
  /**
   * Type name, such as `public.utf8-plain-text`.
   */
  type: string;

  /**
   * Base64 representation of the pasteboard data.
   */
  data: string;

  /**
   * String representation of the pasteboard data, if applicable.
   */
  string?: string;
};

/**
 * Represents a portion of text.
 */
export type TextRange = {
  from: number;
  to: number;
};

/**
 * Represents a menu item in native menus.
 */
export type MenuItem = {
  title?: string;
  action?: () => void;
  state?: () => MenuItemState;

  /**
   * Icon for the item.
   *
   * This can be either a base64 string or a SF Symbol name.
   */
  icon?: string;

  /**
   * Whether an item is a separator used to logically group other items.
   */
  separator?: boolean;

  /**
   * Key equivalent of the action.
   */
  key?: string;

  /**
   * Key modifiers of the action. Valid values are `Shift`, `Control`, `Command`, and `Option`.
   *
   * The order does not matter but they are case sensitive.
   *
   * When `key` is uppercase, `Shift` is automatically enabled.
   */
  modifiers?: ('Shift' | 'Control' | 'Command' | 'Option')[];

  /**
   * Child items to build a submenu.
   */
  children?: MenuItem[];
};

/**
 * A native toolbar item.
 * Declare each item once, synchronously during initial script execution.
 * The item set and structure stay fixed; use state getters for runtime changes.
 * State refreshes after actions, including menu actions and failures.
 * Async actions are not awaited; invalidate explicitly after later state changes.
 */
export type ToolbarItem = {
  /**
   * Stable, extension-namespaced ID, unique within each editor. Do not localize.
   * Duplicate registrations are rejected.
   */
  id: string;

  /**
   * Placement when this ID is first introduced. Defaults to 'customization'.
   * 'toolbar' adds the item at the leading end; 'customization' only offers it in Customize Toolbar.
   * Later changes to this option do not affect placement.
   */
  initialPlacement?: 'toolbar' | 'customization';
} & (ToolbarButton | ToolbarMenu | ToolbarSegmented | ToolbarGroup);

/**
 * A toolbar button that invokes an action, either standalone or within a group.
 */
export type ToolbarButton = {
  type: 'button';

  /**
   * Localized default toolbar label.
   */
  title: string;

  /**
   * Default toolbar icon: SF Symbol name or base64 image data.
   */
  icon: string;

  /**
   * Action invoked when the button is pressed.
   */
  action: () => void;

  /**
   * Synchronous, side-effect-free state getter.
   */
  state?: () => ToolbarItemState;
};

/**
 * A toolbar button that opens a menu.
 */
export type ToolbarMenu = {
  type: 'menu';

  /**
   * Localized default toolbar label.
   */
  title: string;

  /**
   * Default toolbar icon: SF Symbol name or base64 image data.
   */
  icon: string;

  /**
   * Menu entries, including separators and nested submenus.
   */
  children: MenuItem[];

  /**
   * Synchronous, side-effect-free state getter.
   */
  state?: () => ToolbarItemState;
};

/**
 * A single-selection segmented toolbar control.
 */
export type ToolbarSegmented = {
  type: 'segmented';

  /**
   * Localized toolbar label.
   */
  title: string;

  /**
   * Group icon: SF Symbol name or base64 image data.
   */
  icon: string;

  /**
   * Nonempty, ordered list of mutually exclusive choices.
   */
  segments: ToolbarSegment[];
};

/**
 * Action buttons added, moved, and removed as one toolbar item.
 * Buttons act independently, without mutually exclusive selection.
 * Use the group's ID to invalidate state for all its buttons.
 */
export type ToolbarGroup = {
  type: 'group';

  /**
   * Localized label for the group.
   */
  title: string;

  /**
   * Group icon: SF Symbol name or base64 image data.
   */
  icon: string;

  /**
   * Nonempty, ordered list of action buttons. Menus and nested groups are not supported.
   */
  items: ToolbarButton[];
};

/**
 * State of a standalone or grouped toolbar button, or a menu.
 */
export type ToolbarItemState = {
  /**
   * Whether enabled; defaults to true.
   */
  isEnabled?: boolean;

  /**
   * Localized title override. Omit to restore the registered title.
   */
  title?: string;

  /**
   * Icon override: SF Symbol name or base64 image data.
   * Omit to restore the registered icon.
   */
  icon?: string;
};

/**
 * A choice in a segmented toolbar control.
 */
export type ToolbarSegment = {
  /**
   * Localized label for tooltips, overflow, and accessibility.
   */
  title: string;

  /**
   * Segment icon: SF Symbol name or base64 image data.
   */
  icon: string;

  /**
   * State refreshes automatically after the action, including on failure.
   * Async work is not awaited; invalidate explicitly after later state changes.
   */
  action: () => void;

  /**
   * Synchronous, side-effect-free state getter.
   * At most one segment may be selected; no selection is allowed.
   * isEnabled defaults to true.
   */
  state: () => { isSelected: boolean; isEnabled?: boolean };
};

/**
 * Represents the state of a menu item.
 */
export type MenuItemState = {
  /**
   * Whether enabled; defaults to true.
   */
  isEnabled?: boolean;
  /**
   * Whether selected; defaults to false.
   */
  isSelected?: boolean;
};

/**
 * Represents a location on the screen.
 */
export type Point = {
  x: number;
  y: number;
};

/**
 * Represents options to present a contextual menu.
 */
export type ContextMenuOptions = {
  /**
   * Index of the item to highlight when the menu opens (zero-based).
   *
   * If omitted, invalid, or pointing to a separator or disabled item,
   * the menu opens without an initial highlight.
   */
  highlightedIndex?: number;
};

/**
 * Represents a native alert to present.
 *
 * If it's a string, it will be used as the title.
 */
export type Alert = {
  /**
   * The title that is displayed prominently in the alert.
   */
  title?: string;

  /**
   * The informative message for more details.
   */
  message?: string;

  /**
   * The button titles.
   */
  buttons?: string[];
} | string;

/**
 * Represents a text box to receive input.
 *
 * If it's a string, it will be used as the title.
 */
export type TextBox = {
  title?: string;
  placeholder?: string;
  defaultValue?: string;
} | string;

/**
 * Represents options to create a file.
 */
export type CreateFileOptions = {
  /**
   * File path.
   */
  path: string;

  /**
   * If set to true, a directory will be created instead.
   */
  isDirectory?: boolean;

  /**
   * If set to true, existing files with the same path will be overwritten.
   */
  overwrites?: boolean;

  /**
   * String representation of the file, if applicable.
   */
  string?: string;

  /**
   * Base64 representation of the file, if applicable.
   */
  data?: string;
};

/**
 * Represents options to move a file.
 */
export type MoveFileOptions = {
  /**
   * Source file path.
   */
  source: string;

  /**
   * Destination file path.
   */
  destination: string;

  /**
   * If set to true, existing files at the destination will be overwritten.
   */
  overwrites?: boolean;
};

/**
 * Represents standard directory types.
 */
export type DirectoryType = 'home' | 'documents' | 'library' | 'caches' | 'temporary' | 'sharedContainer';

/**
 * Represents options to show the open panel.
 */
export type OpenPanelOptions = {
  /**
   * Panel title. Uses the system default if omitted.
   */
  title?: string;

  /**
   * Instructions displayed in the panel.
   */
  message?: string;

  /**
   * Confirmation button label. Uses the system default if omitted.
   */
  prompt?: string;

  /**
   * Types of items that can be selected. Defaults to 'files'.
   */
  selectionType?: 'files' | 'directories' | 'both';

  /**
   * Allow selecting multiple items. Defaults to false.
   */
  allowsMultipleSelection?: boolean;
};

/**
 * Represents options to show the save panel.
 */
export type SavePanelOptions = {
  /**
   * String representation of the file, if applicable.
   */
  string?: string;

  /**
   * Base64 representation of the file, if applicable.
   */
  data?: string;

  /**
   * Default file name.
   */
  fileName?: string;
};

/**
 * Represents options to show the print panel for content of a supported type.
 */
export type PrintPanelOptions = {
  /**
   * Content type to print. Currently only PDF is supported.
   */
  type: 'pdf';

  /**
   * Base64 representation of the content to print. For 'pdf', this is PDF data.
   */
  data: string;

  /**
   * Job title shown in the print panel and print queue.
   */
  title?: string;
};

/**
 * Represents a historical version of the current document.
 */
export type FileVersion = {
  /**
   * Unique identifier for this version, valid for the current session.
   */
  id: string;

  /**
   * Modification date of this version.
   */
  modificationDate: Date;

  /**
   * Whether this version is stored locally or in iCloud.
   */
  isLocal: boolean;
};

/**
 * Typed JSON value.
 */
type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONObject
  | JSONValue[];

/**
 * Typed JSON Object.
 */
type JSONObject = {
  [key: string]: JSONValue;
};
