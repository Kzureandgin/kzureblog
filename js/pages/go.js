/** 外链跳转确认：调用原版视图 */
import { initCommon } from '../common.js';
import { renderRedirect } from '../views/redirect.js';

await initCommon();
document.addEventListener('kz:lang', renderRedirect);
renderRedirect();
