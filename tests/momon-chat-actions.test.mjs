import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const window={}; vm.runInNewContext(fs.readFileSync(new URL('../momo/assets/momon-chat.js',import.meta.url),'utf8'),{window});
test('navigation proposal renders an allowlisted explicit action button',()=>{
 const s={chat:[],vault_locked:500000};
 window.MomonChat.decorate('Mở lịch sử', {action:'open_history'},s);
 assert.equal(s.chat[0]?.kind,'action');
 assert.match(window.MomonChat.render(s.chat[0],s),/data-persona-action="open_history"/);
 const n=s.chat.length; window.MomonChat.decorate('x',{action:'delete_account'},s);assert.equal(s.chat.length,n);
});
