/** 留言板：调用原版视图与交互 */
import { initCommon } from '../common.js';
import { renderGuestbook } from '../views/guestbook.js';

await initCommon();
document.addEventListener('kz:lang', renderGuestbook);
renderGuestbook();
