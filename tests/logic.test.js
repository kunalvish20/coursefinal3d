import {test} from 'node:test';import assert from 'node:assert/strict';import{lessonState,percent}from'../src/logic.js';
const lessons=[1,2,3,4].map(n=>({id:'l'+n,position:n}));const quiz=[{id:'a2',lesson_id:'l2'}];
test('first lesson only unlocked for new student',()=>assert.deepEqual(lessonState(lessons,[],quiz,[]).map(l=>l.locked),[false,true,true,true]));
test('completing lesson 1 opens lesson 2',()=>assert.equal(lessonState(lessons,['l1'],quiz,[])[1].locked,false));
test('assessment after second video blocks third video',()=>assert.equal(lessonState(lessons,['l1','l2'],quiz,[])[2].locked,true));
test('passing assessment opens third video',()=>assert.equal(lessonState(lessons,['l1','l2'],quiz,['a2'])[2].locked,false));
test('admin can preview all lessons',()=>assert.ok(lessonState(lessons,[],quiz,[],true).every(l=>!l.locked)));
test('progress percentage handles zero',()=>{assert.equal(percent(0,0),0);assert.equal(percent(2,4),50)});
