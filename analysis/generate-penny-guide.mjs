import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const routes = [];
const navigationSource = fs.readFileSync('src/lib/navigation.ts', 'utf8');
const navigation = [...navigationSource.matchAll(/to:\s*"([^"]+)",\s*label:\s*"([^"]+)"/g)].map(m => ({to:m[1],label:m[2]}));
function componentSources(filename, seen = new Set()) {
  if (seen.has(filename)) return '';
  seen.add(filename);
  const content = fs.readFileSync(filename, 'utf8');
  const sources = [content];
  for (const match of content.matchAll(/from\s+["']([^"']+)["']/g)) {
    const spec = match[1];
    if (!spec.startsWith('@/features/') && !spec.startsWith('./') && !spec.startsWith('../')) continue;
    const base = spec.startsWith('@/') ? path.join('src', spec.slice(2)) : path.resolve(path.dirname(filename), spec);
    const target = [base + '.tsx', base + '.ts', path.join(base, 'index.tsx'), path.join(base, 'index.ts')].find(f => fs.existsSync(f));
    if (target) sources.push(componentSources(target, seen));
  }
  return sources.join('\n');
}
for (const file of fs.readdirSync('src/routes').filter(f => /^(kid|parent)(\.|\.tsx)/.test(f) && f.endsWith('.tsx'))) {
  const source = fs.readFileSync(path.join('src/routes', file), 'utf8');
  const route = source.match(/createFileRoute\(["']([^"']+)["']\)/)?.[1];
  if (!route) continue;
  const buttons = new Set();
  const links = [];
  const tree = ts.createSourceFile(file, componentSources(path.join('src/routes', file)), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const literal = node => node && ts.isStringLiteral(node) ? node.text : undefined;
  const text = children => children.map(c => ts.isJsxText(c) ? c.text.trim() : ts.isJsxExpression(c) ? literal(c.expression) || '' : ts.isJsxElement(c) ? text(c.children) : '').filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const alternatives = expression => ts.isConditionalExpression(expression) ? [literal(expression.whenTrue), literal(expression.whenFalse)].filter(Boolean) : [];
  const visit = node => {
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(tree);
      const label = text(node.children);
      if (['Button','button'].includes(tag)) for (const property of node.openingElement.attributes.properties) {
        if (ts.isJsxAttribute(property) && ['aria-label','title'].includes(property.name.getText(tree))) {
          const value = literal(property.initializer);
          if (value) buttons.add(value);
        }
      }
      let hasExpression = false;
      const findExpression = n => { if (ts.isJsxExpression(n)) hasExpression = true; if (ts.isJsxElement(n)) n.children.forEach(findExpression); };
      node.children.forEach(findExpression);
      if (['Button','button'].includes(tag) && !hasExpression && label && label.length < 80 && /[a-z]/i.test(label)) buttons.add(label);
      if (['Button','button'].includes(tag)) {
        const dynamicLabels = n => {
          if (ts.isJsxExpression(n) && n.expression) for (const value of alternatives(n.expression)) buttons.add(value);
          if (ts.isJsxElement(n)) n.children.forEach(dynamicLabels);
        };
        dynamicLabels(node);
      }
      if (tag === 'Link') {
        const to = node.openingElement.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.getText(tree) === 'to');
        if (to && literal(to.initializer)) links.push({ to: literal(to.initializer), label });
      }
    }
    if (ts.isObjectLiteralExpression(node)) {
      const get = key => node.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText(tree) === key)?.initializer;
      const label = literal(get('label'));
      const to = literal(get('to'));
      if (label && to) links.push({to,label});
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  const dockLabel = navigation.find(n => n.to === route.replace(/\/$/, ''))?.label;
  if (route === '/kid' || route === '/parent' || route === '/kid/' || route === '/parent/') links.push(...navigation.filter(n => n.to.startsWith(route.split('/').filter(Boolean)[0] === 'kid' ? '/kid' : '/parent')));
  routes.push({ path: route, title: dockLabel || source.match(/<h1[^>]*>([^<{]+)<\/h1>/)?.[1] || source.match(/title:\s*["']([^"']+)["']/)?.[1]?.replace(/\s*\|.*$/, '') || route, buttons: [...buttons], links });
}
const output = '// Generated from actual route JSX by analysis/generate-penny-guide.mjs. Dynamic labels are not inferred.\nexport const PENNY_APP_GUIDE = ' + JSON.stringify(routes, null, 2) + ' as const;\n';
fs.writeFileSync('supabase/functions/_shared/penny-app-guide.ts', output);
console.log(`Generated ${routes.length} screens from actual routes.`);
