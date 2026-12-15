'use strict';
const fs = require('node:fs');
const path = require('node:path');

module.exports = function buildLabShell() {
  const marker = '<!-- TRANSFORMER_FIELD_SOURCE -->';
  const template = fs.readFileSync(path.join(__dirname, 'lab-shell.html'), 'utf8');
  const [before, after, ...extra] = template.split(marker);
  if (after === undefined || extra.length) {
    throw new Error('Exactly one transformer field source marker is required in lab-shell.html');
  }
  const viewer = fs.readFileSync(path.join(__dirname, 'transformator/pole-transformatoru-live.html'), 'utf8');
  const embedded = JSON.stringify(viewer).replace(/</g, '\\u003c');
  fs.writeFileSync(path.join(__dirname, 'interaktivni-elektricke-stroje.html'), before + embedded + after);
};
