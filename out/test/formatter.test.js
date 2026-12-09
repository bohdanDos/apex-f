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
const assert = __importStar(require("node:assert/strict"));
const node_test_1 = require("node:test");
const formatter_1 = require("../formatter");
(0, node_test_1.describe)('formatApexCode', () => {
    (0, node_test_1.it)('formats nested blocks and operators', () => {
        const source = "public class Demo{public static void run(){if(a==b){System.debug('yes');}else{System.debug('no');}}}";
        const expected = [
            'public class Demo {',
            '    public static void run() {',
            '        if (a == b) {',
            "            System.debug('yes');",
            '        } else {',
            "            System.debug('no');",
            '        }',
            '    }',
            '}',
            '',
        ].join('\n');
        assert.equal((0, formatter_1.formatApexCode)(source), expected);
    });
    (0, node_test_1.it)('never removes imports and sorts only adjacent import groups', () => {
        const source = 'import zeta.Type;\nimport alpha.Type;\npublic class Demo{}';
        const formatted = (0, formatter_1.formatApexCode)(source);
        assert.match(formatted, /^import alpha\.Type;\nimport zeta\.Type;/);
        assert.match(formatted, /public class Demo/);
    });
    (0, node_test_1.it)('preserves strings and comments', () => {
        const source = "public class Demo{// do not alter a==b or { here\nString value='https://example.test?a=b\\'s';}";
        const formatted = (0, formatter_1.formatApexCode)(source);
        assert.match(formatted, /\/\/ do not alter a==b or \{ here/);
        assert.match(formatted, /'https:\/\/example\.test\?a=b\\'s'/);
    });
    (0, node_test_1.it)('does not split semicolons in for loops', () => {
        const formatted = (0, formatter_1.formatApexCode)('for(Integer i=0;i<10;i++){System.debug(i);}');
        assert.match(formatted, /for \(Integer i = 0; i<10; i\+\+\) \{/);
        assert.match(formatted, /System\.debug\(i\);/);
    });
    (0, node_test_1.it)('keeps generic declarations readable and annotations on their own line', () => {
        const formatted = (0, formatter_1.formatApexCode)('@AuraEnabled(cacheable=true) public static List<Account> find(){return new List<Account>();}');
        assert.match(formatted, /^@AuraEnabled\(cacheable = true\)\npublic static List<Account> find\(\) \{/);
        assert.match(formatted, /return new List<Account>\(\);/);
    });
    (0, node_test_1.it)('keeps SOQL bind expressions intact', () => {
        const formatted = (0, formatter_1.formatApexCode)('List<Account> find(String name){return [SELECT Id FROM Account WHERE Name=:name];}');
        assert.match(formatted, /return \[SELECT Id FROM Account WHERE Name = :name\];/);
    });
    (0, node_test_1.it)('preserves multiline SOQL layout and separates class methods', () => {
        const source = [
            'public class Demo {',
            'private static Map<Id, Opportunity> load(Set<Id> contactIds) {',
            'Map<Id, Opportunity> result = new Map<Id, Opportunity>();',
            'for (Opportunity opp : [',
            'SELECT Id, ContactId, CreatedDate',
            'FROM Opportunity',
            'WHERE ContactId IN :contactIds',
            'ORDER BY ContactId, CreatedDate DESC',
            ']) {',
            'result.put(opp.ContactId, opp);',
            '}',
            'return result;',
            '}',
            'private static Set<Id> next(Set<Id> ids) {',
            'return ids;',
            '}',
            '}',
        ].join('\n');
        const formatted = (0, formatter_1.formatApexCode)(source);
        assert.match(formatted, /        for \(Opportunity opp : \[\n            SELECT Id, ContactId, CreatedDate\n            FROM Opportunity\n            WHERE ContactId IN :contactIds\n            ORDER BY ContactId, CreatedDate DESC\n        \]\) \{/);
        assert.match(formatted, /    }\n\n    private static Set<Id> next/);
    });
    (0, node_test_1.it)('is idempotent', () => {
        const once = (0, formatter_1.formatApexCode)('public class Demo{static void run(){List<Integer> values=new List<Integer>{1,2};}}');
        assert.equal((0, formatter_1.formatApexCode)(once), once);
    });
});
//# sourceMappingURL=formatter.test.js.map