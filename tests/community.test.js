import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const migration=fs.readFileSync(new URL('../supabase/migrations/202612180005_public_community.sql',import.meta.url),'utf8');
const src=fs.readFileSync(new URL('../src/features/community/Community.jsx',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
test('public /community route and embedded learner community both exist',()=>{
 assert.match(app,/path="\/community" element=\{<CommunityV2/);
 assert.match(app,/path="community" element=\{<CommunityV2 user=\{user\}/);
});
test('anonymous preview RPC is hard-limited to two posts',()=>{
 assert.match(migration,/function public\.community_preview\(\)/);
 assert.match(migration,/order by p\.created_at desc,p\.id desc\s+limit 2;/);
 assert.match(migration,/grant execute on function public\.community_preview\(\) to anon,authenticated;/);
});
test('paid enrollment required for full community, not login alone',()=>{
 assert.match(migration,/join public\.courses c on c\.id=e\.course_id/);
 assert.match(migration,/e\.user_id=auth\.uid\(\) and c\.price>0/);
 assert.match(migration,/posts_read on public\.posts for select to authenticated\s+using\(public\.has_community_access\(\)\)/);
});
test('posts and comments require paid membership to write',()=>{
 assert.match(migration,/user_id=auth\.uid\(\) and public\.has_community_access\(\)/);
 assert.match(migration,/post_id is not null and public\.has_community_access\(\)/);
});
test('private uploads limited to images and 5MB',()=>{
 assert.match(migration,/community-images','community-images',false,5242880/);
 assert.match(migration,/image\/jpeg','image\/png','image\/webp/);
 assert.match(src,/MAX_BYTES=5\*1024\*1024/);
 assert.match(migration,/storage\.foldername\(name\)/);
});
test('post images use signed URLs, never public bucket URLs',()=>{
 assert.match(src,/createSignedUrl\(post\.image_path,900\)/);
 assert.doesNotMatch(src,/getPublicUrl\(/);
 assert.match(migration,/exists\(select 1 from public\.posts p where p\.image_path=name\)/);
});
test('community input only supports text and image, no audio or video',()=>{
 assert.match(src,/type="file" accept="image\/jpeg,image\/png,image\/webp"/);
 assert.doesNotMatch(src,/accept="video/);
 assert.doesNotMatch(src,/accept="audio/);
});
