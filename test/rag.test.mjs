import test from 'node:test';
import assert from 'node:assert/strict';
import {index,messages} from '../site/rag.mjs';
import {handbook} from '../site/handbook.mjs';
const search = index(handbook);
test('refund and warranty each rank their corresponding excerpt first',()=>{
 assert.equal(search('How long do refunds take?')[0].id,'H1');
 assert.equal(search('What does the warranty cover?')[0].id,'H3');
});
test('unrelated and empty queries produce no excerpts',()=>{
 assert.deepEqual(search('Neptune astronomy'),[]);
 assert.deepEqual(search(''),[]);
});
test('the prompt contains the supplied evidence and question',()=>{
 const prompt = messages('Warranty?', search('warranty'));
 assert.match(prompt[1].content,/\[H3\]/);
 assert.match(prompt[1].content,/Pregunta: Warranty\?/);
 assert.doesNotMatch(prompt[1].content,/\[H1\]/);
});
