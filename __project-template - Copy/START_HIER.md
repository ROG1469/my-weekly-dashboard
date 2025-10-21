# 🚀 START HIER - Projekt-Template Setup Guide

**Willkommen!** Diese Anleitung führt dich durch:

1. ✅ Erstes Setup (einmalig)
2. ✅ Neues Projekt erstellen (bei jedem neuen Projekt)

⏱️ **Geschätzte Dauer:**

- Erstes Setup: 5 Minuten
- Neues Projekt: 15 Minuten

---

# 📦 TEIL 1: Erstes Setup (NUR EINMAL!)

## Schritt 1: Template-Ordner verschieben

### 🖱️ Im Windows Explorer:

1. **Öffne:** `C:\coden\lehrer-tool\__project-template\`
2. **Kopiere** den GANZEN Ordner `__project-template`
3. **Navigiere zu:** `C:\coden\`
4. **Erstelle** neuen Ordner: `__project-templates`
5. **Öffne** `C:\coden\__project-templates\`
6. **Füge ein** und **benenne um** zu: `nextjs-ai-starter`

### ✅ Ergebnis:

```
C:\coden\
├── __project-templates\          ← NEU!
│   └── nextjs-ai-starter\
│       ├── START_HIER.md         ← Diese Datei
│       ├── AI_CONTEXT.md.template
│       └── ... (alle Dateien)
└── lehrer-tool\                  ← Dein aktuelles Projekt
```

### 🗑️ Optional: Aufräumen

```
Lösche: C:\coden\lehrer-tool\__project-template\
(Du brauchst ihn im lehrer-tool Projekt nicht mehr)
```

---

## ✅ Template ist bereit!

**Du kannst jetzt jederzeit neue Projekte damit erstellen! 🎉**

---

---

# 🆕 TEIL 2: Neues Projekt erstellen

**Führe diese Schritte aus, wenn du ein NEUES Projekt starten
möchtest.**

---

## Phase 1: Projekt erstellen (5 Min)

### Schritt 1: Terminal öffnen

```
1. Drücke Windows-Taste
2. Tippe "cmd" oder "PowerShell"
3. Enter
```

### Schritt 2: Next.js Projekt erstellen

**📋 Kopiere & führe aus:**

```bash
cd C:\coden
npx create-next-app@latest mein-projekt-name
```

**❓ Bei den Fragen wähle:**

```
✅ Would you like to use TypeScript? → Yes
✅ Would you like to use ESLint? → Yes
✅ Would you like to use Tailwind CSS? → Yes
✅ Would you like to use `src/` directory? → No
✅ Would you like to use App Router? → Yes
✅ Would you like to customize the default import alias? → No
```

**⏱️ Warte bis Installation fertig ist (~2 Min)**

### Schritt 3: In Projekt wechseln

**📋 Kopiere & führe aus:**

```bash
cd mein-projekt-name
```

---

## Phase 2: Template kopieren (2 Min)

### Schritt 4: Template-Dateien kopieren

**📋 Kopiere & führe aus:**

```bash
xcopy C:\coden\__project-templates\nextjs-ai-starter\* . /E /H /Y
```

**✅ Du siehst:** `XX Datei(en) kopiert`

---

## Phase 3: Template anpassen (10 Min)

### Schritt 5: .template Dateien umbenennen

**📋 Kopiere & führe aus (alle 3 Befehle):**

```bash
ren AI_CONTEXT.md.template AI_CONTEXT.md
ren .cursorrules.template .cursorrules
cd .github && ren copilot-instructions.md.template copilot-instructions.md && cd ..
```

### Schritt 6: VSCode öffnen

**📋 Kopiere & führe aus:**

```bash
code .
```

**VSCode öffnet sich mit deinem neuen Projekt! 🎉**

---

### Schritt 7: Dateien anpassen (WICHTIG!)

**In VSCode:**

#### 📝 Datei 1: AI_CONTEXT.md

**Öffne:** `AI_CONTEXT.md`

**Suche & Ersetze (Strg+H):**

```
Suche:    [PROJEKTNAME]
Ersetze:  Dein Projekt Name

Suche:    [projekt-verzeichnis-name]
Ersetze:  mein-projekt-name

Suche:    [Kurze Beschreibung des Projektzwecks]
Ersetze:  Was macht dein Projekt? Z.B. "Task Manager für Teams"

Suche:    [Wer nutzt das System?]
Ersetze:  Z.B. "Interne Mitarbeiter" oder "Endkunden"
```

**💡 Tipp:** Gehe durch die ganze Datei und ersetze alle `[...]`
Platzhalter!

---

#### 📝 Datei 2: .github/copilot-instructions.md

**Öffne:** `.github/copilot-instructions.md`

**Suche & Ersetze (Strg+H):**

```
Suche:    [PROJEKTNAME]
Ersetze:  Dein Projekt Name

Suche:    [KUNDE/FIRMA]
Ersetze:  Für wen? Z.B. "Meine Firma GmbH"

Suche:    [Next.js 14, React, TypeScript, etc.]
Ersetze:  Dein tatsächlicher Stack
```

**💡 Tipp:** Passe auch die Projekt-Beschreibung & Features an!

---

#### 📝 Datei 3: .cursorrules

**Öffne:** `.cursorrules`

**Suche & Ersetze (Strg+H):**

```
Suche:    [PROJEKTNAME]
Ersetze:  Dein Projekt Name

Suche:    [KUNDE/FIRMA]
Ersetze:  Für wen?

Suche:    [Next.js 14 / React / TypeScript / etc.]
Ersetze:  Dein Stack
```

---

## Phase 4: Setup abschließen (3 Min)

### Schritt 8: Dependencies installieren

**Zurück im Terminal (in VSCode: Strg+Ö oder Terminal → New
Terminal):**

**📋 Kopiere & führe aus:**

```bash
npm install
```

**⏱️ Warte bis Installation fertig ist (~1 Min)**

---

### Schritt 9: Git Hooks einrichten

**📋 Kopiere & führe aus:**

```bash
npx husky-init && npm install
```

**Dann:**

```bash
npx husky add .husky/pre-commit "npm run lint-staged"
```

---

### Schritt 10: VSCode neu laden

**In VSCode:**

```
Strg+Shift+P → "Developer: Reload Window"
```

**Warum?** Damit Extensions & Configs geladen werden!

---

### Schritt 11: Development Server testen

**📋 Kopiere & führe aus:**

```bash
npm run dev
```

**✅ Öffne Browser:** http://localhost:3000

**Funktioniert es?** 🎉 **Perfekt!**

**Stoppe Server:** `Strg+C` im Terminal

---

## ✅ FERTIG! Checkliste

Hake ab was du gemacht hast:

### Erstes Setup (einmalig)

- [ ] Template-Ordner nach
      `C:\coden\__project-templates\nextjs-ai-starter\` verschoben
- [ ] Alte `__project-template` aus lehrer-tool gelöscht (optional)

### Neues Projekt

- [ ] Next.js Projekt erstellt (`npx create-next-app`)
- [ ] Template kopiert (`xcopy`)
- [ ] .template Dateien umbenannt (`ren`)
- [ ] AI_CONTEXT.md angepasst
- [ ] copilot-instructions.md angepasst
- [ ] .cursorrules angepasst
- [ ] Dependencies installiert (`npm install`)
- [ ] Husky eingerichtet (`npx husky-init`)
- [ ] VSCode neu geladen
- [ ] Dev Server getestet (`npm run dev`)

---

## 🎯 Nächste Schritte

### 1. Git Repository erstellen

```bash
git init
git add .
git commit -m "Initial commit with AI-optimized template"
```

### 2. GitHub Copilot testen

```
1. Öffne Copilot Chat (Strg+Shift+I)
2. Frage: "Wo erstelle ich eine neue Komponente?"
3. Sollte deine Projekt-Struktur kennen!
```

### 3. Erstes Feature entwickeln

```
- AI kennt jetzt dein Projekt
- Code Quality wird automatisch geprüft
- Pre-commit Hooks laufen automatisch
```

---

## 🆘 Probleme? Troubleshooting

### ❌ "xcopy ist kein bekannter Befehl"

**Lösung:** Du bist nicht in cmd/PowerShell. Öffne cmd.exe neu.

### ❌ "Template-Dateien nicht gefunden"

**Lösung:** Prüfe Pfad:
`C:\coden\__project-templates\nextjs-ai-starter\`

```bash
dir C:\coden\__project-templates\nextjs-ai-starter\
```

### ❌ "npm nicht gefunden"

**Lösung:** Node.js installieren: https://nodejs.org/

### ❌ "Copilot liest Kontext nicht"

**Lösung 1:** VSCode neu laden (Strg+Shift+P → Reload Window) **Lösung
2:** Prüfe ob `.github/copilot-instructions.md` existiert **Lösung
3:** Warte 1-2 Minuten, manchmal dauert es

### ❌ "Pre-commit Hook funktioniert nicht"

**Lösung:**

```bash
npx husky install
npx husky add .husky/pre-commit "npm run lint-staged"
```

### ❌ "ESLint Fehler beim Commit"

**Lösung:** Fehler erst fixen:

```bash
npm run lint
npm run format
```

---

## 📚 Weitere Dokumentation

Im Template-Ordner findest du:

- 📄 `README_TEMPLATE.md` - Ausführliche Anleitung
- 📄 `INHALT.md` - Was ist im Template?
- 📄 `PROJECT_SETUP.md` - Detaillierte Checkliste
- 📄 `AI_DEVELOPMENT_GUIDE.md` - Best Practices

---

## 💡 Quick Commands (Copy-Paste)

### Kompletter Flow in einem:

```bash
# 1. Projekt erstellen
cd C:\coden && npx create-next-app@latest mein-projekt && cd mein-projekt

# 2. Template kopieren & umbenennen
xcopy C:\coden\__project-templates\nextjs-ai-starter\* . /E /H /Y && ren AI_CONTEXT.md.template AI_CONTEXT.md && ren .cursorrules.template .cursorrules && cd .github && ren copilot-instructions.md.template copilot-instructions.md && cd ..

# 3. VSCode öffnen
code .

# 4. Danach in VSCode Terminal:
npm install && npx husky-init && npm install && npm run dev
```

**Dann:** Dateien manuell anpassen (AI_CONTEXT.md,
copilot-instructions.md, .cursorrules)

---

## 🎊 Viel Erfolg mit deinem Projekt!

**Zeit-Ersparnis:** Von 3-4 Stunden auf 15 Minuten Setup! ⚡

**Du hast jetzt:**

- ✅ AI-optimiertes Projekt
- ✅ Code Quality Tools
- ✅ Vollständige Dokumentation
- ✅ Best Practices vorkonfiguriert

---

**Template Version:** 1.0  
**Erstellt:** Oktober 2025  
**Support:** Siehe andere .md Dateien im Template-Ordner
