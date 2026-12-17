import { beforeAll, describe, expect, it, vi } from 'vitest';
import { parseForESLint } from '../src/parser/gjs-gts-parser.js';
import { replaceExtensions } from '../src/parser/ts6/ts-patch.js';
import { transformForLint } from '../src/parser/ts6/transform-for-lint.js';
import { traverse } from '../src/parser/transforms.js';
import { Linter, SourceCode } from 'eslint';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import { visitorKeys as tsVisitors } from '@typescript-eslint/visitor-keys';
import { visitorKeys as glimmerVisitorKeys } from '@glimmer/syntax';

describe('transform', () => {
  let text, result;
  beforeAll(() => {
    text = `
    import { ExternalLink, Link, service } from 'limber-ui';

const ReportIssue = <template>
  If the tutorial navigated you here,
  <ExternalLink href="https://github.com/NullVoxPopuli/limber/issues">please report the issue</ExternalLink>.
  ❤️
</template>;

const CurrentPath = <template>
  {{#let (service "docs") as |docs|}}
    <code>{{docs.currentPath}}</code>
  {{/let}}
</template>;

const BackToStart = <template>
  You may also try going
  <Link href="/" style="width: max-content; display: inline-block;">back to the beginning</Link>
</template>;

export const NotFound = <template>
  Prose for the current tutorial, <CurrentPath />, could not be found.

  Please check the URL and try again,
  or navigate to a different tutorial chapter.

  <br /><br />
  <ReportIssue />

  <br /><br /><br>
  <BackToStart test="  {{foo}} {{bar}}" />
  \${{this.price}}
  \`
</template>`;

    result = parseForESLint(text, {
      filePath: 'example.gts',
      comment: true,
      loc: true,
      range: true,
      tokens: true,
    });
  });

  it('has merged visitor keys', () => {
    const visitorKeys = { ...tsVisitors };
    for (const [k, v] of Object.entries(glimmerVisitorKeys)) {
      visitorKeys[`Glimmer${k}`] = [...v];
    }
    // buildGlimmerVisitorKeys() also adds blockParamNodes/parts to GlimmerElementNode
    // and adds GlimmerProgram / GlimmerTemplate keys for full traversal support.
    visitorKeys.GlimmerElementNode = [
      ...(visitorKeys.GlimmerElementNode || []),
      'blockParamNodes',
      'parts',
    ];
    visitorKeys.GlimmerProgram = ['body', 'blockParamNodes'];
    visitorKeys.GlimmerTemplate = ['body'];
    expect(result.visitorKeys).toStrictEqual(visitorKeys);
  });

  it('all tokens are correct', () => {
    for (const token of result.ast.tokens) {
      let range = token.range;
      if (token.type === 'GlimmerTextNode' && token.parent.type === 'GlimmerAttrNode') {
        range = [range[0] + 1, range[1] - 1];
      }
      expect(token.raw || token.value).toStrictEqual(text.slice(...range));
    }
  });

  it('all nodes have tokens', () => {
    const source = new SourceCode({ ...result, text });
    traverse(result.visitorKeys, result.ast, (path) => {
      expect(source.getTokens(path.node)).not.toHaveLength(0);
    });
  });

  it('node ranges are correct', () => {
    const nodes = [];
    traverse(result.visitorKeys, result.ast, (path) => {
      nodes.push(path.node);
    });
    let i = 0;
    // create following line, duplicate  many times, then update
    // expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot();
    // typescript-eslint 8.72+ starts the Program range at 0, before the leading whitespace
    expect({
      type: nodes[i].type,
      slice: text.slice(...nodes[i++].range).trimStart(),
    }).toMatchInlineSnapshot(`
      {
        "slice": "import { ExternalLink, Link, service } from 'limber-ui';

      const ReportIssue = <template>
        If the tutorial navigated you here,
        <ExternalLink href="https://github.com/NullVoxPopuli/limber/issues">please report the issue</ExternalLink>.
        ❤️
      </template>;

      const CurrentPath = <template>
        {{#let (service "docs") as |docs|}}
          <code>{{docs.currentPath}}</code>
        {{/let}}
      </template>;

      const BackToStart = <template>
        You may also try going
        <Link href="/" style="width: max-content; display: inline-block;">back to the beginning</Link>
      </template>;

      export const NotFound = <template>
        Prose for the current tutorial, <CurrentPath />, could not be found.

        Please check the URL and try again,
        or navigate to a different tutorial chapter.

        <br /><br />
        <ReportIssue />

        <br /><br /><br>
        <BackToStart test="  {{foo}} {{bar}}" />
        \${{this.price}}
        \`
      </template>",
        "type": "Program",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "export const NotFound = <template>
        Prose for the current tutorial, <CurrentPath />, could not be found.

        Please check the URL and try again,
        or navigate to a different tutorial chapter.

        <br /><br />
        <ReportIssue />

        <br /><br /><br>
        <BackToStart test="  {{foo}} {{bar}}" />
        \${{this.price}}
        \`
      </template>",
        "type": "ExportNamedDeclaration",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "const NotFound = <template>
        Prose for the current tutorial, <CurrentPath />, could not be found.

        Please check the URL and try again,
        or navigate to a different tutorial chapter.

        <br /><br />
        <ReportIssue />

        <br /><br /><br>
        <BackToStart test="  {{foo}} {{bar}}" />
        \${{this.price}}
        \`
      </template>",
        "type": "VariableDeclaration",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "NotFound = <template>
        Prose for the current tutorial, <CurrentPath />, could not be found.

        Please check the URL and try again,
        or navigate to a different tutorial chapter.

        <br /><br />
        <ReportIssue />

        <br /><br /><br>
        <BackToStart test="  {{foo}} {{bar}}" />
        \${{this.price}}
        \`
      </template>",
        "type": "VariableDeclarator",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<template>
        Prose for the current tutorial, <CurrentPath />, could not be found.

        Please check the URL and try again,
        or navigate to a different tutorial chapter.

        <br /><br />
        <ReportIssue />

        <br /><br /><br>
        <BackToStart test="  {{foo}} {{bar}}" />
        \${{this.price}}
        \`
      </template>",
        "type": "GlimmerTemplate",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "
        \`
      ",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "{{this.price}}",
        "type": "GlimmerMustacheStatement",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "this.price",
        "type": "GlimmerPathExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "
        $",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<BackToStart test="  {{foo}} {{bar}}" />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "BackToStart",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "test="  {{foo}} {{bar}}"",
        "type": "GlimmerAttrNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ""  {{foo}} {{bar}}"",
        "type": "GlimmerConcatStatement",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "{{bar}}",
        "type": "GlimmerMustacheStatement",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "bar",
        "type": "GlimmerPathExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "{{foo}}",
        "type": "GlimmerMustacheStatement",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "foo",
        "type": "GlimmerPathExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<br>",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "br",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<br />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "br",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<br />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "br",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<ReportIssue />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ReportIssue",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<br />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "br",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<br />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "br",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ", could not be found.

        Please check the URL and try again,
        or navigate to a different tutorial chapter.

        ",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<CurrentPath />",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "CurrentPath",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "
        Prose for the current tutorial, ",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "NotFound",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "const BackToStart = <template>
        You may also try going
        <Link href="/" style="width: max-content; display: inline-block;">back to the beginning</Link>
      </template>;",
        "type": "VariableDeclaration",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "BackToStart = <template>
        You may also try going
        <Link href="/" style="width: max-content; display: inline-block;">back to the beginning</Link>
      </template>",
        "type": "VariableDeclarator",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<template>
        You may also try going
        <Link href="/" style="width: max-content; display: inline-block;">back to the beginning</Link>
      </template>",
        "type": "GlimmerTemplate",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<Link href="/" style="width: max-content; display: inline-block;">back to the beginning</Link>",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "Link",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "back to the beginning",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "style="width: max-content; display: inline-block;"",
        "type": "GlimmerAttrNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ""width: max-content; display: inline-block;"",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "href="/"",
        "type": "GlimmerAttrNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ""/"",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "
        You may also try going
        ",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "BackToStart",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "const CurrentPath = <template>
        {{#let (service "docs") as |docs|}}
          <code>{{docs.currentPath}}</code>
        {{/let}}
      </template>;",
        "type": "VariableDeclaration",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "CurrentPath = <template>
        {{#let (service "docs") as |docs|}}
          <code>{{docs.currentPath}}</code>
        {{/let}}
      </template>",
        "type": "VariableDeclarator",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<template>
        {{#let (service "docs") as |docs|}}
          <code>{{docs.currentPath}}</code>
        {{/let}}
      </template>",
        "type": "GlimmerTemplate",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "{{#let (service "docs") as |docs|}}
          <code>{{docs.currentPath}}</code>
        {{/let}}",
        "type": "GlimmerBlockStatement",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "
          <code>{{docs.currentPath}}</code>
        ",
        "type": "GlimmerBlock",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<code>{{docs.currentPath}}</code>",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "code",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "{{docs.currentPath}}",
        "type": "GlimmerMustacheStatement",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "docs.currentPath",
        "type": "GlimmerPathExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "(service "docs")",
        "type": "GlimmerSubExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ""docs"",
        "type": "GlimmerStringLiteral",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "service",
        "type": "GlimmerPathExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "let",
        "type": "GlimmerPathExpression",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "CurrentPath",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "const ReportIssue = <template>
        If the tutorial navigated you here,
        <ExternalLink href="https://github.com/NullVoxPopuli/limber/issues">please report the issue</ExternalLink>.
        ❤️
      </template>;",
        "type": "VariableDeclaration",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ReportIssue = <template>
        If the tutorial navigated you here,
        <ExternalLink href="https://github.com/NullVoxPopuli/limber/issues">please report the issue</ExternalLink>.
        ❤️
      </template>",
        "type": "VariableDeclarator",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<template>
        If the tutorial navigated you here,
        <ExternalLink href="https://github.com/NullVoxPopuli/limber/issues">please report the issue</ExternalLink>.
        ❤️
      </template>",
        "type": "GlimmerTemplate",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ".
        ❤️
      ",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "<ExternalLink href="https://github.com/NullVoxPopuli/limber/issues">please report the issue</ExternalLink>",
        "type": "GlimmerElementNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ExternalLink",
        "type": "GlimmerElementNodePart",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "please report the issue",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "href="https://github.com/NullVoxPopuli/limber/issues"",
        "type": "GlimmerAttrNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": ""https://github.com/NullVoxPopuli/limber/issues"",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "
        If the tutorial navigated you here,
        ",
        "type": "GlimmerTextNode",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ReportIssue",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "import { ExternalLink, Link, service } from 'limber-ui';",
        "type": "ImportDeclaration",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "'limber-ui'",
        "type": "Literal",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "service",
        "type": "ImportSpecifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "service",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "service",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "Link",
        "type": "ImportSpecifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "Link",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "Link",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ExternalLink",
        "type": "ImportSpecifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ExternalLink",
        "type": "Identifier",
      }
    `);
    expect({ type: nodes[i].type, slice: text.slice(...nodes[i++].range) }).toMatchInlineSnapshot(`
      {
        "slice": "ExternalLink",
        "type": "Identifier",
      }
    `);
    expect(i).toBe(nodes.length);
  });

  it('node tokens are correct', () => {
    const source = new SourceCode({ ...result, text });
    const nodes = [];
    traverse(result.visitorKeys, result.ast, (path) => {
      nodes.push(path.node);
    });
    let i = 0;
    // create following line, duplicate  many times, then update
    // expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) }).toMatchInlineSnapshot();
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "import",
            "{",
            "ExternalLink",
            ",",
            "Link",
            ",",
            "service",
            "}",
            "from",
            "'limber-ui'",
            ";",
            "const",
            "ReportIssue",
            "=",
            "<template>",
            "
          If the tutorial navigated you here,
          ",
            "<",
            "ExternalLink",
            "href",
            "=",
            "https://github.com/NullVoxPopuli/limber/issues",
            ">",
            "please report the issue",
            "<",
            "/",
            "ExternalLink",
            ">",
            ".
          ❤️
        ",
            "</template>",
            ";",
            "const",
            "CurrentPath",
            "=",
            "<template>",
            "{",
            "{",
            "#",
            "let",
            "(",
            "service",
            """,
            "docs",
            """,
            ")",
            "as",
            "|",
            "docs",
            "|",
            "}",
            "}",
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
            "{",
            "{",
            "/",
            "let",
            "}",
            "}",
            "</template>",
            ";",
            "const",
            "BackToStart",
            "=",
            "<template>",
            "
          You may also try going
          ",
            "<",
            "Link",
            "href",
            "=",
            "/",
            "style",
            "=",
            "width: max-content; display: inline-block;",
            ">",
            "back to the beginning",
            "<",
            "/",
            "Link",
            ">",
            "</template>",
            ";",
            "export",
            "const",
            "NotFound",
            "=",
            "<template>",
            "
          Prose for the current tutorial, ",
            "<",
            "CurrentPath",
            "/",
            ">",
            ", could not be found.

          Please check the URL and try again,
          or navigate to a different tutorial chapter.

          ",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "ReportIssue",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            ">",
            "<",
            "BackToStart",
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
            "/",
            ">",
            "
          $",
            "{",
            "{",
            "this",
            ".",
            "price",
            "}",
            "}",
            "
          \`
        ",
            "</template>",
          ],
          "type": "Program",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "export",
            "const",
            "NotFound",
            "=",
            "<template>",
            "
          Prose for the current tutorial, ",
            "<",
            "CurrentPath",
            "/",
            ">",
            ", could not be found.

          Please check the URL and try again,
          or navigate to a different tutorial chapter.

          ",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "ReportIssue",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            ">",
            "<",
            "BackToStart",
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
            "/",
            ">",
            "
          $",
            "{",
            "{",
            "this",
            ".",
            "price",
            "}",
            "}",
            "
          \`
        ",
            "</template>",
          ],
          "type": "ExportNamedDeclaration",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "const",
            "NotFound",
            "=",
            "<template>",
            "
          Prose for the current tutorial, ",
            "<",
            "CurrentPath",
            "/",
            ">",
            ", could not be found.

          Please check the URL and try again,
          or navigate to a different tutorial chapter.

          ",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "ReportIssue",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            ">",
            "<",
            "BackToStart",
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
            "/",
            ">",
            "
          $",
            "{",
            "{",
            "this",
            ".",
            "price",
            "}",
            "}",
            "
          \`
        ",
            "</template>",
          ],
          "type": "VariableDeclaration",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "NotFound",
            "=",
            "<template>",
            "
          Prose for the current tutorial, ",
            "<",
            "CurrentPath",
            "/",
            ">",
            ", could not be found.

          Please check the URL and try again,
          or navigate to a different tutorial chapter.

          ",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "ReportIssue",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            ">",
            "<",
            "BackToStart",
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
            "/",
            ">",
            "
          $",
            "{",
            "{",
            "this",
            ".",
            "price",
            "}",
            "}",
            "
          \`
        ",
            "</template>",
          ],
          "type": "VariableDeclarator",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<template>",
            "
          Prose for the current tutorial, ",
            "<",
            "CurrentPath",
            "/",
            ">",
            ", could not be found.

          Please check the URL and try again,
          or navigate to a different tutorial chapter.

          ",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "ReportIssue",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            "/",
            ">",
            "<",
            "br",
            ">",
            "<",
            "BackToStart",
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
            "/",
            ">",
            "
          $",
            "{",
            "{",
            "this",
            ".",
            "price",
            "}",
            "}",
            "
          \`
        ",
            "</template>",
          ],
          "type": "GlimmerTemplate",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "
          \`
        ",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "{",
            "{",
            "this",
            ".",
            "price",
            "}",
            "}",
          ],
          "type": "GlimmerMustacheStatement",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "this",
            ".",
            "price",
          ],
          "type": "GlimmerPathExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "
          $",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "BackToStart",
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "BackToStart",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "test",
            "=",
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
          ],
          "type": "GlimmerAttrNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            """,
            "{",
            "{",
            "foo",
            "}",
            "}",
            "{",
            "{",
            "bar",
            "}",
            "}",
            """,
          ],
          "type": "GlimmerConcatStatement",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "{",
            "{",
            "bar",
            "}",
            "}",
          ],
          "type": "GlimmerMustacheStatement",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "bar",
          ],
          "type": "GlimmerPathExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "{",
            "{",
            "foo",
            "}",
            "}",
          ],
          "type": "GlimmerMustacheStatement",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "foo",
          ],
          "type": "GlimmerPathExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "br",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "br",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "br",
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "br",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "br",
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "br",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "ReportIssue",
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ReportIssue",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "br",
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "br",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "br",
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "br",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            ", could not be found.

          Please check the URL and try again,
          or navigate to a different tutorial chapter.

          ",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "CurrentPath",
            "/",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "CurrentPath",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "
          Prose for the current tutorial, ",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "NotFound",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "const",
            "BackToStart",
            "=",
            "<template>",
            "
          You may also try going
          ",
            "<",
            "Link",
            "href",
            "=",
            "/",
            "style",
            "=",
            "width: max-content; display: inline-block;",
            ">",
            "back to the beginning",
            "<",
            "/",
            "Link",
            ">",
            "</template>",
            ";",
          ],
          "type": "VariableDeclaration",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "BackToStart",
            "=",
            "<template>",
            "
          You may also try going
          ",
            "<",
            "Link",
            "href",
            "=",
            "/",
            "style",
            "=",
            "width: max-content; display: inline-block;",
            ">",
            "back to the beginning",
            "<",
            "/",
            "Link",
            ">",
            "</template>",
          ],
          "type": "VariableDeclarator",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<template>",
            "
          You may also try going
          ",
            "<",
            "Link",
            "href",
            "=",
            "/",
            "style",
            "=",
            "width: max-content; display: inline-block;",
            ">",
            "back to the beginning",
            "<",
            "/",
            "Link",
            ">",
            "</template>",
          ],
          "type": "GlimmerTemplate",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "Link",
            "href",
            "=",
            "/",
            "style",
            "=",
            "width: max-content; display: inline-block;",
            ">",
            "back to the beginning",
            "<",
            "/",
            "Link",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "Link",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "back to the beginning",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "style",
            "=",
            "width: max-content; display: inline-block;",
          ],
          "type": "GlimmerAttrNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "width: max-content; display: inline-block;",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "href",
            "=",
            "/",
          ],
          "type": "GlimmerAttrNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "/",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "
          You may also try going
          ",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "BackToStart",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "const",
            "CurrentPath",
            "=",
            "<template>",
            "{",
            "{",
            "#",
            "let",
            "(",
            "service",
            """,
            "docs",
            """,
            ")",
            "as",
            "|",
            "docs",
            "|",
            "}",
            "}",
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
            "{",
            "{",
            "/",
            "let",
            "}",
            "}",
            "</template>",
            ";",
          ],
          "type": "VariableDeclaration",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "CurrentPath",
            "=",
            "<template>",
            "{",
            "{",
            "#",
            "let",
            "(",
            "service",
            """,
            "docs",
            """,
            ")",
            "as",
            "|",
            "docs",
            "|",
            "}",
            "}",
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
            "{",
            "{",
            "/",
            "let",
            "}",
            "}",
            "</template>",
          ],
          "type": "VariableDeclarator",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<template>",
            "{",
            "{",
            "#",
            "let",
            "(",
            "service",
            """,
            "docs",
            """,
            ")",
            "as",
            "|",
            "docs",
            "|",
            "}",
            "}",
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
            "{",
            "{",
            "/",
            "let",
            "}",
            "}",
            "</template>",
          ],
          "type": "GlimmerTemplate",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "{",
            "{",
            "#",
            "let",
            "(",
            "service",
            """,
            "docs",
            """,
            ")",
            "as",
            "|",
            "docs",
            "|",
            "}",
            "}",
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
            "{",
            "{",
            "/",
            "let",
            "}",
            "}",
          ],
          "type": "GlimmerBlockStatement",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
          ],
          "type": "GlimmerBlock",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "code",
            ">",
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
            "<",
            "/",
            "code",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "code",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "{",
            "{",
            "docs",
            ".",
            "currentPath",
            "}",
            "}",
          ],
          "type": "GlimmerMustacheStatement",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "docs",
            ".",
            "currentPath",
          ],
          "type": "GlimmerPathExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "(",
            "service",
            """,
            "docs",
            """,
            ")",
          ],
          "type": "GlimmerSubExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            """,
            "docs",
            """,
          ],
          "type": "GlimmerStringLiteral",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "service",
          ],
          "type": "GlimmerPathExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "let",
          ],
          "type": "GlimmerPathExpression",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "CurrentPath",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "const",
            "ReportIssue",
            "=",
            "<template>",
            "
          If the tutorial navigated you here,
          ",
            "<",
            "ExternalLink",
            "href",
            "=",
            "https://github.com/NullVoxPopuli/limber/issues",
            ">",
            "please report the issue",
            "<",
            "/",
            "ExternalLink",
            ">",
            ".
          ❤️
        ",
            "</template>",
            ";",
          ],
          "type": "VariableDeclaration",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ReportIssue",
            "=",
            "<template>",
            "
          If the tutorial navigated you here,
          ",
            "<",
            "ExternalLink",
            "href",
            "=",
            "https://github.com/NullVoxPopuli/limber/issues",
            ">",
            "please report the issue",
            "<",
            "/",
            "ExternalLink",
            ">",
            ".
          ❤️
        ",
            "</template>",
          ],
          "type": "VariableDeclarator",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<template>",
            "
          If the tutorial navigated you here,
          ",
            "<",
            "ExternalLink",
            "href",
            "=",
            "https://github.com/NullVoxPopuli/limber/issues",
            ">",
            "please report the issue",
            "<",
            "/",
            "ExternalLink",
            ">",
            ".
          ❤️
        ",
            "</template>",
          ],
          "type": "GlimmerTemplate",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            ".
          ❤️
        ",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "<",
            "ExternalLink",
            "href",
            "=",
            "https://github.com/NullVoxPopuli/limber/issues",
            ">",
            "please report the issue",
            "<",
            "/",
            "ExternalLink",
            ">",
          ],
          "type": "GlimmerElementNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ExternalLink",
          ],
          "type": "GlimmerElementNodePart",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "please report the issue",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "href",
            "=",
            "https://github.com/NullVoxPopuli/limber/issues",
          ],
          "type": "GlimmerAttrNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "https://github.com/NullVoxPopuli/limber/issues",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "
          If the tutorial navigated you here,
          ",
          ],
          "type": "GlimmerTextNode",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ReportIssue",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "import",
            "{",
            "ExternalLink",
            ",",
            "Link",
            ",",
            "service",
            "}",
            "from",
            "'limber-ui'",
            ";",
          ],
          "type": "ImportDeclaration",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "'limber-ui'",
          ],
          "type": "Literal",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "service",
          ],
          "type": "ImportSpecifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "service",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "service",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "Link",
          ],
          "type": "ImportSpecifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "Link",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "Link",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ExternalLink",
          ],
          "type": "ImportSpecifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ExternalLink",
          ],
          "type": "Identifier",
        }
      `);
    expect({ type: nodes[i].type, tokens: source.getTokens(nodes[i++]).map((t) => t.value) })
      .toMatchInlineSnapshot(`
        {
          "tokens": [
            "ExternalLink",
          ],
          "type": "Identifier",
        }
      `);
    expect(i).toBe(nodes.length);
  });

  it('throws eslint syntax error', () => {
    try {
      result = parseForESLint(`console.log('test)`, {
        filePath: 'example.gts',
        comment: true,
        loc: true,
        range: true,
        tokens: true,
      });
    } catch (e) {
      expect(e.lineNumber).toBe(1);
      expect(e.column).toBe(19);
      expect(e.fileName).toBe('example.gts');
      expect(e.message).toMatchInlineSnapshot(`
        "× Expected ',', got '<eof>'
           ╭────
         1 │ console.log('test)
           ╰────"
      `);
    }
  });

  it('does not log a syntax error that ESLint reports', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const options = { comment: true, loc: true, range: true, tokens: true };

    try {
      expect(() =>
        parseForESLint(`console.log('test)`, { ...options, filePath: 'example.gts' })
      ).toThrow(/Expected ','/);
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('logs an error that has no position', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      expect(() =>
        parseForESLint(`const x = 1;`, { filePath: 'example.gts', programs: [{}] })
      ).toThrow();
      expect(consoleError).toHaveBeenCalledTimes(1);
    } finally {
      consoleError.mockRestore();
    }
  });

  it('transforms class templates with backtick-only comments for linting', () => {
    const code = [
      "import Component from '@glimmer/component';",
      '',
      'export default class MyComponent extends Component {',
      '  <template>',
      '    {{!  `asd` `qwe` `zxc` `undefined` `asd` }}',
      '    {{! `@foo` }}',
      '  </template>',
      '}',
    ].join('\n');

    const { output } = transformForLint(code, 'example.gts');

    expect(output).toHaveLength(code.length);
  });

  // ember-tooling/ember-eslint-parser#230: ember-estree < 0.6.10 escaped
  // backticks/dollars in its placeholder JS, so templates with 12+ of them
  // outgrew the placeholder padding, leaked the raw static block into the
  // AST, and tripped no-unused-expressions on the whole <template>.
  it('does not report no-unused-expressions for backtick-heavy template comments', () => {
    const code = [
      "import Component from '@glimmer/component';",
      '',
      'export default class MyComponent extends Component {',
      '  <template>',
      '    {{!  `asd` `qwe` `zxc` `undefined` `asd` }}',
      '    {{! `@foo` }}',
      '    123',
      '  </template>',
      '}',
    ].join('\n');

    const linter = new Linter();
    linter.defineParser('ember-eslint-parser', { parseForESLint });
    const messages = linter.verify(
      code,
      {
        parser: 'ember-eslint-parser',
        parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
        rules: { 'no-unused-expressions': 'error' },
      },
      { filename: 'example.gts' }
    );

    expect(messages).toEqual([]);
  });

  it('svg elements are not added to global scope', () => {
    result = parseForESLint(
      `<template>
        <div></div>
        <rect x="0" y="0" width="100" height="100" fill="red" />
        <polygon points="200,10 250,190 160,210" fill="lime" />
      </template>`,
      {
        filePath: 'example.gts',
        comment: true,
        loc: true,
        range: true,
        tokens: true,
      }
    );

    expect(result.scopeManager.scopes[0].through.length).toBe(0);
  });

  it('mathml elements are not added to global scope', () => {
    result = parseForESLint(
      `<template>
        <math><msqrt><mi>x</mi></msqrt></math>
        <mi>x</mi>
      </template>`,
      {
        filePath: 'example.gts',
        comment: true,
        loc: true,
        range: true,
        tokens: true,
      }
    );

    expect(result.scopeManager.scopes[0].through.length).toBe(0);
  });

  it('custom-elements are ignored entirely, like they are in the browser', () => {
    result = parseForESLint(
      `<template>
        <my-element></my-element>
      </template>`,
      {
        filePath: 'example.gts',
        comment: true,
        loc: true,
        range: true,
        tokens: true,
      }
    );

    expect(result.scopeManager.scopes[0].through.length).toBe(0);
  });

  it('marks template references as value references', () => {
    result = parseForESLint(
      `const greeting = 'hi';
      const Greeting = <template>{{greeting}}</template>;
      export default <template><Greeting /></template>;`,
      {
        filePath: 'example.gts',
        comment: true,
        loc: true,
        range: true,
        tokens: true,
      }
    );

    // typescript-eslint's rules treat a reference without isValueReference
    // as type-only (e.g. no-unused-vars, since 8.71.1).
    for (const name of ['greeting', 'Greeting']) {
      const variable = result.scopeManager.scopes
        .flatMap((scope) => scope.variables)
        .find((v) => v.name === name);
      const templateRefs = variable.references.filter(
        (ref) => ref.identifier.type !== 'Identifier'
      );
      expect(templateRefs.length).toBe(1);
      expect(templateRefs[0].isValueReference).toBe(true);
      expect(templateRefs[0].isTypeReference).toBe(false);
    }
  });

  // ember-tooling/ember-eslint-parser#255: typescript-eslint's
  // no-use-before-define reports a value reference inside its variable's own
  // initializer, and a template assigned to a const is that initializer.
  it.each([
    { filename: 'example.gjs', useBabel: false },
    { filename: 'example.gts', useBabel: false },
    { filename: 'example.gjs', useBabel: true },
  ])(
    'does not report no-use-before-define inside a template assigned to a const ($filename, useBabel: $useBabel)',
    ({ filename, useBabel }) => {
      const code = [
        'const Foo = <template>',
        '  {{#let "bar" as |foo|}}',
        '    {{foo}}',
        '  {{/let}}',
        '  <Foo />',
        '  {{later}}',
        '</template>;',
        'const later = 1;',
        'export default Foo;',
      ].join('\n');

      const linter = new Linter();
      linter.defineParser('ember-eslint-parser', {
        parseForESLint: (source, options) => parseForESLint(source, { ...options, useBabel }),
      });
      linter.defineRule('no-use-before-define', tsPlugin.rules['no-use-before-define']);
      const messages = linter.verify(
        code,
        {
          parser: 'ember-eslint-parser',
          parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
          rules: { 'no-use-before-define': 'error' },
        },
        { filename }
      );

      expect(messages.map(({ line, message }) => ({ line, message }))).toEqual([
        { line: 6, message: "'later' was used before it was defined." },
      ]);
    }
  );

  it('reports an unused block param on its GlimmerBlockParam node', () => {
    const linter = new Linter();
    linter.defineParser('ember-eslint-parser', { parseForESLint });
    const messages = linter.verify(
      'export default <template>{{#let 1 as |unused|}}{{/let}}</template>;',
      {
        parser: 'ember-eslint-parser',
        parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
        rules: { 'no-unused-vars': 'error' },
      },
      { filename: 'example.gts' }
    );

    expect(messages.map(({ column, nodeType }) => ({ column, nodeType }))).toEqual([
      { column: 39, nodeType: 'GlimmerBlockParam' },
    ]);
  });

  // ember-tooling/ember-eslint-parser#257: scope analysis runs on the
  // placeholder JS, so a write of a template kept the placeholder, which is
  // not in the AST, as its writeExpr.
  it.each([
    { filename: 'example.gjs', useBabel: false },
    { filename: 'example.gts', useBabel: false },
    { filename: 'example.gjs', useBabel: true },
  ])(
    'points a write of a template at the template ($filename, useBabel: $useBabel)',
    ({ filename, useBabel }) => {
      const code = [
        'let count = 0;',
        'export async function load(store, Fallback = <template>Fallback</template>) {',
        '  const Greeting = <template>Hello</template>;',
        '  let Farewell;',
        '  Farewell = <template>Bye</template>;',
        '  Farewell ??= <template>Later</template>;',
        '  count += await store.fetch();',
        '  return [Fallback, Greeting, Farewell];',
        '}',
      ].join('\n');
      const parse = (source, options) => parseForESLint(source, { ...options, useBabel });

      const linter = new Linter();
      linter.defineParser('ember-eslint-parser', { parseForESLint: parse });
      const messages = linter.verify(
        code,
        {
          parser: 'ember-eslint-parser',
          parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
          rules: { 'require-atomic-updates': 'error' },
        },
        { filename }
      );
      // The deliberate race on `count` is still reported.
      expect(messages.map(({ line, message }) => ({ line, message }))).toEqual([
        {
          line: 7,
          message:
            'Possible race condition: `count` might be reassigned based on an outdated value of `count`.',
        },
      ]);

      const { scopeManager } = parse(code, {
        filePath: filename,
        comment: true,
        loc: true,
        range: true,
        tokens: true,
      });
      const writes = scopeManager.scopes
        .flatMap((scope) => scope.references)
        .filter((ref) => ref.isWrite());
      expect(writes.map((ref) => [ref.identifier.name, ref.writeExpr.type])).toEqual([
        ['count', 'Literal'],
        ['Fallback', 'GlimmerTemplate'],
        ['Greeting', 'GlimmerTemplate'],
        ['Farewell', 'GlimmerTemplate'],
        ['Farewell', 'GlimmerTemplate'],
        ['count', 'AwaitExpression'],
      ]);
    }
  );

  describe('template scope', () => {
    const parserVariants = [
      { filename: 'example.gjs', useBabel: false },
      { filename: 'example.gts', useBabel: false },
      { filename: 'example.gjs', useBabel: true },
    ];

    function lint({ filename, useBabel }, code, rules) {
      const linter = new Linter();
      linter.defineParser('ember-eslint-parser', {
        parseForESLint: (source, options) => parseForESLint(source, { ...options, useBabel }),
      });
      return linter
        .verify(
          code,
          {
            parser: 'ember-eslint-parser',
            parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
            rules,
          },
          { filename }
        )
        .map(({ line, message }) => ({ line, message }));
    }

    // A template compiles to a closure, so ESLint's no-use-before-define
    // treats its references as running in an execution context of their own.
    it.each(parserVariants)(
      'lets a template reference its own component ($filename, useBabel: $useBabel)',
      (variant) => {
        const code = [
          "import Component from '@glimmer/component';",
          'const Foo = <template><Foo /></template>;',
          'class Bar extends Component { <template><Bar /></template> }',
          'class Baz { static T = <template><Baz /></template>; }',
          'export const render = () => <template>{{later}}</template>;',
          'export default <template>{{later}}</template>;',
          'let later = 1;',
          'export { Foo, Bar, Baz };',
        ].join('\n');
        const usedBeforeDefined = { message: "'later' was used before it was defined." };

        expect(lint(variant, code, { 'no-use-before-define': 'error' })).toEqual([
          { line: 5, ...usedBeforeDefined },
          { line: 6, ...usedBeforeDefined },
        ]);
        // eslint-config-standard's options
        const standard = { functions: false, classes: false, variables: false };
        expect(lint(variant, code, { 'no-use-before-define': ['error', standard] })).toEqual([]);
      }
    );

    it.each(parserVariants)(
      'does not declare `arguments` ($filename, useBabel: $useBabel)',
      (variant) => {
        expect(
          lint(variant, 'export default <template>{{arguments}}</template>;', {
            'no-undef': 'error',
          })
        ).toEqual([{ line: 1, message: "'arguments' is not defined." }]);
      }
    );

    it.each(parserVariants)(
      'is a strict function scope in modules and scripts ($filename, useBabel: $useBabel)',
      ({ filename, useBabel }) => {
        for (const sourceType of ['module', 'script']) {
          const result = parseForESLint(
            'const Foo = <template>{{#let 1 as |x|}}{{x}}{{/let}}</template>;',
            {
              filePath: filename,
              useBabel,
              sourceType,
              comment: true,
              loc: true,
              range: true,
              tokens: true,
            }
          );
          const template = result.ast.body[0].declarations[0].init;
          const scope = result.scopeManager.acquire(template, true);

          expect(scope.type).toBe('function');
          expect(scope.variableScope).toBe(scope);
          expect(scope.isStrict).toBe(true);
          expect(scope.variables.map((v) => v.name)).toEqual([]);
          expect(scope.set.has('arguments')).toBe(false);
          expect(scope.childScopes.map((s) => [s.type, s.variableScope === scope])).toEqual([
            ['block', true],
          ]);
        }
      }
    );
  });
});

describe('replaceExtensions', () => {
  it('replaces .gts extension in static imports', () => {
    const code = `import MyComponent from './dynamic.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(`import MyComponent from './dynamic.mts';`);
  });

  it('replaces .gts extension in dynamic imports', () => {
    const code = `const component = await import('./dynamic.gts');`;
    const result = replaceExtensions(code);
    expect(result).toBe(`const component = await import('./dynamic.mts');`);
  });

  it('replaces .gts extension in dynamic imports inside functions', () => {
    const code = `async function load() { return import('./my-component.gts'); }`;
    const result = replaceExtensions(code);
    expect(result).toBe(`async function load() { return import('./my-component.mts'); }`);
  });

  it('does not replace non-.gts extensions in dynamic imports', () => {
    const code = `const component = await import('./dynamic.ts');`;
    const result = replaceExtensions(code);
    expect(result).toBe(`const component = await import('./dynamic.ts');`);
  });

  it('replaces .gts extension when preceded by non-ASCII characters (em-dash)', () => {
    // Em-dash "—" is 3 bytes in UTF-8 but 1 character in UTF-16.
    // replaceRange now uses character offsets directly, matching TypeScript's AST positions.
    const code = `// description — with em-dash\nimport MyComponent from './dynamic.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(`// description — with em-dash\nimport MyComponent from './dynamic.mts';`);
  });

  it('replaces .gts extension when preceded by emoji', () => {
    // "❤️" contains multi-byte characters that cause byte/char offset divergence.
    const code = `// ❤️\nimport MyComponent from './dynamic.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(`// ❤️\nimport MyComponent from './dynamic.mts';`);
  });

  it('replaces .gts extension in dynamic import when preceded by non-ASCII characters', () => {
    const code = `// café naïve résumé\nconst component = await import('./dynamic.gts');`;
    const result = replaceExtensions(code);
    expect(result).toBe(`// café naïve résumé\nconst component = await import('./dynamic.mts');`);
  });

  it('replaces .gts extension with import type when preceded by non-ASCII characters', () => {
    const code = `// description — with em-dash\nimport type { Foo } from './other-component.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(
      `// description — with em-dash\nimport type { Foo } from './other-component.mts';`
    );
  });

  it('replaces .gts extension in re-exports', () => {
    const code = `export { one } from './one.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(`export { one } from './one.mts';`);
  });

  it('replaces .gts extension in `export *` re-exports', () => {
    const code = `export * from './one.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(`export * from './one.mts';`);
  });

  it('replaces .gts extension in `export type` re-exports', () => {
    const code = `export type { Foo } from './one.gts';`;
    const result = replaceExtensions(code);
    expect(result).toBe(`export type { Foo } from './one.mts';`);
  });

  it('does not touch local `export {}` declarations without a module specifier', () => {
    const code = `const one = 1;\nexport { one };`;
    const result = replaceExtensions(code);
    expect(result).toBe(code);
  });
});
