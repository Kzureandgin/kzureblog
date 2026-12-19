/**
 * 设备档位识别
 * 按视口宽度划分 5 档：手表 / 手机 / 折叠屏 / 平板 / 电脑。
 * 结果写入 <html data-device="...">，CSS 据此适配。
 * 开发者可在控制台强制指定档位预览效果，普通用户无界面入口。
 */

import { debounce } from './utils.js';

export const DEVICE_TIERS = [
  // Apple Watch 真实 CSS 视口 162~211px，老款手表/窄屏可穿戴 ≤240px
  { name: 'watch', label: '手表 / Apple Watch', max: 240 },
  { name: 'phone', label: '手机', max: 599 },
  { name: 'fold', label: '折叠屏', max: 899 },
  { name: 'tablet', label: '平板', max: 1199 },
  { name: 'desktop', label: '电脑', max: Infinity }
];

let forced = null;

function detect() {
  const width = window.innerWidth;
  const tier = DEVICE_TIERS.find((t) => width <= t.max) || DEVICE_TIERS[DEVICE_TIERS.length - 1];
  return tier.name;
}

function current() {
  return document.documentElement.getAttribute('data-device') || 'desktop';
}

function apply() {
  const name = forced || detect();
  document.documentElement.setAttribute('data-device', name);
  if (forced) {
    document.documentElement.setAttribute('data-device-forced', 'true');
  } else {
    document.documentElement.removeAttribute('data-device-forced');
  }
  return name;
}

/** 初始化设备识别，监听窗口尺寸变化 */
export function initDevice() {
  apply();
  window.addEventListener('resize', debounce(() => {
    if (!forced) apply();
  }, 120));
  window.addEventListener('orientationchange', () => {
    if (!forced) setTimeout(apply, 200);
  });
}

/** 强制指定档位（仅开发者控制台调用） */
export function forceDevice(name) {
  if (!DEVICE_TIERS.some((t) => t.name === name)) {
    console.warn(`[device] 未知档位：${name}。可选：${DEVICE_TIERS.map((t) => t.name).join(', ')}`);
    return current();
  }
  forced = name;
  return apply();
}

/** 取消强制，恢复真实设备识别 */
export function clearDevice() {
  forced = null;
  return apply();
}

/** 暴露给控制台的开发者接口 */
export function exposeDevAPI(api) {
  window.__kz = Object.assign(window.__kz || {}, {
    device: {
      list: () => DEVICE_TIERS.map((t) => `${t.name} (${t.label}) ≤ ${t.max === Infinity ? '∞' : t.max + 'px'}`),
      get: current,
      force: forceDevice,
      clear: clearDevice
    },
    theme: api.theme,
    confirm: api.confirm
  });
  window.__forceDevice = forceDevice;
  window.__clearDevice = clearDevice;
  console.info(
    '%c[Kzure Lab] 开发者接口已就绪',
    'color:#c2410c;font-weight:bold',
    '\n__kz.device.list() 查看档位 · __forceDevice("phone") 强制预览 · __clearDevice() 恢复'
  );
}
