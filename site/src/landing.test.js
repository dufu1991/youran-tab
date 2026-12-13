import { expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import zhCN from './locales/zh-CN.js';

const html = readFileSync(join(import.meta.dir, '../index.html'), 'utf8');
const locales = join(import.meta.dir, 'locales');

test('官网所有语言都覆盖页面文案', async () => {
    const keys = Object.keys(zhCN).sort();
    const pageKeys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(match => match[1]);
    expect(pageKeys.filter(key => !zhCN[key])).toEqual([]);
    for (const file of readdirSync(locales).filter(name => name.endsWith('.js'))) {
        const { default: messages } = await import(join(locales, file));
        expect(Object.keys(messages).sort(), file).toEqual(keys);
    }
});

test('首次加载只请求默认主题截图，其他主题均有对应截图和说明', () => {
    const themes = [...html.matchAll(/data-hero-tab="([^"]+)"/g)].map(match => match[1]);
    const descriptions = [...html.matchAll(/data-hero-desc[^>]+data-i18n="themes\.([^.]+)\.desc"/g)];
    expect(descriptions.map(match => match[1])).toEqual(themes);
    expect([...html.matchAll(/src="\/screenshots\/(\w+)\.webp"/g)].map(match => match[1])).toEqual([themes[0]]);
    for (const theme of themes) {
        expect(existsSync(join(import.meta.dir, '../public/screenshots', theme + '.webp')), theme).toBe(true);
    }
});
