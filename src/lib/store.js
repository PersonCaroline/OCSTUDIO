
const STORAGE_KEY = "ocstudio_workspace_v1";

export const defaultState = {
  characters: [],
  objects: [],
  projects: [],
  worlds: [],
  locations: [],
  creatures: [],
  outfits: [],
  references: [],
  settings: {
    theme: "midnight",
    language: "en"
  }
};

export function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return structuredClone(defaultState);
    }

    const parsed = JSON.parse(saved);

    return {
      ...structuredClone(defaultState),
      ...parsed,
      settings: {
        ...defaultState.settings,
        ...(parsed.settings || {})
      }
    };
  } catch (error) {
    console.error("Could not load OC Studio data:", error);
    return structuredClone(defaultState);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Could not save OC Studio data:", error);
    return false;
  }
}

export function exportState(state) {
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "ocstudio-backup.json";
  link.click();

  URL.revokeObjectURL(url);
}

export function importState(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);

        if (
          !imported ||
          typeof imported !== "object" ||
          Array.isArray(imported)
        ) {
          throw new Error("Invalid backup file.");
        }

        resolve({
          ...structuredClone(defaultState),
          ...imported,
          settings: {
            ...defaultState.settings,
            ...(imported.settings || {})
          }
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error("Could not read the backup file."));
    };

    reader.readAsText(file);
  });
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(defaultState);
}
