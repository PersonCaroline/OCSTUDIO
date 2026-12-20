
import { useEffect, useMemo, useState } from "react";

import {
  Activity,
  Archive,
  ArrowDownToLine,
  BookOpen,
  Box,
  Brush,
  Check,
  ChevronRight,
  CircleHelp,
  Cloud,
  Compass,
  Download,
  FileImage,
  Folder,
  Globe,
  Heart,
  Home,
  Layers,
  Menu,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Users,
  WandSparkles,
  X
} from "lucide-react";

import CharacterForm from "./components/CharacterForm.jsx";
import Sketchpad from "./pages/Sketchpad.jsx";
import ThreeD from "./pages/ThreeD.jsx";

import {
  defaultState,
  loadState,
  saveState,
  exportState,
  importState
} from "./lib/store.js";

const navigation = [
  {
    title: "MAIN",
    items: [
      { id: "Dashboard", icon: Home },
      { id: "Characters", icon: Users },
      { id: "Objects", icon: Box },
      { id: "Projects", icon: Folder }
    ]
  },
  {
    title: "WORLD BUILDING",
    items: [
      { id: "Worlds", icon: Globe },
      { id: "Locations", icon: Compass },
      { id: "Creatures", icon: Activity },
      { id: "Reference Library", icon: BookOpen }
    ]
  },
  {
    title: "CREATIVE STUDIO",
    items: [
      { id: "2D Studio", icon: Brush },
      { id: "3D Studio", icon: Box },
      { id: "Wardrobe", icon: Layers },
      { id: "Theme Studio", icon: Sparkles }
    ]
  },
  {
    title: "WORKSPACE",
    items: [
      { id: "Settings", icon: Settings }
    ]
  }
];

const collectionConfig = {
  Objects: {
    key: "objects",
    description: "Create and document important objects, artifacts and cursed items.",
    placeholder: "Object name",
    fields: ["Type", "Description", "Abilities", "Origin", "Year", "Current owner"]
  },
  Projects: {
    key: "projects",
    description: "Keep track of your creative projects and ideas.",
    placeholder: "Project name",
    fields: ["Category", "Description", "Status", "Start date", "Notes"]
  },
  Worlds: {
    key: "worlds",
    description: "Build universes, settings and fictional worlds.",
    placeholder: "World name",
    fields: ["Genre", "Era", "Description", "History", "Rules"]
  },
  Locations: {
    key: "locations",
    description: "Document cities, buildings, regions and special places.",
    placeholder: "Location name",
    fields: ["Type", "World", "Description", "Climate", "History"]
  },
  Creatures: {
    key: "creatures",
    description: "Create species, creatures and fantastical beings.",
    placeholder: "Creature name",
    fields: ["Species", "Habitat", "Abilities", "Appearance", "Behaviour"]
  },
  "Reference Library": {
    key: "references",
    description: "Collect notes and references for your creations.",
    placeholder: "Reference name",
    fields: ["Category", "Description", "Source", "Notes"]
  },
  Wardrobe: {
    key: "outfits",
    description: "Create outfits, clothing collections and accessories.",
    placeholder: "Outfit name",
    fields: ["Character", "Style", "Clothing", "Accessories", "Notes"]
  }
};

const emptyEntry = {
  title: "",
  details: {}
};

function makeId() {
  return crypto.randomUUID();
}

function App() {
  const [data, setData] = useState(() => loadState());
  const [page, setPage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [editingCharacter, setEditingCharacter] = useState(null);
  const [showCharacterForm, setShowCharacterForm] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [entry, setEntry] = useState(emptyEntry);
  const [editingEntry, setEditingEntry] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saveMessage, setSaveMessage] = useState("All changes saved");

  useEffect(() => {
    const success = saveState(data);
    setSaveMessage(success ? "All changes saved" : "Could not save changes");
  }, [data]);

  const characterCount = data.characters.length;

  const filteredCharacters = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return data.characters;

    return data.characters.filter(character => {
      const name = [
        character.firstName,
        character.lastName,
        character.nickname,
        character.species,
        character.affiliation
      ].join(" ").toLowerCase();

      return name.includes(term);
    });
  }, [data.characters, search]);

  function updateCollection(key, items) {
    setData(previous => ({
      ...previous,
      [key]: items
    }));
  }

  function saveCharacter(character) {
    const exists = data.characters.some(item => item.id === character.id);

    const updated = exists
      ? data.characters.map(item =>
          item.id === character.id ? character : item
        )
      : [...data.characters, character];

    updateCollection("characters", updated);
    setShowCharacterForm(false);
    setEditingCharacter(null);
  }

  function deleteCharacter(id) {
    if (!window.confirm("Delete this character permanently?")) return;

    updateCollection(
      "characters",
      data.characters.filter(character => character.id !== id)
    );
  }

  function openNewCharacter() {
    setEditingCharacter(null);
    setShowCharacterForm(true);
  }

  function openEditCharacter(character) {
    setEditingCharacter(character);
    setShowCharacterForm(true);
  }

  function openNewEntry() {
    setEntry(emptyEntry);
    setEditingEntry(null);
    setShowEntryForm(true);
  }

  function openEditEntry(item) {
    setEntry({
      title: item.title || "",
      details: item.details || {}
    });

    setEditingEntry(item.id);
    setShowEntryForm(true);
  }

  function saveEntry(event) {
    event.preventDefault();

    const config = collectionConfig[page];
    if (!config) return;

    const newItem = {
      id: editingEntry || makeId(),
      title: entry.title.trim(),
      details: entry.details,
      updatedAt: new Date().toISOString()
    };

    const current = data[config.key] || [];

    const updated = editingEntry
      ? current.map(item => item.id === editingEntry ? newItem : item)
      : [...current, newItem];

    updateCollection(config.key, updated);
    setShowEntryForm(false);
    setEditingEntry(null);
    setEntry(emptyEntry);
  }

  function deleteEntry(id) {
    const config = collectionConfig[page];
    if (!config) return;

    if (!window.confirm("Delete this item permanently?")) return;

    updateCollection(
      config.key,
      (data[config.key] || []).filter(item => item.id !== id)
    );
  }

  async function handleImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const imported = await importState(file);

      if (!window.confirm("Replace your current workspace with this backup?")) {
        event.target.value = "";
        return;
      }

      setData(imported);
      alert("Backup imported successfully.");
    } catch (error) {
      alert("The selected backup could not be imported.");
      console.error(error);
    }

    event.target.value = "";
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setSearch("");
    setSidebarOpen(false);
    setShowCharacterForm(false);
    setShowEntryForm(false);
  }

  function renderDashboard() {
    return (
      <>
        <div className="welcome-panel">
          <div className="welcome-content">
            <span className="eyebrow">YOUR CREATIVE UNIVERSE</span>
            <h1>Welcome to your studio.</h1>
            <p>
              A personal space to create characters, build worlds
              and bring your ideas to life.
            </p>

            <button className="primary-button" onClick={openNewCharacter}>
              <Plus size={17} />
              Create a character
            </button>
          </div>

          <div className="welcome-decoration">
            <Sparkles size={76} strokeWidth={0.8} />
          </div>
        </div>

        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR WORKSPACE</span>
            <h2>Overview</h2>
          </div>
        </div>

        <div className="stats-grid">
          <StatCard
            icon={Users}
            label="Characters"
            value={data.characters.length}
          />
          <StatCard
            icon={Box}
            label="Objects"
            value={data.objects.length}
          />
          <StatCard
            icon={Globe}
            label="Worlds"
            value={data.worlds.length}
          />
          <StatCard
            icon={Folder}
            label="Projects"
            value={data.projects.length}
          />
        </div>

        <div className="section-heading">
          <div>
            <span className="eyebrow">QUICK ACCESS</span>
            <h2>Your creative spaces</h2>
          </div>
        </div>

        <div className="quick-grid">
          {[
            ["Characters", Users, "Manage your OCs"],
            ["Objects", Box, "Create unique artifacts"],
            ["Worlds", Globe, "Build your universes"],
            ["2D Studio", Brush, "Draw and sketch"],
            ["3D Studio", Layers, "Explore 3D shapes"],
            ["Wardrobe", Heart, "Design outfits"]
          ].map(([name, Icon, description]) => (
            <button
              className="quick-card"
              key={name}
              onClick={() => changePage(name)}
            >
              <span className="quick-icon"><Icon size={21} /></span>
              <span>
                <b>{name}</b>
                <small>{description}</small>
              </span>
              <ChevronRight size={17} />
            </button>
          ))}
        </div>

        <div className="section-heading">
          <div>
            <span className="eyebrow">RECENT CREATIONS</span>
            <h2>Recently added characters</h2>
          </div>
          <button className="text-button" onClick={() => changePage("Characters")}>
            View all <ChevronRight size={15} />
          </button>
        </div>

        {data.characters.length === 0 ? (
          <EmptyState
            title="Your story starts here"
            description="You haven't created any characters yet."
            action="Create your first character"
            onClick={openNewCharacter}
          />
        ) : (
          <div className="character-grid">
            {data.characters.slice(-4).reverse().map(character => (
              <CharacterCard
                key={character.id}
                character={character}
                onEdit={() => openEditCharacter(character)}
              />
            ))}
          </div>
        )}
      </>
    );
  }

  function renderCharacters() {
    return (
      <>
        <PageHeading
          eyebrow="CHARACTER WORKSHOP"
          title="Characters"
          description="Create, organize and explore all your original characters."
          action="New character"
          onAction={openNewCharacter}
        />

        <div className="search-bar">
          <Search size={18} />
          <input
            placeholder="Search characters..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        {filteredCharacters.length === 0 ? (
          <EmptyState
            title={search ? "No characters found" : "No characters yet"}
            description={
              search
                ? "Try another search."
                : "Start building your character collection."
            }
            action={search ? null : "Create a character"}
            onClick={openNewCharacter}
          />
        ) : (
          <div className="character-grid">
            {filteredCharacters.map(character => (
              <CharacterCard
                key={character.id}
                character={character}
                onEdit={() => openEditCharacter(character)}
                onDelete={() => deleteCharacter(character.id)}
              />
            ))}
          </div>
        )}
      </>
    );
  }

  function renderCollection() {
    const config = collectionConfig[page];
    const items = data[config.key] || [];

    const filtered = items.filter(item =>
      `${item.title} ${Object.values(item.details || {}).join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    return (
      <>
        <PageHeading
          eyebrow="YOUR COLLECTION"
          title={page}
          description={config.description}
          action={`Add ${page === "Objects" ? "object" : "item"}`}
          onAction={openNewEntry}
        />

        <div className="search-bar">
          <Search size={18} />
          <input
            placeholder={`Search ${page.toLowerCase()}...`}
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={`No ${page.toLowerCase()} yet`}
            description="Add your first entry to start building your collection."
            action="Add an item"
            onClick={openNewEntry}
          />
        ) : (
          <div className="collection-grid">
            {filtered.map(item => (
              <article className="collection-card" key={item.id}>
                <div className="collection-card-top">
                  <span className="collection-symbol">
                    <Archive size={21} />
                  </span>

                  <div className="collection-actions">
                    <button
                      className="icon-button"
                      onClick={() => openEditEntry(item)}
                      aria-label="Edit item"
                    >
                      <Settings size={16} />
                    </button>

                    <button
                      className="icon-button danger"
                      onClick={() => deleteEntry(item.id)}
                      aria-label="Delete item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{item.title}</h3>

                <div className="entry-details">
                  {Object.entries(item.details || {})
                    .filter(([, value]) => value)
                    .slice(0, 3)
                    .map(([key, value]) => (
                      <p key={key}>
                        <b>{key}:</b> {value}
                      </p>
                    ))}
                </div>

                <button
                  className="text-button"
                  onClick={() => openEditEntry(item)}
                >
                  Edit details <ChevronRight size={15} />
                </button>
              </article>
            ))}
          </div>
        )}
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <PageHeading
          eyebrow="WORKSPACE"
          title="Settings"
          description="Manage your workspace and backups."
        />

        <div className="settings-layout">
          <section className="settings-card">
            <div className="settings-card-heading">
              <Shield size={22} />
              <div>
                <h3>Workspace information</h3>
                <p>Your personal OC Studio workspace.</p>
              </div>
            </div>

            <div className="settings-row">
              <span>Storage</span>
              <b>Local browser storage</b>
            </div>

            <div className="settings-row">
              <span>Characters</span>
              <b>{data.characters.length}</b>
            </div>

            <div className="settings-row">
              <span>Last save</span>
              <b>{saveMessage}</b>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <Archive size={22} />
              <div>
                <h3>Backup and restore</h3>
                <p>Keep a copy of your creative work.</p>
              </div>
            </div>

            <button
              className="primary-button settings-action"
              onClick={() => exportState(data)}
            >
              <Download size={17} />
              Export workspace
            </button>

            <label className="secondary-button settings-action import-button">
              <ArrowDownToLine size={17} />
              Import workspace
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImport}
                hidden
              />
            </label>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <Cloud size={22} />
              <div>
                <h3>Cloud synchronization</h3>
                <p>
                  Cloud backup and synchronization are not connected yet.
                </p>
              </div>
            </div>

            <p className="settings-notice">
              Your current data is stored in this browser.
              Export a backup before changing devices or clearing browser data.
            </p>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <CircleHelp size={22} />
              <div>
                <h3>About OC Studio</h3>
                <p>Your personal creative workspace.</p>
              </div>
            </div>

            <div className="settings-row">
              <span>Version</span>
              <b>1.0.0</b>
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderPage() {
    if (showCharacterForm) {
      return (
        <CharacterForm
          character={editingCharacter}
          onSave={saveCharacter}
          onCancel={() => {
            setShowCharacterForm(false);
            setEditingCharacter(null);
          }}
        />
      );
    }

    if (page === "Dashboard") return renderDashboard();
    if (page === "Characters") return renderCharacters();
    if (collectionConfig[page]) return renderCollection();
    if (page === "2D Studio") return <Sketchpad />;
    if (page === "3D Studio") return <ThreeD />;
    if (page === "Settings") return renderSettings();

    if (page === "Theme Studio") {
      return (
        <ThemeStudio
          data={data}
          setData={setData}
        />
      );
    }

    return (
      <EmptyState
        title={`${page} is coming soon`}
        description="This creative space will be expanded in a future update."
        action="Return to dashboard"
        onClick={() => changePage("Dashboard")}
      />
    );
  }

  const activeIcon = navigation
    .flatMap(group => group.items)
    .find(item => item.id === page)?.icon || Home;

  const ActiveIcon = activeIcon;

  return (
    <div className="app-shell" data-theme={data.settings.theme}>
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={23} />
          </div>

          <div>
            <strong>OC STUDIO</strong>
            <span>YOUR CREATIVE UNIVERSE</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-scroll">
          {navigation.map(group => (
            <div className="nav-group" key={group.title}>
              <span className="nav-heading">{group.title}</span>

              {group.items.map(item => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    className={
                      page === item.id
                        ? "nav-item active"
                        : "nav-item"
                    }
                    onClick={() => changePage(item.id)}
                  >
                    <Icon size={18} />
                    <span>{item.id}</span>
                    {page === item.id && <span className="nav-active-dot" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="save-indicator">
            <span className="save-dot" />
            <span>{saveMessage}</span>
          </div>

          <div className="profile-card">
            <div className="profile-avatar">OC</div>
            <div>
              <b>My Workspace</b>
              <small>Personal studio</small>
            </div>
            <Sparkles size={16} />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              <span>OC Studio</span>
              <ChevronRight size={14} />
              <b><ActiveIcon size={15} /> {page}</b>
            </div>
          </div>

          <div className="topbar-right">
            <span className="topbar-save">
              <Check size={14} /> {saveMessage}
            </span>

            <button
              className="icon-button"
              onClick={() => changePage("Settings")}
              title="Settings"
            >
              <Settings size={19} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {renderPage()}
        </div>
      </main>

      {showEntryForm && collectionConfig[page] && (
        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setShowEntryForm(false);
            }
          }}
        >
          <form className="entry-modal" onSubmit={saveEntry}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">YOUR COLLECTION</span>
                <h2>{editingEntry ? "Edit entry" : "Create entry"}</h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setShowEntryForm(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label className="form-field">
              <span>Name</span>
              <input
                autoFocus
                required
                value={entry.title}
                placeholder={collectionConfig[page].placeholder}
                onChange={event =>
                  setEntry(previous => ({
                    ...previous,
                    title: event.target.value
                  }))
                }
              />
            </label>

            {collectionConfig[page].fields.map(field => (
              <label className="form-field" key={field}>
                <span>{field}</span>
                <textarea
                  rows={2}
                  value={entry.details[field] || ""}
                  onChange={event =>
                    setEntry(previous => ({
                      ...previous,
                      details: {
                        ...previous.details,
                        [field]: event.target.value
                      }
                    }))
                  }
                />
              </label>
            ))}

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowEntryForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                <Check size={17} />
                Save entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="stat-card">
      <span className="stat-icon"><Icon size={21} /></span>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
  onAction
}) {
  return (
    <div className="workspace-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {action && (
        <button className="primary-button" onClick={onAction}>
          <Plus size={17} />
          {action}
        </button>
      )}
    </div>
  );
}

function EmptyState({ title, description, action, onClick }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <WandSparkles size={29} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>

      {action && (
        <button className="primary-button" onClick={onClick}>
          <Plus size={17} />
          {action}
        </button>
      )}
    </div>
  );
}

function CharacterCard({ character, onEdit, onDelete }) {
  const fullName = [
    character.firstName,
    character.lastName
  ].filter(Boolean).join(" ") || "Unnamed character";

  return (
    <article className="character-card">
      <div className="character-card-art">
        <div className="character-placeholder">
          <Users size={35} />
        </div>

        {onDelete && (
          <button
            className="character-delete"
            onClick={onDelete}
            title="Delete character"
            aria-label="Delete character"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="character-card-content">
        <div className="character-card-meta">
          <span>{character.species || "Character"}</span>
          <span>{character.status || "Unknown"}</span>
        </div>

        <h3>{fullName}</h3>

        <p>
          {character.nickname || character.affiliation || "No description yet"}
        </p>

        <button className="text-button" onClick={onEdit}>
          Open character <ChevronRight size={15} />
        </button>
      </div>
    </article>
  );
}

function ThemeStudio({ data, setData }) {
  const themes = [
    ["midnight", "Midnight", "#17151d"],
    ["forest", "Enchanted Forest", "#24372e"],
    ["circus", "Vintage Circus", "#4b2639"],
    ["lavender", "Lavender Dream", "#30283f"],
    ["rose", "Dusty Rose", "#49323d"],
    ["ocean", "Deep Ocean", "#1d3442"],
    ["cream", "Warm Paper", "#e9dfcf"],
    ["gothic", "Gothic Library", "#29252b"]
  ];

  function chooseTheme(theme) {
    setData(previous => ({
      ...previous,
      settings: {
        ...previous.settings,
        theme
      }
    }));
  }

  return (
    <>
      <PageHeading
        eyebrow="PERSONALIZATION"
        title="Theme Studio"
        description="Choose the atmosphere of your creative workspace."
      />

      <div className="theme-grid">
        {themes.map(([id, name, color]) => (
          <button
            key={id}
            className={
              data.settings.theme === id
                ? "theme-card selected"
                : "theme-card"
            }
            onClick={() => chooseTheme(id)}
          >
            <span
              className="theme-preview"
              style={{ backgroundColor: color }}
            >
              <Sparkles size={28} />
            </span>

            <span className="theme-card-name">
              {name}
              {data.settings.theme === id && <Check size={16} />}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export default App;
