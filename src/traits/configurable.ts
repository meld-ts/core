import { cloneObject } from '../base';

/**
 * 可配置对象的操作接口，由 {@link configurable} 工厂创建。
 *
 * 数据分两层：presets（初始化时传入的预设值）与 users（`set` /
 * `setAll` 写入的覆盖值）。读取时 users 优先于 presets；`reset` 清空
 * users 后回落到预设值。
 */
export type Configurable<T extends object> = {
  /**
   * 读取配置值，优先级：用户设置 > 预设值
   *
   * 返回的是内部引用（未拷贝），嵌套对象与内部 presets/users 共享——
   * 修改返回值的嵌套属性会污染内部状态。若需隔离请使用 {@link getAll}。
   */
  get<K extends keyof T>(key: K): T[K];
  /**
   * 设置单个配置值（写入用户空间）
   */
  set<K extends keyof T>(key: K, value: T[K]): void;
  /**
   * 检查 key 是否存在于配置中（users 或 presets 任一）。
   *
   * 若 key 在 presets 中有默认值，即使从未被 `set`，`has` 也返回 `true`。
   * 若需区分"用户设了 undefined"和"从未设置"，结合 `get(key)` 判断。
   */
  has<K extends keyof T>(key: K): boolean;
  /**
   * 获取合并后的完整配置：{ ...presets, ...users }
   *
   * 返回深拷贝（`cloneObject`），修改返回值不会污染内部 presets/users。
   */
  getAll(): T;
  /**
   * 批量设置配置值（写入用户空间）
   */
  setAll(data: Partial<T>): void;
  /**
   * 重置用户设置，回退到预设值
   */
  reset(): void;
};

/**
 * 创建可配置对象
 *
 * 内部维护两层数据：
 * - presets：初始化时传入的预设值（克隆后存储，避免引用污染）
 * - users：用户写入的覆盖值
 *
 * get 时优先返回 users 中的值，users 中无对应 key 则返回 presets 值。
 *
 * **混入语义**：方法不依赖 `this`，可通过 `implTraits` 安全混入 class——但存储
 * 是每次 `configurable()` 调用的闭包，同一份 trait 混入的所有实例共享同一份
 * 配置。需要实例级独立配置时用组合（每个实例自行调用一次 `configurable()`）。
 *
 * @param presets 预设配置对象
 * @returns Configurable 实例
 *
 * @example
 * ```ts
 * const cfg = configurable({ timeout: 3000, retries: 3, debug: false });
 *
 * cfg.get('timeout'); // 3000（来自 presets）
 * cfg.set('timeout', 5000);
 * cfg.get('timeout'); // 5000（来自 users）
 *
 * cfg.getAll(); // { timeout: 5000, retries: 3, debug: false }
 *
 * cfg.reset();
 * cfg.get('timeout'); // 3000（回退到 presets）
 * ```
 */
export const configurable = <T extends object>(presets: T): Configurable<T> => {
  const _presets = cloneObject(presets);
  const users: Partial<T> = {};

  return {
    get: <K extends keyof T>(key: K): T[K] =>
      Object.hasOwn(users, key) ? (users[key] as T[K]) : _presets[key],

    has: <K extends keyof T>(key: K): boolean =>
      Object.hasOwn(users, key) || Object.hasOwn(_presets, key as PropertyKey),

    set: <K extends keyof T>(key: K, value: T[K]): void => {
      users[key] = value;
    },

    getAll: (): T => cloneObject({ ..._presets, ...users }) as T,

    setAll: (data: Partial<T>): void => {
      Object.assign(users, data);
    },

    reset: (): void => {
      for (const key of Object.keys(users) as (keyof T)[]) {
        delete users[key];
      }
    },
  };
};
