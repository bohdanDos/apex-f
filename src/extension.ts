import * as vscode from 'vscode';

import { formatApexCode } from './formatter';

const apexSelector: vscode.DocumentSelector = [
  { language: 'apex', scheme: 'file' },
  { language: 'apex', scheme: 'untitled' },
];

function fullDocumentRange(document: vscode.TextDocument): vscode.Range {
  return new vscode.Range(document.positionAt(0), document.positionAt(document.getText().length));
}

export function activate(context: vscode.ExtensionContext): void {
  const formatter = vscode.languages.registerDocumentFormattingEditProvider(apexSelector, {
    provideDocumentFormattingEdits(document) {
      const source = document.getText();
      const formatted = formatApexCode(source);

      return source === formatted
        ? []
        : [vscode.TextEdit.replace(fullDocumentRange(document), formatted)];
    },
  });

  const command = vscode.commands.registerCommand('apexF.formatDocument', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      await vscode.window.showInformationMessage('Apex F: no active editor.');
      return;
    }

    if (editor.document.languageId !== 'apex') {
      await vscode.window.showWarningMessage('Apex F only formats Apex documents.');
      return;
    }

    const source = editor.document.getText();
    const formatted = formatApexCode(source);
    if (source === formatted) {
      await vscode.window.showInformationMessage('Apex F: already formatted.');
      return;
    }

    const applied = await editor.edit(editBuilder => {
      editBuilder.replace(fullDocumentRange(editor.document), formatted);
    });

    if (applied) {
      await vscode.window.showInformationMessage('🫡 Formatted with Apex F!');
    } else {
      await vscode.window.showErrorMessage('Apex F could not apply the formatting edit.');
    }
  });

  context.subscriptions.push(formatter, command);
}

export function deactivate(): void {}
