"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const formatter_1 = require("./formatter");
const apexSelector = [
    { language: 'apex', scheme: 'file' },
    { language: 'apex', scheme: 'untitled' },
];
function fullDocumentRange(document) {
    return new vscode.Range(document.positionAt(0), document.positionAt(document.getText().length));
}
function activate(context) {
    const formatter = vscode.languages.registerDocumentFormattingEditProvider(apexSelector, {
        provideDocumentFormattingEdits(document) {
            const source = document.getText();
            const formatted = (0, formatter_1.formatApexCode)(source);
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
        const formatted = (0, formatter_1.formatApexCode)(source);
        if (source === formatted) {
            await vscode.window.showInformationMessage('Apex F: already formatted.');
            return;
        }
        const applied = await editor.edit(editBuilder => {
            editBuilder.replace(fullDocumentRange(editor.document), formatted);
        });
        if (applied) {
            await vscode.window.showInformationMessage('🫡 Formatted with Apex F!');
        }
        else {
            await vscode.window.showErrorMessage('Apex F could not apply the formatting edit.');
        }
    });
    context.subscriptions.push(formatter, command);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map