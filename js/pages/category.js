/** 分类详情：按 ?name= 调用原版视图 */
import { initCommon } from '../common.js';
import { renderCategory } from '../views/category.js';

await initCommon();
const query = new URLSearchParams(location.search);
const render = () => renderCategory({ name: query.get('name') || '' });
render();
document.addEventListener('kz:lang', render);
