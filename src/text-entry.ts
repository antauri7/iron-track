/** Ask the device keyboard for Spanish writing assistance; no text leaves the app. */
export const textEntryProps = {
  inputMode: "text",
  autoCorrect: "on",
  autoCapitalize: "sentences",
  spellCheck: true,
  autoComplete: "on",
  lang: "es-MX",
} as const;
