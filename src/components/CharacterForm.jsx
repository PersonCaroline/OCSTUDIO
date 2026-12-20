
import { useState } from "react";
import { Save, X, Plus, Trash2 } from "lucide-react";

const sections = [
  {
    title: "Basic Information",
    fields: [
      ["firstName", "First name"],
      ["lastName", "Last name"],
      ["nickname", "Nicknames"],
      ["age", "Age"],
      ["dateOfBirth", "Date of birth"],
      ["pronouns", "Pronouns"],
      ["gender", "Gender"],
      ["sexuality", "Sexuality"],
      ["nationality", "Nationality"],
      ["origins", "Origins"]
    ]
  },
  {
    title: "Appearance",
    fields: [
      ["height", "Height"],
      ["weight", "Weight"],
      ["species", "Species / Race"],
      ["eyeColor", "Eye color"],
      ["hairColor", "Hair color"],
      ["hairStyle", "Hair style"],
      ["appearance", "General appearance"]
    ]
  },
  {
    title: "Life and occupation",
    fields: [
      ["job", "Job"],
      ["sideJob", "Side job"],
      ["affiliation", "Affiliation"],
      ["pastAffiliation", "Past affiliation"],
      ["rank", "Rank"],
      ["pastRank", "Past rank"],
      ["status", "Current status"],
      ["laterStatus", "Later status"],
      ["mbti", "MBTI"]
    ]
  },
  {
    title: "Abilities and personality",
    fields: [
      ["abilities", "Abilities"],
      ["weapon", "Weapon"],
      ["personality", "Personality"],
      ["backstory", "Backstory"],
      ["notes", "Additional notes"]
    ]
  }
];

const sliders = [
  ["kindness", "Nice", "Mean"],
  ["bravery", "Brave", "Cowardly"],
  ["pacifism", "Pacifist", "Violent"],
  ["thoughtfulness", "Thoughtful", "Impulsive"]
];

const emptyCharacter = {
  firstName: "",
  lastName: "",
  nickname: "",
  age: "",
  dateOfBirth: "",
  pronouns: "",
  gender: "",
  sexuality: "",
  nationality: "",
  origins: "",
  height: "",
  weight: "",
  species: "",
  eyeColor: "",
  hairColor: "",
  hairStyle: "",
  appearance: "",
  job: "",
  sideJob: "",
  affiliation: "",
  pastAffiliation: "",
  rank: "",
  pastRank: "",
  status: "Alive",
  laterStatus: "",
  mbti: "",
  abilities: "",
  weapon: "",
  personality: "",
  backstory: "",
  notes: "",
  sliders: {
    kindness: 50,
    bravery: 50,
    pacifism: 50,
    thoughtfulness: 50
  }
};

export default function CharacterForm({
  character,
  onSave,
  onCancel
}) {
  const [form, setForm] = useState({
    ...emptyCharacter,
    ...(character || {}),
    sliders: {
      ...emptyCharacter.sliders,
      ...(character?.sliders || {})
    }
  });

  function update(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  function updateSlider(field, value) {
    setForm(previous => ({
      ...previous,
      sliders: {
        ...previous.sliders,
        [field]: Number(value)
      }
    }));
  }

  function submit(event) {
    event.preventDefault();

    onSave({
      ...form,
      id: character?.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString()
    });
  }

  return (
    <form className="character-form" onSubmit={submit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">CHARACTER WORKSHOP</span>
          <h2>{character ? "Edit character" : "Create a character"}</h2>
          <p>Build and document every detail of your character.</p>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          aria-label="Close form"
        >
          <X size={20} />
        </button>
      </div>

      {sections.map(section => (
        <section className="form-section" key={section.title}>
          <h3>{section.title}</h3>

          <div className="form-grid">
            {section.fields.map(([field, label]) => (
              <label className="form-field" key={field}>
                <span>{label}</span>

                {[
                  "abilities",
                  "weapon",
                  "appearance",
                  "personality",
                  "backstory",
                  "notes"
                ].includes(field) ? (
                  <textarea
                    value={form[field] || ""}
                    onChange={event =>
                      update(field, event.target.value)
                    }
                    rows={3}
                  />
                ) : field === "status" || field === "laterStatus" ? (
                  <select
                    value={form[field] || ""}
                    onChange={event =>
                      update(field, event.target.value)
                    }
                  >
                    <option value="">Unknown</option>
                    <option value="Alive">Alive</option>
                    <option value="Dead">Dead</option>
                    <option value="Missing">Missing</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={form[field] || ""}
                    onChange={event =>
                      update(field, event.target.value)
                    }
                  />
                )}
              </label>
            ))}
          </div>
        </section>
      ))}

      <section className="form-section">
        <h3>Personality scales</h3>

        <div className="slider-list">
          {sliders.map(([field, left, right]) => (
            <div className="personality-slider" key={field}>
              <div className="slider-labels">
                <span>{left}</span>
                <span>{right}</span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={form.sliders[field]}
                onChange={event =>
                  updateSlider(field, event.target.value)
                }
              />
            </div>
          ))}
        </div>
      </section>

      <div className="form-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button type="submit" className="primary-button">
          <Save size={17} />
          Save character
        </button>
      </div>
    </form>
  );
}
