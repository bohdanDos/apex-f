import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatApexCode } from '../formatter';

describe('formatApexCode', () => {
  it('formats nested blocks and operators', () => {
    const source = "public class Demo{public static void run(){if(a==b){System.debug('yes');}else{System.debug('no');}}}";
    const expected = [
      'public class Demo {',
      '  public static void run() {',
      '    if (a == b) {',
      "      System.debug('yes');",
      '    } else {',
      "      System.debug('no');",
      '    }',
      '  }',
      '}',
      '',
    ].join('\n');

    assert.equal(formatApexCode(source), expected);
  });

  it('never removes imports and sorts only adjacent import groups', () => {
    const source = 'import zeta.Type;\nimport alpha.Type;\npublic class Demo{}';
    const formatted = formatApexCode(source);

    assert.match(formatted, /^import alpha\.Type;\nimport zeta\.Type;/);
    assert.match(formatted, /public class Demo/);
  });

  it('preserves strings and comments', () => {
    const source = "public class Demo{// do not alter a==b or { here\nString value='https://example.test?a=b\\'s';}";
    const formatted = formatApexCode(source);

    assert.match(formatted, /\/\/ do not alter a==b or \{ here/);
    assert.match(formatted, /'https:\/\/example\.test\?a=b\\'s'/);
  });

  it('does not split semicolons in for loops', () => {
    const formatted = formatApexCode('for(Integer i=0;i<10;i++){System.debug(i);}');

    assert.match(formatted, /for \(Integer i = 0; i<10; i\+\+\) \{/);
    assert.match(formatted, /System\.debug\(i\);/);
  });

  it('keeps generic declarations readable and annotations on their own line', () => {
    const formatted = formatApexCode('@AuraEnabled(cacheable=true) public static List<Account> find(){return new List<Account>();}');

    assert.match(formatted, /^@AuraEnabled\(cacheable = true\)\npublic static List<Account> find\(\) \{/);
    assert.match(formatted, /return new List<Account>\(\);/);
  });

  it('keeps SOQL bind expressions intact', () => {
    const formatted = formatApexCode('List<Account> find(String name){return [SELECT Id FROM Account WHERE Name=:name];}');

    assert.match(formatted, /return \[SELECT Id FROM Account WHERE Name = :name\];/);
  });

  it('is idempotent', () => {
    const once = formatApexCode('public class Demo{static void run(){List<Integer> values=new List<Integer>{1,2};}}');
    assert.equal(formatApexCode(once), once);
  });
});
