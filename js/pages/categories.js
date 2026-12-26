/** 分类总览：调用原版视图 */
import { initCommon } from '../common.js';
import { renderCategories } from '../views/categories.js';

await initCommon();
document.addEventListener('kz:lang', renderCategories);
renderCategories();
