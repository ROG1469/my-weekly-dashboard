#!/usr/bin/env tsx
/**
 * Supabase Datenbank-Analyse-Script
 *
 * Dieses Script analysiert die Supabase-Datenbank und erstellt einen
 * umfassenden Bericht über:
 * - Alle Tabellen und deren Schema
 * - Foreign Key Beziehungen
 * - Verwendung im Code
 * - Abhängigkeitsdiagramm
 *
 * Verwendung:
 *   npm run db:analyze
 *
 * Output:
 *   docs/DATABASE_ANALYSIS.md
 */

import * as fs from 'fs'
import * as path from 'path'

import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// Load .env.local
config({ path: '.env.local' })

// Farben für Console Output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
}

const log = {
  info: (msg: string) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg: string) =>
    console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warning: (msg: string) =>
    console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg: string) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  header: (msg: string) =>
    console.log(`\n${colors.bright}${msg}${colors.reset}\n`),
}

// Typen
interface TableInfo {
  table_name: string
  table_schema: string
}

interface ColumnInfo {
  table_name: string
  column_name: string
  data_type: string
  is_nullable: string
  column_default: string | null
}

interface ForeignKeyInfo {
  table_name: string
  column_name: string
  foreign_table_name: string
  foreign_column_name: string
}

interface IndexInfo {
  tablename: string
  indexname: string
  indexdef: string
}

interface TableUsage {
  table: string
  files: string[]
  queryCount: number
}

// Environment-Check
function checkEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    log.error('Environment-Variablen fehlen!')
    log.info('Bitte erstelle eine .env.local Datei mit:')
    log.info('  NEXT_PUBLIC_SUPABASE_URL=...')
    log.info('  SUPABASE_SERVICE_ROLE_KEY=...')
    process.exit(1)
  }

  return { url, key }
}

// Supabase Client erstellen
function createSupabaseAdmin(url: string, key: string) {
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Alle Tabellen abrufen
async function getAllTables(supabase: any): Promise<TableInfo[]> {
  try {
    log.info('Verwende Service-Role-Key...')

    // Versuche zuerst, alle Tabellen über get_table_schema zu finden
    // Erstelle SQL-Funktion um alle Tabellennamen zu holen
    const { data: allTablesData, error: allTablesError } = await supabase.rpc(
      'exec_sql',
      {
        sql: `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
        ORDER BY table_name;
      `,
      }
    )

    let tablesToCheck: string[] = []

    if (allTablesError || !allTablesData) {
      log.warning(
        'Kann Tabellen nicht automatisch finden, verwende bekannte Liste'
      )
      // Fallback: ALLE bekannten Tabellen (basierend auf aktuellem Schema)
      tablesToCheck = [
        // Core Teacher Tables
        'teachers',
        'teacher_profiles',
        'teacher_languages',
        'teacher_availabilities',
        'teacher_availability',
        'teacher_subjects',

        // Absences & Vacation
        'absences',
        'teacher_absences',
        'teacher_absence_types',
        'teacher_absence_lessons',
        'vacation_requests',

        // Messages & Communication
        'messages',
        'teacher_messages',
        'news',
        'teacher_news',
        'conversations',
        'teacher_conversations',
        'conversation_participants',

        // Auth & Sessions
        'admin_users',
        'user_profiles',
        'teacher_auth_sessions',
        'active_teacher_sessions',

        // Reference Tables
        'languages',
        'subjects',

        // System
        'audit_logs',
      ]
    } else {
      // Verwende alle gefundenen Tabellen
      tablesToCheck = allTablesData.map((row: any) => row.table_name)
      log.success(`${tablesToCheck.length} Tabellen in Datenbank gefunden`)
    }

    const tables: TableInfo[] = []

    log.info(`Prüfe ${tablesToCheck.length} Tabellen...`)

    for (const tableName of tablesToCheck) {
      try {
        // Versuche eine sehr einfache Query
        const { error } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true })

        if (!error) {
          tables.push({ table_name: tableName, table_schema: 'public' })
          log.success(`  ✓ ${tableName}`)
        } else {
          log.warning(`  ✗ ${tableName}: ${error.message}`)
        }
      } catch (err) {
        log.warning(`  ✗ ${tableName}: ${err}`)
      }
    }

    return tables
  } catch (err) {
    log.error(`Fehler beim Abrufen der Tabellen: ${err}`)
    return []
  }
}

// Spalten-Informationen abrufen
async function getColumns(
  supabase: any,
  tableName: string
): Promise<ColumnInfo[]> {
  const { data, error } = await supabase.rpc('get_table_schema', {
    table_name: tableName,
  })

  if (error) {
    log.warning(`Spalten für ${tableName} nicht abrufbar: ${error.message}`)
    return []
  }

  // Konvertiere Format
  return (data || []).map((col: any) => ({
    table_name: tableName,
    column_name: col.column_name,
    data_type: col.data_type,
    is_nullable: col.is_nullable,
    column_default: col.column_default,
  }))
}

// Foreign Keys abrufen
async function getForeignKeys(supabase: any): Promise<ForeignKeyInfo[]> {
  const query = `
    SELECT
      tc.table_name,
      kcu.column_name,
      ccu.table_name AS foreign_table_name,
      ccu.column_name AS foreign_column_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_schema = 'public'
    ORDER BY tc.table_name, kcu.column_name;
  `

  const { data, error } = await supabase.rpc('exec_sql', { sql: query })

  if (error) {
    log.warning(`Foreign Keys nicht abrufbar: ${error.message}`)
    return []
  }

  return data || []
}

// Indizes abrufen
async function getIndexes(supabase: any): Promise<IndexInfo[]> {
  const query = `
    SELECT
      tablename,
      indexname,
      indexdef
    FROM pg_indexes
    WHERE schemaname = 'public'
    ORDER BY tablename, indexname;
  `

  const { data, error } = await supabase.rpc('exec_sql', { sql: query })

  if (error) {
    log.warning(`Indizes nicht abrufbar: ${error.message}`)
    return []
  }

  return data || []
}

// Code-Base nach Tabellen-Verwendung durchsuchen
async function analyzeCodeUsage(tables: TableInfo[]): Promise<TableUsage[]> {
  const usageMap = new Map<string, TableUsage>()

  // Initialisiere Map
  tables.forEach(table => {
    usageMap.set(table.table_name, {
      table: table.table_name,
      files: [],
      queryCount: 0,
    })
  })

  // Durchsuche Code-Dateien
  const searchDirs = ['app', 'lib', 'components']
  const extensions = ['.ts', '.tsx', '.js', '.jsx']

  for (const dir of searchDirs) {
    const dirPath = path.join(process.cwd(), dir)
    if (!fs.existsSync(dirPath)) continue

    await searchDirectory(dirPath, extensions, usageMap)
  }

  return Array.from(usageMap.values())
}

// Rekursiv Dateien durchsuchen
async function searchDirectory(
  dir: string,
  extensions: string[],
  usageMap: Map<string, TableUsage>
): Promise<void> {
  const files = fs.readdirSync(dir)

  for (const file of files) {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)

    if (stat.isDirectory()) {
      // Skip node_modules, .next, etc.
      if (
        ['node_modules', '.next', 'dist', 'build', 'out', 'müll'].includes(file)
      ) {
        continue
      }
      await searchDirectory(filePath, extensions, usageMap)
    } else if (stat.isFile() && extensions.some(ext => file.endsWith(ext))) {
      await searchFile(filePath, usageMap)
    }
  }
}

// Einzelne Datei durchsuchen
async function searchFile(
  filePath: string,
  usageMap: Map<string, TableUsage>
): Promise<void> {
  const content = fs.readFileSync(filePath, 'utf-8')
  const relativePath = path.relative(process.cwd(), filePath)

  // Suche nach .from('table_name')
  const fromMatches = content.match(/\.from\(['"`](\w+)['"`]\)/g) || []

  // Suche nach table_name direkt in Queries
  usageMap.forEach((usage, tableName) => {
    const regex = new RegExp(
      `(?:from|join|table)\\s*\\(?\\s*['"\`]${tableName}['"\`]`,
      'gi'
    )
    const matches = content.match(regex) || []

    if (matches.length > 0) {
      if (!usage.files.includes(relativePath)) {
        usage.files.push(relativePath)
      }
      usage.queryCount += matches.length
    }
  })

  // Zusätzlich: Explizite from() Calls parsen
  fromMatches.forEach(match => {
    const tableName = match.match(/['"`](\w+)['"`]/)?.[1]
    if (tableName && usageMap.has(tableName)) {
      const usage = usageMap.get(tableName)!
      if (!usage.files.includes(relativePath)) {
        usage.files.push(relativePath)
      }
    }
  })
}

// Markdown-Report generieren
function generateMarkdownReport(
  tables: TableInfo[],
  columns: Map<string, ColumnInfo[]>,
  foreignKeys: ForeignKeyInfo[],
  indexes: IndexInfo[],
  usage: TableUsage[]
): string {
  let markdown = `# Supabase Datenbank-Analyse
  
**Generiert am:** ${new Date().toLocaleString('de-DE')}  
**Datenbank:** ${process.env.NEXT_PUBLIC_SUPABASE_URL}

---

## 📊 Übersicht

- **Anzahl Tabellen:** ${tables.length}
- **Anzahl Foreign Keys:** ${foreignKeys.length}
- **Anzahl Indizes:** ${indexes.length}

---

## 📋 Tabellen-Übersicht

| Tabelle | Spalten | Verwendet in | Queries |
|---------|---------|--------------|---------|
`

  tables.forEach(table => {
    const cols = columns.get(table.table_name) || []
    const tableUsage = usage.find(u => u.table === table.table_name)
    markdown += `| \`${table.table_name}\` | ${cols.length} | ${tableUsage?.files.length || 0} Dateien | ${tableUsage?.queryCount || 0} |\n`
  })

  markdown += '\n---\n\n'

  // Detaillierte Tabellen-Dokumentation
  markdown += '## 📖 Tabellen-Details\n\n'

  tables.forEach(table => {
    const cols = columns.get(table.table_name) || []
    const tableFKs = foreignKeys.filter(
      fk => fk.table_name === table.table_name
    )
    const tableIndexes = indexes.filter(
      idx => idx.tablename === table.table_name
    )
    const tableUsage = usage.find(u => u.table === table.table_name)

    markdown += `### \`${table.table_name}\`\n\n`

    // Spalten
    markdown += '**Spalten:**\n\n'
    markdown += '| Name | Typ | Nullable | Default |\n'
    markdown += '|------|-----|----------|---------|`\n'
    cols.forEach(col => {
      markdown += `| \`${col.column_name}\` | ${col.data_type} | ${col.is_nullable} | ${col.column_default || '-'} |\n`
    })
    markdown += '\n'

    // Foreign Keys
    if (tableFKs.length > 0) {
      markdown += '**Foreign Keys:**\n\n'
      tableFKs.forEach(fk => {
        markdown += `- \`${fk.column_name}\` → \`${fk.foreign_table_name}.${fk.foreign_column_name}\`\n`
      })
      markdown += '\n'
    }

    // Indizes
    if (tableIndexes.length > 0) {
      markdown += '**Indizes:**\n\n'
      tableIndexes.forEach(idx => {
        markdown += `- \`${idx.indexname}\`\n`
      })
      markdown += '\n'
    }

    // Code-Verwendung
    if (tableUsage && tableUsage.files.length > 0) {
      markdown += '**Verwendet in:**\n\n'
      tableUsage.files.forEach(file => {
        markdown += `- \`${file}\`\n`
      })
      markdown += `\n**Gesamt:** ${tableUsage.queryCount} Queries\n\n`
    } else {
      markdown += '⚠️ **Nicht verwendet im Code!**\n\n'
    }

    markdown += '---\n\n'
  })

  // Abhängigkeitsdiagramm
  markdown += '## 🔗 Abhängigkeitsdiagramm\n\n'
  markdown += '```mermaid\nerDiagram\n'

  tables.forEach(table => {
    const cols = columns.get(table.table_name) || []

    markdown += `    ${table.table_name} {\n`
    cols.slice(0, 5).forEach(col => {
      markdown += `        ${col.data_type} ${col.column_name}\n`
    })
    if (cols.length > 5) {
      markdown += `        ... ${cols.length - 5} more\n`
    }
    markdown += `    }\n`
  })

  foreignKeys.forEach(fk => {
    markdown += `    ${fk.table_name} ||--o{ ${fk.foreign_table_name} : "${fk.column_name}"\n`
  })

  markdown += '```\n\n'

  // Statistiken
  markdown += '## 📈 Nutzungs-Statistiken\n\n'

  const sortedUsage = [...usage].sort((a, b) => b.queryCount - a.queryCount)
  const topUsed = sortedUsage.slice(0, 10)
  const unused = sortedUsage.filter(u => u.queryCount === 0)

  markdown += '### Top 10 meist verwendete Tabellen\n\n'
  markdown += '| Tabelle | Dateien | Queries |\n'
  markdown += '|---------|---------|---------|`\n'
  topUsed.forEach(u => {
    markdown += `| \`${u.table}\` | ${u.files.length} | ${u.queryCount} |\n`
  })
  markdown += '\n'

  if (unused.length > 0) {
    markdown += '### ⚠️ Ungenutzte Tabellen\n\n'
    unused.forEach(u => {
      markdown += `- \`${u.table}\`\n`
    })
    markdown += '\n'
  }

  markdown += '---\n\n'
  markdown += '*Generiert mit `npm run db:analyze`*\n'

  return markdown
}

// Hauptfunktion
async function main() {
  log.header('🔍 Supabase Datenbank-Analyse')

  // 1. Environment prüfen
  log.info('Prüfe Environment-Variablen...')
  const { url, key } = checkEnvironment()
  log.success('Environment OK')

  // 2. Supabase Client erstellen
  log.info('Verbinde mit Supabase...')
  const supabase = createSupabaseAdmin(url, key)
  log.success(`Verbunden mit ${url}`)

  // 3. Tabellen abrufen
  log.info('Lade Tabellen...')
  const tables = await getAllTables(supabase)
  log.success(`${tables.length} Tabellen gefunden`)

  // 4. Spalten abrufen
  log.info('Lade Spalten-Informationen...')
  const columns = new Map<string, ColumnInfo[]>()
  for (const table of tables) {
    const cols = await getColumns(supabase, table.table_name)
    columns.set(table.table_name, cols)
  }
  log.success('Spalten geladen')

  // 5. Foreign Keys abrufen
  log.info('Lade Foreign Keys...')
  const foreignKeys = await getForeignKeys(supabase)
  log.success(`${foreignKeys.length} Foreign Keys gefunden`)

  // 6. Indizes abrufen
  log.info('Lade Indizes...')
  const indexes = await getIndexes(supabase)
  log.success(`${indexes.length} Indizes gefunden`)

  // 7. Code-Verwendung analysieren
  log.info('Analysiere Code-Verwendung...')
  const usage = await analyzeCodeUsage(tables)
  const totalUsage = usage.reduce((sum, u) => sum + u.queryCount, 0)
  log.success(`${totalUsage} Query-Verwendungen gefunden`)

  // 8. Report generieren
  log.info('Generiere Markdown-Report...')
  const markdown = generateMarkdownReport(
    tables,
    columns,
    foreignKeys,
    indexes,
    usage
  )

  // 9. Report speichern
  const outputPath = path.join(process.cwd(), 'docs', 'DATABASE_ANALYSIS.md')
  const docsDir = path.dirname(outputPath)
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true })
  }
  fs.writeFileSync(outputPath, markdown, 'utf-8')
  log.success(`Report gespeichert: ${outputPath}`)

  log.header('✨ Analyse abgeschlossen!')
}

// Script ausführen
main().catch(error => {
  log.error(`Fehler: ${error.message}`)
  console.error(error)
  process.exit(1)
})
