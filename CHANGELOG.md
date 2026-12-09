# Change Log

All notable changes to the "apex-f" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [Unreleased]

### Added
- Standard VS Code document-formatting provider, including Format on Save support.
- Unit coverage for nested blocks, imports, strings, comments, loops, annotations, and idempotency.

### Fixed
- Imports are preserved instead of being removed during formatting.
- Strings and comments are tokenized before whitespace and brace formatting.
- Existing multiline SOQL queries keep their line breaks and nested indentation.
- Class methods remain separated by a blank line and use four-space indentation.
- Enhanced `for` loop colons are spaced without changing SOQL bind variables.
- The success notification now appears only after an edit has been applied.
- Formatting is limited to Apex documents.

## [0.1.0] - 2025-05-26
### Added
- Initial release of Apex F — a lightweight Apex code formatter for VS Code.
- Shortcut integration (`Cmd+Option+F` / `Ctrl+Alt+F`) for instant code formatting.
- Automatic indentation based on nesting level.
- Smart brace alignment and block expansion (e.g., `if (...) { ... }` → multiline).
- Clean handling of control flow constructs: `if`, `else`, `for`, `while`, `do`, `try/catch/finally`.
- Whitespace normalization around operators (`=`, `+`, `:`), excluding safe cases (e.g., `i++`, `https:`).
- Block separation between class members and methods.
- Special handling of annotations (e.g., `@future` formatting).
- Preservation of string literals (e.g., `String json = '{...}';`) without formatting.
- Inline list formatting (e.g., `new List<Account> { ... }` → expanded form).

### Fixed
- Prevented formatting inside `for (...)` clauses to avoid line breaks and operator corruption.
- Resolved unwanted line breaks in multi-level control structures.
