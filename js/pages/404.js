/** 404 页面：调用原版视图 */
import { initCommon } from '../common.js';
import { renderNotFound } from '../views/notfound.js';

await initCommon();
document.addEventListener('kz:lang', renderNotFound);
renderNotFound();
