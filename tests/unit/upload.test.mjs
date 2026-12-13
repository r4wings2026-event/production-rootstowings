import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { inspectUploadImage, parseUploadMetadata, MAX_IMAGE_BYTES } from '../../src/lib/utils/upload-image.ts';
test('upload accepts a genuinely decodable PNG',async()=>{const image=await sharp({create:{width:8,height:8,channels:3,background:'white'}}).png().toBuffer();assert.equal((await inspectUploadImage(image,'image/png')).format,'png');});
test('upload rejects fake JPEG bytes',async()=>assert.rejects(inspectUploadImage(Buffer.from('not an image'),'image/jpeg')));
test('upload rejects SVG hidden behind JPEG MIME',async()=>assert.rejects(inspectUploadImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2"/></svg>'),'image/jpeg')));
test('upload rejects empty file',async()=>assert.rejects(inspectUploadImage(Buffer.alloc(0),'image/png')));
test('upload rejects oversized file',async()=>assert.rejects(inspectUploadImage(Buffer.alloc(MAX_IMAGE_BYTES+1),'image/png')));
test('upload rejects unsupported MIME',async()=>assert.rejects(inspectUploadImage(Buffer.from('data'),'text/html')));

test('upload metadata accepts every purpose used by existing admin editors',()=>{
  for (const purpose of ['gallery','event','cover','cms','testimonial','settings','category','instagram']) {
    const form = new FormData(); form.set('purpose', purpose);
    assert.equal(parseUploadMetadata(form).purpose, purpose);
  }
});
test('upload metadata rejects path-traversal eventId and categoryId and unknown purpose',()=>{
  const makeForm=(entries)=>{const f=new FormData();for(const [k,v] of Object.entries(entries))f.set(k,v);return f;};
  assert.throws(()=>parseUploadMetadata(makeForm({purpose:'cover',eventId:'../../brand/logo'})),/Invalid event identifier/);
  assert.throws(()=>parseUploadMetadata(makeForm({purpose:'gallery',categoryId:'../other'})),/Invalid category identifier/);
  assert.throws(()=>parseUploadMetadata(makeForm({purpose:'../../etc'})),/Invalid upload purpose/);
  const ok=parseUploadMetadata(makeForm({purpose:'event',eventId:'30000000-0000-4000-8000-000000000001',caption:'  Warm gathering  ',isPublished:'true'}));
  assert.equal(ok.eventId,'30000000-0000-4000-8000-000000000001');
  assert.equal(ok.caption,'Warm gathering');
  assert.equal(ok.isPublished,true);
});
