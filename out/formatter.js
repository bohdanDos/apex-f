"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatApexCode = formatApexCode;
const CONTROL_KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'with', 'when']);
const CONTINUATION_KEYWORDS = new Set(['else', 'catch', 'finally', 'while']);
const SPACED_OPERATORS = new Set([
    '=', '==', '!=', '===', '!==', '<=', '>=', '=>', '+', '+=', '-=', '*=', '/=', '&&', '||',
]);
function sortImportGroups(source) {
    const lines = source.replace(/\r\n?/g, '\n').split('\n');
    const importLine = /^\s*import\s+[^;]+;\s*$/;
    for (let start = 0; start < lines.length;) {
        if (!importLine.test(lines[start])) {
            start += 1;
            continue;
        }
        let end = start + 1;
        while (end < lines.length && importLine.test(lines[end])) {
            end += 1;
        }
        lines.splice(start, end - start, ...lines.slice(start, end).sort((a, b) => a.localeCompare(b)));
        start = end;
    }
    return lines.join('\n');
}
function tokenize(source) {
    const tokens = [];
    let index = 0;
    let pendingLineBreaks = 0;
    const pushToken = (kind, text) => {
        tokens.push({ kind, text, lineBreaksBefore: pendingLineBreaks });
        pendingLineBreaks = 0;
    };
    while (index < source.length) {
        const character = source[index];
        if (/\s/.test(character)) {
            if (character === '\n') {
                pendingLineBreaks += 1;
            }
            index += 1;
            continue;
        }
        if (character === "'") {
            const start = index;
            index += 1;
            while (index < source.length) {
                if (source[index] === '\\') {
                    index += Math.min(2, source.length - index);
                    continue;
                }
                if (source[index] === "'") {
                    index += 1;
                    break;
                }
                index += 1;
            }
            pushToken('string', source.slice(start, index));
            continue;
        }
        if (source.startsWith('//', index)) {
            const start = index;
            const newline = source.indexOf('\n', index);
            index = newline === -1 ? source.length : newline;
            pushToken('lineComment', source.slice(start, index).trimEnd());
            continue;
        }
        if (source.startsWith('/*', index)) {
            const start = index;
            const closing = source.indexOf('*/', index + 2);
            index = closing === -1 ? source.length : closing + 2;
            pushToken('blockComment', source.slice(start, index));
            continue;
        }
        if (/[A-Za-z0-9_$@]/.test(character)) {
            const start = index;
            index += 1;
            while (index < source.length && /[A-Za-z0-9_$]/.test(source[index])) {
                index += 1;
            }
            pushToken('word', source.slice(start, index));
            continue;
        }
        const threeCharacters = source.slice(index, index + 3);
        const twoCharacters = source.slice(index, index + 2);
        if (['===', '!==', '>>>', '<<=', '>>='].includes(threeCharacters)) {
            pushToken('operator', threeCharacters);
            index += 3;
            continue;
        }
        if (['==', '!=', '<=', '>=', '=>', '++', '--', '+=', '-=', '*=', '/=', '&&', '||', '?.', '<<', '>>'].includes(twoCharacters)) {
            pushToken('operator', twoCharacters);
            index += 2;
            continue;
        }
        pushToken('{}()[];,.:?'.includes(character) ? 'symbol' : 'operator', character);
        index += 1;
    }
    return tokens;
}
function needsSpace(previous, current) {
    if (!previous) {
        return false;
    }
    if ([')', ']', ',', ';', '.', '?.'].includes(current.text)) {
        return false;
    }
    if (['(', '[', '.', '?.', '@'].includes(previous.text)) {
        return false;
    }
    if (current.text === '(') {
        return previous.kind === 'word' && CONTROL_KEYWORDS.has(previous.text.toLowerCase());
    }
    if (current.text === '[') {
        return previous.kind === 'word' && previous.text.toLowerCase() === 'return';
    }
    if (current.text === '@' || previous.text === '!') {
        return false;
    }
    if (SPACED_OPERATORS.has(current.text) || SPACED_OPERATORS.has(previous.text)) {
        return true;
    }
    if (current.text === ':' || previous.text === ':') {
        return false;
    }
    if (current.kind === 'word' || current.kind === 'string') {
        return previous.kind === 'word'
            || previous.kind === 'string'
            || [')', ']', '>', '>>'].includes(previous.text);
    }
    return false;
}
function formatTokens(tokens) {
    const lines = [];
    let line = '';
    let indent = 0;
    let parenthesisDepth = 0;
    let multilineBracketDepth = 0;
    const bracketModes = [];
    let previous;
    const flush = () => {
        const content = line.trimEnd();
        if (content.trim()) {
            lines.push(`${'    '.repeat(indent)}${content.trimStart()}`);
        }
        line = '';
    };
    const addBlankLine = () => {
        if (lines.length > 0 && lines[lines.length - 1] !== '') {
            lines.push('');
        }
    };
    const append = (text, spaceBefore = false) => {
        if (spaceBefore && line && !line.endsWith(' ')) {
            line += ' ';
        }
        line += text;
    };
    for (let index = 0; index < tokens.length; index += 1) {
        const token = tokens[index];
        const next = tokens[index + 1];
        if (token.lineBreaksBefore > 0 && multilineBracketDepth > 0 && line.trim()) {
            flush();
        }
        if (token.kind === 'lineComment') {
            append(token.text, Boolean(line));
            flush();
            previous = undefined;
            continue;
        }
        if (token.kind === 'blockComment') {
            if (line.trim()) {
                flush();
            }
            const commentLines = token.text.split('\n');
            for (const commentLine of commentLines) {
                line = commentLine.trimEnd();
                flush();
            }
            previous = undefined;
            continue;
        }
        if (token.text === '{') {
            append('{', Boolean(line));
            flush();
            indent += 1;
            previous = token;
            continue;
        }
        if (token.text === '}') {
            if (line.trim()) {
                flush();
            }
            indent = Math.max(0, indent - 1);
            append('}');
            const continuesBlock = next?.text === ';'
                || (next?.kind === 'word' && CONTINUATION_KEYWORDS.has(next.text.toLowerCase()));
            if (!continuesBlock) {
                flush();
                if (indent === 1 && next && next.text !== '}') {
                    addBlankLine();
                }
            }
            previous = token;
            continue;
        }
        if (token.text === '(') {
            append('(', needsSpace(previous, token));
            parenthesisDepth += 1;
            previous = token;
            continue;
        }
        if (token.text === '[') {
            append('[', needsSpace(previous, token));
            const multiline = Boolean(next?.lineBreaksBefore);
            bracketModes.push(multiline);
            if (multiline) {
                flush();
                indent += 1;
                multilineBracketDepth += 1;
            }
            previous = token;
            continue;
        }
        if (token.text === ']') {
            const multiline = bracketModes.pop() ?? false;
            if (multiline) {
                if (line.trim()) {
                    flush();
                }
                indent = Math.max(0, indent - 1);
                multilineBracketDepth = Math.max(0, multilineBracketDepth - 1);
            }
            append(']');
            previous = token;
            continue;
        }
        if (token.text === ')') {
            append(')');
            parenthesisDepth = Math.max(0, parenthesisDepth - 1);
            if (parenthesisDepth === 0 && line.trimStart().startsWith('@') && next?.kind === 'word') {
                flush();
                previous = undefined;
                continue;
            }
            previous = token;
            continue;
        }
        if (token.text === ';') {
            append(';');
            if (parenthesisDepth === 0) {
                flush();
            }
            else {
                append(' ');
            }
            previous = token;
            continue;
        }
        if (token.text === ',') {
            append(',');
            append(' ');
            previous = token;
            continue;
        }
        if (token.text === ':') {
            append(':', true);
            if (bracketModes.length === 0) {
                append(' ');
            }
            previous = token;
            continue;
        }
        if (token.kind === 'word' && previous?.text === '}' && CONTINUATION_KEYWORDS.has(token.text.toLowerCase())) {
            append(token.text, true);
        }
        else {
            append(token.text, needsSpace(previous, token));
        }
        if (token.kind === 'word' && token.text.startsWith('@') && next?.kind === 'word') {
            flush();
            previous = undefined;
            continue;
        }
        previous = token;
    }
    if (line.trim()) {
        flush();
    }
    return `${lines.join('\n')}\n`;
}
/** Format Apex while keeping strings and comments byte-for-byte intact. */
function formatApexCode(source) {
    if (!source.trim()) {
        return source;
    }
    return formatTokens(tokenize(sortImportGroups(source)));
}
//# sourceMappingURL=formatter.js.map