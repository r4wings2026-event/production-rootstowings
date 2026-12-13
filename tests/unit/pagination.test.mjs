import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchAllRows } from '../../src/lib/utils/pagination.ts';
test('pagination returns more than REST row limit',async()=>{const data=Array.from({length:2505},(_,id)=>({id}));const ranges=[];const r=await fetchAllRows(async(from,to)=>{ranges.push([from,to]);return {data:data.slice(from,to+1),error:null};});assert.equal(r.data.length,2505);assert.deepEqual(ranges,[[0,999],[1000,1999],[2000,2999]]);});
test('pagination never silently returns partial data after error',async()=>{let calls=0;const r=await fetchAllRows(async()=>++calls===1?{data:[1,2],error:null}:{data:null,error:{message:'Fixture failure'}},2);assert.equal(r.data,null);assert.equal(r.error.message,'Fixture failure');});
test('pagination handles empty table',async()=>assert.deepEqual(await fetchAllRows(async()=>({data:[],error:null})),{data:[],error:null}));
