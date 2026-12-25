#!/usr/bin/env node
/**
 * 把个人空间（personal-site/data/site.json）里的内容导出成静态博客用的数据。
 * 只导出发到新博客的内容，不会修改旧站点。
 *
 * 用法：node scripts/build-content.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = path.resolve(ROOT, '..', 'personal-site', 'data', 'site.json');
const OUT = path.join(ROOT, 'assets', 'js', 'content.js');

const MODULE_META = [
  { id: 'life', name: '生活', caption: '日常、想做的事和随手记' },
  { id: 'games', name: '游戏', caption: '在另一个世界里花的时间' },
  { id: 'fitness', name: '锻炼', caption: '跑步、爬山、训练打卡' },
];

// 首页大图轮播的图片文件由 scripts/export-media.py 生成，这里只写说明。
const HERO_ALTS = [
  '山谷里的云雾与落日',
  '海边的晚霞与浪花',
  '金色山谷和山脊上的人影',
];

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const parts = dateFormatter.formatToParts(date);
  const get = (type) => (parts.find((item) => item.type === type) || {}).value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function imageId(url) {
  return path.posix.basename(String(url || '')).replace(/\.[a-z0-9]+$/i, '');
}

function imagePath(kind, file) {
  return `assets/images/${kind}/${file}`;
}

function main() {
  const source = JSON.parse(fs.readFileSync(SOURCE, 'utf8'));
  const profileSource = source.profile || {};
  const modules = source.modules && source.modules.length ? source.modules : MODULE_META;
  const moduleByName = new Map(MODULE_META.map((item) => [item.name, item]));

  const posts = (source.posts || [])
    .slice()
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      const byDate = (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
      if (byDate !== 0) return byDate;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    })
    .map((post) => {
      const title = String(post.text || '').trim();
      const moduleName = String(post.module || '生活');
      const module = moduleByName.get(moduleName);
      const images = (post.images || []).map((url, index) => {
        const id = imageId(url);
        return {
          id,
          full: imagePath('posts', `${id}.jpg`),
          thumb: imagePath('posts', `${id}-thumb.jpg`),
          alt: `${title} · 第 ${index + 1} 张照片`,
        };
      });
      const tags = [moduleName];
      if (title.includes('漫展')) tags.push('漫展');
      const dateLabel = formatDate(post.date);
      const year = dateLabel ? Number(dateLabel.slice(0, 4)) : new Date().getFullYear();
      return {
        id: post.id,
        title,
        text: title,
        date: post.date,
        dateLabel,
        year,
        month: dateLabel ? Number(dateLabel.slice(5, 7)) : 1,
        module: moduleName,
        channel: module ? module.id : 'life',
        location: post.location || '',
        pinned: Boolean(post.pinned),
        likes: Number(post.likes) || 0,
        images,
        cover: images[0] ? images[0].thumb : '',
        tags,
      };
    })
    .filter((post) => post.title);

  const gallery = [];
  posts.forEach((post) => {
    post.images.forEach((image, index) => {
      gallery.push({
        id: `${post.id}-${index + 1}`,
        imageId: image.id,
        full: image.full,
        thumb: image.thumb,
        alt: image.alt,
        postId: post.id,
        title: post.title,
        dateLabel: post.dateLabel,
        index: index + 1,
      });
    });
  });

  const counts = new Map();
  posts.forEach((post) => {
    post.tags.forEach((tag) => {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    });
  });
  const topics = [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));

  const channels = MODULE_META.map((meta) => {
    const sourceModule = modules.find((item) => item.name === meta.name);
    const postsInChannel = posts.filter((post) => post.module === meta.name);
    return {
      id: meta.id,
      name: meta.name,
      caption: (sourceModule && sourceModule.caption) || meta.caption,
      count: postsInChannel.length,
      cover: postsInChannel[0] ? postsInChannel[0].cover : '',
    };
  });

  const years = [...new Set(posts.map((post) => post.year))].sort((a, b) => b - a);
  const year = years[0] || new Date().getFullYear();
  const yearPosts = posts.filter((post) => post.year === year);
  const monthly = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    count: yearPosts.filter((post) => post.month === index + 1).length,
  }));
  const activeMonths = monthly.filter((item) => item.count > 0).length;

  const links = Array.isArray(profileSource.links) ? profileSource.links : [];
  const qqLink = links.find((item) => /qq/i.test(String(item.label || '')));
  const qq = qqLink ? String(qqLink.url || '') : '';

  const profile = {
    name: profileSource.name || '曹振宇',
    latin: profileSource.latin || 'cizory',
    headline: profileSource.headline || '学生',
    location: profileSource.location || '济南',
    avatar: 'assets/images/avatar.png',
    bio: profileSource.bio || '',
    tags: Array.isArray(profileSource.tags) ? profileSource.tags : [],
    email: profileSource.email || '',
    qq,
  };

  const heroSlides = HERO_ALTS.map((alt, index) => ({
    src: `assets/images/hero/hero-${index + 1}.jpg`,
    alt,
  }));

  const data = {
    generatedAt: new Date().toISOString(),
    site: {
      brand: "Cao's Blog",
      brandMain: "Cao's",
      brandTail: 'Blog',
      tagline: '记录，热爱与相遇。',
      description: '曹振宇的个人博客，记录生活、游戏、锻炼，以及泰安漫展的照片。',
      domain: 'caozhenyu.site',
      location: '济南',
      locationLatin: 'JINAN',
      locale: 'zh-CN',
    },
    profile,
    channels,
    posts,
    gallery,
    topics,
    hero: { slides: heroSlides },
    year: {
      year,
      posts: yearPosts.length,
      images: yearPosts.reduce((sum, post) => sum + post.images.length, 0),
      months: activeMonths,
      monthly,
    },
  };

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, `window.SITE_DATA = ${JSON.stringify(data, null, 2)};\n`, 'utf8');
  console.log(`已生成 ${OUT}`);
  console.log(`说说 ${posts.length} 篇，图片 ${gallery.length} 张，主题 ${topics.length} 个`);
  console.log(`年度：${year}，图片 ${data.year.images} 张，活跃月份 ${activeMonths} 个`);
  const missing = [];
  heroSlides.forEach((slide) => {
    if (!fs.existsSync(path.join(ROOT, slide.src))) missing.push(slide.src);
  });
  if (missing.length) {
    console.warn('注意：以下 hero 图片尚未生成，请运行 scripts/export-media.py：');
    missing.forEach((item) => console.warn('  ' + item));
  }
}

main();
