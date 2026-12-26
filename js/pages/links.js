/** 友情链接：调用原版视图 */
import { initCommon } from '../common.js';
import { renderLinks } from '../views/links.js';

await initCommon();
document.addEventListener('kz:lang', renderLinks);
renderLinks();
