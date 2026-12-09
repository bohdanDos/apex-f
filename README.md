# Apex F — Format Apex Code Instantly 🧼⚡

**Apex F** is a fast, opinionated Apex code formatter for Visual Studio Code, designed to keep your code clean, readable, and consistent — all at the press of a shortcut.

---

## ✨ Features

- 🔨 Format Apex code with the standard **Format Document** action or `Cmd+Option+F` / `Ctrl+Alt+F`
- 🎯 Auto-indents with four spaces per nesting level
- 🔎 Preserves readable multiline SOQL query layouts
- 🧠 Smart block expansion (`if (...) { ... }` → multiline)
- 🎯 Consistent whitespace around `=`, `+`, `:` (with context-aware exceptions)
- 🧩 Preserves string literals and comments while formatting surrounding code
- 💡 Special formatting for:
  - `if / else if / else`
  - `try / catch / finally`
  - `for / while / do`
  - annotations like `@future`, `@isTest`, etc.
- 🧹 Cleans up unnecessary blank lines, trailing spaces, and inline chaos
- 📑 Formats inline lists:  
  `new List<Account> { a, b, c }` → nicely aligned and readable

---

## 🚀 Usage

1. Open any `.cls` file (or Apex content).
2. Run **Format Document** from the Command Palette, or press the shortcut:
   - `Cmd + Option + F` (Mac)
   - `Ctrl + Alt + F` (Windows/Linux)
3. Done. Your code is clean, honored, and respected.

---

## 📸 Preview

_coming soon_ – animated formatting preview

---

## ⚙️ Requirements

- VS Code 1.100+
- Salesforce Apex language support (usually comes with Salesforce Extension Pack)

---

## 🧪 Extension Settings

No additional settings are required. To format automatically on save, select Apex F as
the formatter for Apex and enable `editor.formatOnSave` in VS Code.

---

## 🚧 Known Issues

- Apex F is intentionally conservative around SOQL bind expressions and generic types.
- Very complex or incomplete Apex syntax may require a second look after formatting.

---

## 📝 Release Notes

See [CHANGELOG.md](./CHANGELOG.md) for full history.

---

## 💙 Inspired by

- Prettier (for the experience)
- Salesforce CLI devs who’ve seen too much ugly code
- Developers who hit `F` to pay respect to bad indentation

---

**Enjoy using Apex F — because you deserve a clean class.**
