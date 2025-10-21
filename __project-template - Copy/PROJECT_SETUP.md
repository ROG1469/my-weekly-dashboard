# Project Setup Checkliste

Diese Checkliste führt dich durch das Setup eines neuen Projekts mit
allen AI-Optimierungen und Quality-Tools.

## ⏱️ Geschätzte Dauer: 15-20 Minuten

---

## Phase 1: Projekt erstellen (5 Min)

### Schritt 1: Next.js Projekt initialisieren

```bash
npx create-next-app@latest mein-projekt-name
# Optionen wählen:
# ✅ TypeScript
# ✅ ESLint
# ✅ Tailwind CSS
# ✅ App Router
# ✅ src/ directory? - Nein (außer du möchtest)
```

### Schritt 2: In Projekt-Verzeichnis wechseln

```bash
cd mein-projekt-name
```

### Schritt 3: Git Repository initialisieren

```bash
git init
git add .
git commit -m "Initial Next.js setup"
```

---

## Phase 2: AI-Konfiguration (10 Min)

### Schritt 4: Template-Dateien kopieren

**Aus deinem Template-Ordner kopieren:**

```
Von: C:\coden\__project-templates\nextjs-ai-starter\

Kopiere:
├── AI_CONTEXT.md.template → AI_CONTEXT.md
├── AI_DEVELOPMENT_GUIDE.md (direkt kopieren)
├── .github/
│   └── copilot-instructions.md.template → copilot-instructions.md
├── .cursorrules.template → .cursorrules
├── .editorconfig (direkt kopieren)
├── .vscode/
│   ├── settings.json (direkt kopieren)
│   └── extensions.json (direkt kopieren)
├── cspell.json (direkt kopieren)
└── scripts/
    └── analyze-database.ts (wenn Datenbank)
```

### Schritt 5: Projekt-spezifische Dateien anpassen

**AI_CONTEXT.md:**

```markdown
- [ ] Projektname ändern
- [ ] Projekt-Beschreibung anpassen
- [ ] Stack/Technologien anpassen
- [ ] Datenbank-Tabellen listen (falls vorhanden)
```

**copilot-instructions.md:**

```markdown
- [ ] Projektname ändern
- [ ] Stack-Beschreibung anpassen
- [ ] Haupt-Features auflisten
```

**.cursorrules:**

```markdown
- [ ] Projektname ändern
- [ ] Quick Reference anpassen
```

### Schritt 6: Dependencies prüfen

```bash
# Prüfe ob diese im package.json sind:
npm install -D eslint prettier husky lint-staged
```

---

## Phase 3: Code Quality Tools (5 Min)

### Schritt 7: Husky einrichten

```bash
# Husky installieren & initialisieren
npx husky-init && npm install

# Pre-commit Hook erstellen
npx husky add .husky/pre-commit "npm run lint-staged"
```

### Schritt 8: package.json Scripts hinzufügen

```json
{
  "scripts": {
    "lint": "next lint",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "quality": "npm run format && npm run lint"
  },
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

### Schritt 9: Environment Variables

```bash
# .env.local erstellen
- [ ] Kopiere .env.example zu .env.local
- [ ] Trage deine Credentials ein
```

---

## Phase 4: Datenbank Setup (wenn vorhanden)

### Schritt 10: Supabase konfigurieren

```bash
- [ ] Supabase Projekt erstellen
- [ ] Database URL & Keys in .env.local
- [ ] Service Role Key (nur für Server Actions!)
```

### Schritt 11: Datenbank-Analyse einrichten

```bash
# Script im package.json:
"db:analyze": "tsx scripts/analyze-database.ts"

# Ausführen:
npm run db:analyze
```

---

## Phase 5: Validierung & Test (5 Min)

### Schritt 12: VSCode neu laden

```
Strg+Shift+P → "Developer: Reload Window"
```

### Schritt 13: Extensions installieren

```
VSCode wird empfohlene Extensions vorschlagen → Alle installieren
```

### Schritt 14: Development Server starten

```bash
npm run dev
# Öffne http://localhost:3000
```

### Schritt 15: AI-Tools testen

**GitHub Copilot:**

```
- [ ] Chat öffnen (Strg+Shift+I)
- [ ] Frage: "Wo erstelle ich eine neue Komponente?"
- [ ] Sollte Projekt-Struktur kennen!
```

**Cline/Cursor:**

```
- [ ] Neue Chat-Session
- [ ] Sollte AI_CONTEXT.md automatisch sehen
```

### Schritt 16: Code Quality testen

```bash
# Formatierung & Linting
npm run quality

# Pre-commit Hook testen
git add .
git commit -m "Test commit"
# Sollte automatisch formatieren & linten!
```

---

## Phase 6: Dokumentation (optional)

### Schritt 17: README.md anpassen

```markdown
- [ ] Projekt-Beschreibung
- [ ] Features auflisten
- [ ] Setup-Anleitung
- [ ] Tech Stack dokumentieren
```

### Schritt 18: Erste Features dokumentieren

```markdown
In AI_CONTEXT.md:

- [ ] Haupt-Features beschreiben
- [ ] Routen dokumentieren
- [ ] Wichtige Komponenten listen
```

---

## ✅ Checkliste abgeschlossen!

### Du solltest jetzt haben:

- ✅ Funktionierendes Next.js Projekt
- ✅ AI-optimierte Konfiguration (Copilot, Cursor, Cline)
- ✅ Code Quality Tools (ESLint, Prettier, Husky)
- ✅ Vollständige Dokumentation
- ✅ Bereit für produktive Entwicklung!

---

## 🚀 Nächste Schritte

1. **Erstes Feature entwickeln**
   - AI wird dich mit vollem Kontext unterstützen
   - Code Quality wird automatisch geprüft

2. **Team onboarden**
   - README.md zeigt Setup-Schritte
   - AI_CONTEXT.md erklärt Projekt

3. **Bei Problemen**
   - Check AI_DEVELOPMENT_GUIDE.md für Best Practices
   - Frage AI-Tools mit Projekt-Kontext

---

## 📊 Quick Reference

| Was                | Wo                        | Wann                         |
| ------------------ | ------------------------- | ---------------------------- |
| **Projekt-Info**   | AI_CONTEXT.md             | Immer wenn AI nicht versteht |
| **Best Practices** | AI_DEVELOPMENT_GUIDE.md   | Bei Code-Fragen              |
| **DB-Schema**      | docs/DATABASE_ANALYSIS.md | Bei DB-Änderungen            |
| **Setup-Guide**    | Dieses Dokument           | Bei neuem Projekt            |

---

_Template Version: 1.0 - Oktober 2025_
