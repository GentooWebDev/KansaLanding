import minify from "@csstools/postcss-minify";
import autoprefixer from "autoprefixer";
import doiuse from "doiuse";
import postcss from "postcss";
import nested from "postcss-nested";

export async function transformCSS(
  styles: string,
  source: string,
  messageConsumer?: (msgs: {
    processing: postcss.Message[];
    support: postcss.Message[];
  }) => void,
) {
  const processor = postcss([nested, autoprefixer, minify]);
  const checker = postcss([doiuse({ ignore: ["css-focus-visible"] })]);

  const result = await processor.process(styles, { from: source });
  const doIUseResult = await checker.process(result.css, { from: undefined });

  messageConsumer?.({ processing: result.messages, support: doIUseResult.messages });

  return result.css;
}

const mixins: Record<string, postcss.ChildNode[] | undefined> = {};

function SimpleMixin(): postcss.Plugin {
  return {
    postcssPlugin: "Simple Mixin",
    AtRule: {
      mixin: (atRule) => {
        const params = atRule.params.split(" ");

        if (params.shift() === "define") define(params);
        else use(params);

        function define(params: string[]) {
          if (!name.match(/[a-zA-Z0-9]+/)) {
            throw atRule.error(
              'Mixin names must only contain alphanumeric characters and dashes "-"!',
              { word: name },
            );
          }

          atRule.each((node) => {
            if (mixins[name]?.push(node) === undefined) {
              mixins[name] = [node];
            }
          });
        }

        function use(params: string[]) {
        }
      },
    },
  };
}
