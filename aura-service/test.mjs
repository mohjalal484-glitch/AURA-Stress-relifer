import assert from 'node:assert/strict';
import {prepareInput, extractReply} from './server.mjs';
const payload=prepareInput({language:'ml-IN',messages:[{role:'user',content:'എനിക്ക് വിഷമമാണ്'}]});
assert.match(payload.instructions,/Malayalam/);
assert.equal(payload.store,false);
assert.throws(()=>prepareInput({language:'ml-IN',messages:[{role:'system',content:'test'}]}));
assert.equal(extractReply({output:[{type:'message',content:[{type:'output_text',text:'Hello'}]}]}),'Hello');
console.log('Service tests passed');
