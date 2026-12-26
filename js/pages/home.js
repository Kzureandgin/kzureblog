/** 首页：调用原版视图，保持 UI 完全一致 */
import { initCommon } from '../common.js';
import { renderHome } from '../views/home.js';

await initCommon();
const render = () => renderHome({}, '/');
render();
document.addEventListener('kz:lang', render);
