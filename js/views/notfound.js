/**
 * 404 视图
 */

import { icon } from '../core/icons.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';

export function renderNotFound() {
  setMain(`
    <div class="not-found">
      <div class="not-found-code">404</div>
      <div class="not-found-icon">${icon('search', 40)}</div>
      <h1>${t('page.404.title')}</h1>
      <p>${t('notfound.desc')}</p>
      <a class="btn btn-primary" href="index.html">${icon('home', 16)}${t('action.backHome')}</a>
    </div>
  `);
}
