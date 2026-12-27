/** 站点说明：调用原版视图 */
import { initCommon } from '../common.js';
import { renderSiteInfo } from '../views/site-info.js';

await initCommon();
document.addEventListener('kz:lang', renderSiteInfo);
renderSiteInfo();
