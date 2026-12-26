/** 网站收藏：调用原版视图 */
import { initCommon } from '../common.js';
import { renderBookmarks } from '../views/bookmarks.js';

await initCommon();
document.addEventListener('kz:lang', renderBookmarks);
renderBookmarks();
