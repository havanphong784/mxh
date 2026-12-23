import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";

const problems = [];
const isTest = (path) =>
  /\.(test|integration|fixtures)\.tsx?$/.test(path) || path.startsWith("testing/");

function checkBoundary(workspace, from, to) {
  const [layer, feature] = from.split("/");
  const [target, owner] = to.split("/");
  const fail = (reason) => problems.push(`${workspace}/src/${from} -> ${to}: ${reason}`);
  if (target === "..") return fail("Import outside workspace source");
  if (isTest(to)) fail("Production imports test code");
  if (workspace === "frontend") {
    if (layer === "shared" && target !== "shared")
      fail("Shared code cannot depend on features or app");
    if (layer === "features" && !["features", "shared"].includes(target))
      fail("Feature imports app");
    return;
  }
  if (
    ["common", "config", "prisma", "infrastructure"].includes(layer) &&
    ["app", "modules"].includes(target)
  ) {
    fail("Infrastructure cannot depend on business modules");
  }
  if (layer === "modules" && ["app", "scripts", "index.ts"].includes(target))
    fail("Module imports bootstrap code");
  if (
    to.endsWith(".repository.ts") &&
    (layer !== "modules" || feature !== owner || from.endsWith(".controller.ts"))
  ) {
    fail("Repository is private to its module and cannot be used by controllers");
  }
  if (target === "prisma" && layer === "modules" && !from.endsWith(".repository.ts"))
    fail("Use a repository for database access");
}

function checkCycles(workspace, graph) {
  const path = [];
  const visited = new Set();
  function visit(file) {
    const start = path.indexOf(file);
    if (start !== -1) {
      problems.push(`${workspace} import cycle: ${[...path.slice(start), file].join(" -> ")}`);
      return;
    }
    if (visited.has(file)) return;
    visited.add(file);
    path.push(file);
    for (const target of graph.get(file) ?? []) visit(target);
    path.pop();
  }
  for (const file of graph.keys()) visit(file);
}

for (const workspace of ["backend", "frontend"]) {
  const root = resolve(workspace, "src");
  const require = createRequire(resolve(workspace, "package.json"));
  const ts = require("typescript");
  const config = ts.readConfigFile(resolve(workspace, "tsconfig.json"), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, resolve(workspace));
  const graph = new Map();
  for (const file of readdirSync(root, { recursive: true })) {
    const from = file.split(sep).join("/");
    if (!/\.tsx?$/.test(file) || file.endsWith(".d.ts") || isTest(from)) continue;
    const filename = join(root, file);
    const source = ts.createSourceFile(
      filename,
      readFileSync(filename, "utf8"),
      ts.ScriptTarget.Latest,
    );
    const imports = new Set();
    graph.set(from, imports);
    function record(specifier, runtime) {
      if (!specifier || !ts.isStringLiteral(specifier)) return;
      const name = specifier.text;
      if (/^(backend|frontend)(\/|$)/.test(name)) {
        problems.push(`${workspace}/src/${from}: cross-workspace import ${name}`);
        return;
      }
      if (!name.startsWith(".") && !name.startsWith("@/")) return;
      const resolved = ts.resolveModuleName(name, filename, options, ts.sys).resolvedModule;
      const target = resolved?.resolvedFileName ?? resolve(dirname(filename), name);
      const to = relative(root, target).split(sep).join("/");
      checkBoundary(workspace, from, to);
      if (runtime) imports.add(to);
    }
    function visit(node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        const clause = ts.isImportDeclaration(node) ? node.importClause : node;
        const bindings = clause?.namedBindings ?? clause?.exportClause;
        const onlyTypes =
          clause?.isTypeOnly ||
          (!clause?.name &&
            bindings?.elements?.length &&
            bindings.elements.every((item) => item.isTypeOnly));
        record(node.moduleSpecifier, !onlyTypes);
      } else if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword
      ) {
        // Lazy imports must respect boundaries but do not form startup cycles.
        record(node.arguments[0], false);
      } else if (ts.isImportTypeNode(node)) {
        record(node.argument.literal, false);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  checkCycles(workspace, graph);
  console.log(`${workspace}: checked ${graph.size} source files`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
}
