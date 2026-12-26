/** 组合详情：按 ?name= 调用原版视图 */
import { initCommon } from '../common.js';
import { renderGroup } from '../views/group.js';

await initCommon();
const query = new URLSearchParams(location.search);
const render = () => renderGroup({ name: query.get('name') || '' });
render();
document.addEventListener('kz:lang', render);
