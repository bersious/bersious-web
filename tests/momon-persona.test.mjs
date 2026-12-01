import test from 'node:test';
import assert from 'node:assert/strict';
import {validateRequestBody, validateModelOutput, buildSystemPrompt, PERSONAS} from '../lib/momon-policy.mjs';
const request = (extra={}) => validateRequestBody({text:'Mở lịch sử giúp tôi',context:{persona:'con_vit',persona_name:'Vịt Vàng',wallet_allowance:200000,vault_locked:500000,daily_cap:200000,history:[{amount:35000,payee:'Quán cơm',dir:'out',category:'food',ts:'2026-12-01T12:00:00+07:00'}],pending_offer:{requested:100000,approved:50000,done:false}},...extra}).value;
const output=(extra={})=>({text:'Để tớ mở lịch sử cho bạn xem nhé.',mood:'happy',decision:'none',requested_amount:0,approved_amount:0,isScam:false,show_balance:false,risk_reasons:[],...extra});
test('actions are allowlisted and disabled on proactive or scam turns',()=>{
 assert.deepEqual(validateModelOutput(output({action:'open_history'}),request()).action,'open_history');
 assert.equal(validateModelOutput(output({action:'transfer_all'}),request()),null);
 assert.equal(validateModelOutput(output({action:'open_vault'}),request({event:'checkin'})).action,'none');
 assert.equal(validateModelOutput(output({action:'open_vault',isScam:true}),request()).action,'none');
});
test('each persona has explicit speech and behavior rules',()=>{
 for(const persona of Object.keys(PERSONAS)){
  const prompt=buildSystemPrompt(request({context:{persona}}));
  assert.match(prompt,/Xưng hô:/); assert.match(prompt,/KHẢ NĂNG THAO TÁC/);
 }
});
test('model sees structured transactions and pending negotiation, not empty chat rows',()=>{
 const v=request(); assert.equal(v.context.history[0].payee,'Quán cơm'); assert.equal(v.context.history[0].amount,35000);
 assert.equal(v.context.pending_offer.approved,50000);
 const prompt=buildSystemPrompt(v); assert.match(prompt,/Quán cơm/); assert.match(prompt,/50000/);
});
