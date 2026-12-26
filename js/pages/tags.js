/** 标签总览：调用原版视图 */
import { initCommon } from '../common.js';
import { renderTags } from '../views/tags.js';

await initCommon();
document.addEventListener('kz:lang', renderTags);
renderTags();
