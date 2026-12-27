/** 文章详情：调用原版视图，由 JS 渲染 Markdown 正文 */
import { initCommon, seoPost, store } from '../common.js';
import { renderPost } from '../views/post.js';
import { bindWallpaperGallery } from '../ui/wallpapers.js';
import { bindStarDelta } from '../ui/star-delta.js';

await initCommon();
const query = new URLSearchParams(location.search);
const render = async () => {
  const id = query.get('id') || '';
  await renderPost({ id });
  const post = id ? store.getPost(id) : null;
  if (post) seoPost(post);
  bindWallpaperGallery();
  bindStarDelta();
  document.dispatchEvent(new CustomEvent('kz:post-rendered', { detail: { id } }));
};
await render();
document.addEventListener('kz:lang', render);
