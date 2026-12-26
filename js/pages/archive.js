/** 归档页：调用原版视图 */
import { initCommon } from '../common.js';
import { renderArchive } from '../views/archive.js';

await initCommon();
document.addEventListener('kz:lang', renderArchive);
renderArchive();
