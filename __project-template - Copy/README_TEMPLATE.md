# 📦 Next.js AI-Optimized Project Template

Dieses Template enthält alle Konfigurationen für schnelles Setup neuer
Next.js Projekte mit AI-Unterstützung und Code Quality Tools.

## 📋 Was ist drin?

### AI-Konfiguration

- ✅ GitHub Copilot Instructions
- ✅ Cursor AI Rules
- ✅ Cline/Windsurf Context
- ✅ Vollständige Projekt-Dokumentation

### Code Quality

- ✅ ESLint & Prettier Config
- ✅ Editor Config (cross-editor)
- ✅ German Spell Checker
- ✅ Pre-commit Hooks (Husky)
- ✅ VSCode Settings & Extensions

### Developer Experience

- ✅ Database Analysis Script
- ✅ Setup Checkliste
- ✅ Best Practices Guide

---

## 🚀 Schnellstart

### Schritt 1: Neues Next.js Projekt erstellen

```bash
npx create-next-app@latest mein-projekt
cd mein-projekt
```

### Schritt 2: Template-Dateien kopieren

```bash
# Kopiere alle Dateien aus diesem Ordner in dein neues Projekt
# WICHTIG: .template Dateien umbenennen!
```

### Schritt 3: Dateien anpassen

**Diese Dateien MÜSSEN angepasst werden:**

- `AI_CONTEXT.md.template` → `AI_CONTEXT.md` (Projektname, Stack)
- `.github/copilot-instructions.md.template` →
  `copilot-instructions.md` (Projektname)
- `.cursorrules.template` → `.cursorrules` (Projektname)

**Diese Dateien direkt kopieren (1:1):**

- `AI_DEVELOPMENT_GUIDE.md`
- `.vscode/settings.json`
- `.vscode/extensions.json`
- `.eslintrc.json`
- `.prettierrc.json`
- `.editorconfig`
- `cspell.json`

### Schritt 4: Setup abschließen

```bash
# Dependencies installieren
npm install

# Husky einrichten
npx husky-init && npm install

# Development Server testen
npm run dev
```

### Schritt 5: VSCode neu laden & loslegen! 🎉

---

## 📁 Datei-Übersicht

| Datei                                      | Typ      | Anpassen?   | Zweck                      |
| ------------------------------------------ | -------- | ----------- | -------------------------- |
| `AI_CONTEXT.md.template`                   | Template | ✏️ JA       | Projekt-Kontext für AI     |
| `AI_DEVELOPMENT_GUIDE.md`                  | Copy     | ❌ NEIN     | Best Practices (generisch) |
| `PROJECT_SETUP.md`                         | Copy     | ❌ NEIN     | Setup-Checkliste           |
| `.github/copilot-instructions.md.template` | Template | ✏️ JA       | GitHub Copilot Config      |
| `.cursorrules.template`                    | Template | ✏️ JA       | Cursor AI Config           |
| `.editorconfig`                            | Copy     | ❌ NEIN     | Editor-Einstellungen       |
| `.vscode/settings.json`                    | Copy     | ❌ NEIN     | VSCode Config              |
| `.vscode/extensions.json`                  | Copy     | ❌ NEIN     | Empfohlene Extensions      |
| `.eslintrc.json`                           | Copy     | ❌ NEIN     | ESLint Config              |
| `.prettierrc.json`                         | Copy     | ❌ NEIN     | Prettier Config            |
| `cspell.json`                              | Copy     | ❌ NEIN     | Deutsches Wörterbuch       |
| `scripts/analyze-database.ts`              | Copy     | ⚠️ Optional | DB-Analyse (wenn Supabase) |

---

## 🎯 Was muss ich anpassen?

### AI_CONTEXT.md.template

**Ersetze:**

```markdown
**Project:** [PROJEKTNAME] **For:** [KUNDENNAME / FIRMA] **Stack:**
[TECHNOLOGIEN]
```

**Mit deinen Werten:**

```markdown
**Project:** Task Manager **For:** Meine Firma GmbH **Stack:** Next.js
14, Prisma, PostgreSQL
```

### copilot-instructions.md.template

**Ersetze:**

```markdown
**Project:** [PROJEKTNAME] **For:** [KUNDE]
```

**Passe an:**

- Projekt-Beschreibung
- Haupt-Features
- Wichtige Tabellen (falls DB)

### .cursorrules.template

**Ersetze:**

```markdown
This is the **[PROJEKTNAME]** for [KUNDE].
```

**Passe Quick Reference an:**

- Stack
- Datenbank-Tabellen
- Projekt-Struktur

---

## 💡 Tipps & Tricks

### Template aktualisieren

```bash
# Wenn du Verbesserungen machst, aktualisiere das Template:
1. Ändere Datei in aktuellem Projekt
2. Kopiere zurück zum Template
3. Nächstes Projekt hat die Verbesserung!
```

### Für Teams

```bash
# Template in Git Repository:
1. Erstelle Repo: "company-nextjs-template"
2. Pushe Template-Dateien
3. Team kann clonen & nutzen
```

### Automatisierung

```bash
# PowerShell Script erstellen:
.\create-project.ps1 -ProjectName "mein-projekt"
# → Kopiert & ersetzt automatisch!
```

---

## 🔄 Template-Version

**Version:** 1.0  
**Letztes Update:** Oktober 2025  
**Kompatibel mit:** Next.js 14+, VSCode, GitHub Copilot, Cursor, Cline

---

## 📚 Weitere Dokumentation

- `PROJECT_SETUP.md` - Vollständige Setup-Checkliste
- `AI_DEVELOPMENT_GUIDE.md` - Coding Best Practices
- GitHub: [Projektname] - Spezifische Projekt-Docs

---

## 🆘 Probleme?

### Copilot liest Kontext nicht?

```bash
1. VSCode neu laden (Strg+Shift+P → Reload Window)
2. Prüfe ob .github/copilot-instructions.md existiert
3. Teste mit: "Wo erstelle ich eine Komponente?"
```

### Pre-commit Hook funktioniert nicht?

```bash
npx husky install
npx husky add .husky/pre-commit "npm run lint-staged"
chmod +x .husky/pre-commit  # Nur Mac/Linux
```

### Spell Checker zeigt deutsche Wörter als Fehler?

```bash
# Prüfe ob cspell.json existiert
# VSCode Extension "Code Spell Checker" installiert?
```

---

**Viel Erfolg mit deinem neuen Projekt! 🚀**
