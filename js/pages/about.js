/** 关于：调用原版视图 */
import { initCommon } from '../common.js';
import { renderAbout } from '../views/about.js';

await initCommon();
document.addEventListener('kz:lang', renderAbout);
renderAbout();
