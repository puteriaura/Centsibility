import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

function files(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(item => item.isDirectory() ? files(path.join(dir,item.name)) : /\.[tj]sx?$/.test(item.name) ? [path.join(dir,item.name)] : []); }
export function audit(source,file='fixture.tsx') {
  const root=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  const setters=new Set();
  function collect(node) {
    if(ts.isVariableDeclaration(node) && ts.isArrayBindingPattern(node.name) && node.initializer && ts.isCallExpression(node.initializer) && /(^|\.)useState$/.test(node.initializer.expression.getText(root))) {
      const name=node.name.elements[1]?.name; if(name) setters.add(name.getText(root));
    }
    ts.forEachChild(node,collect);
  }
  collect(root);
  const updaters=[];
  function visit(node) {
    if(ts.isCallExpression(node) && setters.has(node.expression.getText(root))) {
      const callback=node.arguments[0];
      if(callback && (ts.isArrowFunction(callback)||ts.isFunctionExpression(callback))) {
        const calls=[]; const effects=[];
        function inspect(child) {
          if(ts.isCallExpression(child)) {
            const name=child.expression.getText(root); calls.push(name);
            if(setters.has(name)||/^(set[A-Z]|submitPin\b|navigate\b|fetch\b|.*\.(setItem|removeItem|push|splice|send|mutate|play|log|warn|error)\b)|\b(setTimeout|setInterval|edge[A-Z])/.test(name)) effects.push(name);
          }
          ts.forEachChild(child,inspect);
        }
        inspect(callback.body);
        updaters.push({file,line:root.getLineAndCharacterOfPosition(node.getStart(root)).line+1,setter:node.expression.getText(root),calls,effects});
      }
    }
    ts.forEachChild(node,visit);
  }
  visit(root);return updaters;
}
if(process.argv[1]?.endsWith('audit-state-updaters.mjs')) {
  const updaters=files('src').flatMap(file=>audit(fs.readFileSync(file,'utf8'),file.replaceAll('\\','/')));
  fs.writeFileSync('analysis/state-updater-audit.json',JSON.stringify({label:'CONFIRMED',scope:'AST scan plus manual review required for helper calls; source only',updaters},null,2));
  console.log(JSON.stringify(updaters.filter(row=>row.calls.length),null,2));
  console.log(`${updaters.length} functional updaters; ${updaters.filter(row=>row.effects.length).length} candidates`);
}
