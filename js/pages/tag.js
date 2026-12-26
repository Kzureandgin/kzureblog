/** 标签详情：按 ?name= 调用原版视图 */
import { initCommon } from '../common.js';
import { renderTag } from '../views/tag.js';

await initCommon();
const query = new URLSearchParams(location.search);
const render = () => renderTag({ name: query.get('name') || '' });
render();
document.addEventListener('kz:lang', render);
