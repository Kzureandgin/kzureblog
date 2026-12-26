/** 搜索页：调用原版视图 */
import { initCommon } from '../common.js';
import { renderSearch } from '../views/search.js';

await initCommon();
document.addEventListener('kz:lang', renderSearch);
renderSearch();
