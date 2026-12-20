import test from 'node:test';
import assert from 'node:assert/strict';
import {cliThemeXml} from '../web/codex-adapter.mjs';
test('exports a plist with XML-safe title and static syntax scopes', () => {
  const xml=cliThemeXml('Aurora <&>', ['#080617','#443388','#66FFBB','#AABBFF']);
  assert.match(xml, /Aurora &lt;&amp;&gt;/);
  assert.match(xml, /<key>scope<\/key><string>keyword<\/string>/);
  assert.match(xml, /<key>foreground<\/key><string>#F1F0FF<\/string>/);
  const light=cliThemeXml('Light',['#FAFAFA','#CCAACC','#220000','#004400']);
  assert.match(light, /#101020/);
});
test('refuses arbitrary strings as colors and unsupported XML control characters', () => {
  assert.throws(()=>cliThemeXml('Aurora',['url(x)','#FFFFFF','#FFFFFF','#FFFFFF']));
  assert.throws(()=>cliThemeXml('Aurora\u0000',['#FFFFFF','#FFFFFF','#FFFFFF','#FFFFFF']));
});
