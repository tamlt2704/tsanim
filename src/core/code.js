/** A small regex syntax highlighter. Pure: source -> lines of [text, css-color] runs. */

                                                                                       

/** VS Code Dark+ colours. */
export const theme                         = {
  comment: "#6A9955", string: "#CE9178", keyword: "#569CD6", symbol: "#9CDCFE",
  number: "#B5CEA8", plain: "#D4D4D4",
};

const words = (s        ) => new Set(s.split(/\s+/));

export const languages                           = {
  python: {
    comment: "#",
    keywords: words("def return if elif else for while in import from class lambda None True False and or not with as self yield try except"),
  },
  kotlin: {
    comment: "//",
    keywords: words("fun val var class object if else when for while return import package true false null data private"),
  },
  java: {
    comment: "//",
    keywords: words("class public private static void int double boolean if else for while return new import package true false null final var"),
  },
  shell: {
    comment: "#",
    keywords: words("kubectl docker aws eksctl helm apply get run build push scale delete create describe logs sudo cd ls echo export"),
  },
  javascript: {
    comment: "//",
    keywords: words("function const let var if else for while return import from export class new true false null undefined await async"),
  },
  typescript: {
    comment: "//",
    keywords: words("function const let var if else for while return import from export class new true false null undefined await async type interface enum as readonly extends implements public private protected static void number string boolean any unknown never"),
  },
};

function tokenRe({ comment }          )         {
  return new RegExp(
    "(" + comment.replace(/[/#;]/g, c => "\\" + c) + ".*)" +        // 1 comment
    "|(\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*')" +           // 2 string
    "|(\\b\\d+(?:\\.\\d+)?\\b)" +                                   // 3 number
    "|([A-Za-z_]\\w*)" +                                            // 4 word
    "|(\\s+|.)",                                                    // 5 anything else
    "g");
}

function classify(lang          , [, comment, string, number, word]                        )         {
  if (comment) return "comment";
  if (string) return "string";
  if (number) return "number";
  if (word && lang.keywords.has(word)) return "keyword";
  return "plain";
}

/** Return an array of lines; each line an array of [text, css-color]. */
export function highlight(src        , language         )                       {
  const lang = (language && languages[language]) || languages.typescript;
  return src.split("\n").map(line =>
    [...line.matchAll(tokenRe(lang))].map(m => [m[0], theme[classify(lang, m)]]                    ));
}
