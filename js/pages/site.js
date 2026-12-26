/** 站点详情：按 ?source=&id= 调用原版视图 */
import { initCommon } from '../common.js';
import { renderSiteDetail } from '../views/site-detail.js';

await initCommon();
const query = new URLSearchParams(location.search);
const render = () => renderSiteDetail({ source: query.get('source') || '', id: query.get('id') || '' });
render();
document.addEventListener('kz:lang', render);
