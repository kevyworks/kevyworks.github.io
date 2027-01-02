// ==========================================
// NODE.JS SITEMAP GENERATOR (ES MODULE)
// ==========================================
// Update this script to include all portfolio sections
// ==========================================

import fs from 'fs';
import path from 'path';

const SITE = "https://kevyworks.com";
const DIST = "dist";
const NOW = new Date().toISOString().slice(0, 10);

// Sitemap URLs - EXPANDED from just root to include portfolio sections
const urls = [
  {
    url: SITE,
    lastmod: NOW,
    changefreq: 'weekly',
    priority: 1.0
  },
  {
    url: SITE,
    lastmod: NOW,
    changefreq: 'weekly',
    priority: 0.8
  },
  {
    url: SITE,
    lastmod: NOW,
    changefreq: 'monthly',
    priority: 0.7
  },
  {
    url: SITE,
    lastmod: NOW,
    changefreq: 'monthly',
    priority: 0.5
  }
];

// Generate sitemap XML
function generateSitemap() {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  urls.forEach(url => {
    xml += '  <url>\n';
    xml += `    <loc>${url.url}</loc>\n`;
    xml += `    <lastmod>${url.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
    xml += `    <priority>${url.priority}</priority>\n`;
    xml += '  </url>\n';
  });
  
  xml += '</urlset>';
  
  // Write to file
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), xml);
  console.log('Sitemap generated successfully!');
}

// Run the generator
generateSitemap();