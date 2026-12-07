/**
 * Les formes rondes restent rondes sous les coins squircle — Gherkin BDD.
 *
 * Feature: Des avatars et des pastilles toujours ronds
 *   En tant que personne qui utilise une application du design system
 *   Je veux que les avatars soient des cercles et les badges des pilules
 *   Afin que les coins squircle n'adoucissent que les cartes, champs et boutons
 *
 * Le piège : en production, Tailwind optimise sa feuille et réécrit le rayon de
 * `rounded-full` (`calc(infinity * 1px)`) en `3.40282e38px`. Lu chiffre par
 * chiffre, ce nombre ne ressemble plus à un cercle et recevait
 * `corner-shape: squircle` : un avatar devenait une icône iOS, un badge un
 * rectangle aux coins lissés.
 */
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const smoothCorners = require("../smooth-corners.cjs");

const ROOT = resolve(__dirname, "../../..");

/** Compile des utilitaires Tailwind comme l'application, en dev ou en production. */
async function compileUtilities(
  classes: string[],
  { production }: { production: boolean },
): Promise<string> {
  const input = [
    '@import "tailwindcss/theme" layer(theme);',
    '@import "tailwindcss/utilities" layer(utilities) source(none);',
    '@import "./theme.css";',
    `@source inline("${classes.join(" ")}");`,
  ].join("\n");
  const result = await postcss([
    tailwindcss({
      base: ROOT,
      optimize: production ? { minify: false } : false,
    }),
    smoothCorners(),
  ]).process(input, {
    from: resolve(ROOT, "src/css/globals.css"),
  });
  return result.css;
}

async function compileCss(css: string): Promise<string> {
  const result = await postcss([smoothCorners()]).process(css, {
    from: undefined,
  });
  return result.css;
}

/** Le corps de la règle d'un sélecteur de classe. */
function ruleOf(css: string, className: string): string {
  const match = css.match(
    new RegExp(`\\.${className}\\s*\\{([\\s\\S]*?)\\n\\s*\\}`),
  );
  if (!match) throw new Error(`.${className} absent de la feuille compilée`);
  return match[1];
}

describe("Feature: Des avatars et des pastilles toujours ronds", () => {
  describe.each([
    ["en développement", false],
    ["en production", true],
  ])("Scenario: la feuille de l'application compilée %s", (_, production) => {
    it("Given un avatar ou un badge en rounded-full, Then il reste un cercle, sans coin squircle", async () => {
      const rule = ruleOf(
        await compileUtilities(["rounded-full", "rounded-md"], { production }),
        "rounded-full",
      );

      expect(rule).not.toMatch(/corner-shape:\s*squircle/);
      expect(rule).toMatch(/corner-shape:\s*round/);
    }, 60_000);

    it("Given une carte en rounded-md, Then elle prend le style de coin du thème", async () => {
      const rule = ruleOf(
        await compileUtilities(["rounded-full", "rounded-md"], { production }),
        "rounded-md",
      );

      expect(rule).toMatch(/corner-shape:\s*var\(--corner-shape/);
    }, 60_000);
  });

  describe("Scenario: une pilule écrite à la main", () => {
    it.each(["9999px", "3.40282e38px", "calc(infinity * 1px)"])(
      "Given un rayon de %s, Then la pilule reste ronde",
      async (radius) => {
        const rule = ruleOf(
          await compileCss(`.pill {\n  border-radius: ${radius};\n}`),
          "pill",
        );

        expect(rule).toMatch(/corner-shape:\s*round/);
        expect(rule).not.toMatch(/squircle/);
      },
    );
  });

  describe("Scenario: un rayon lu dans un token", () => {
    it("Given une pastille en var(--radius-pill), Then elle reste ronde", async () => {
      const rule = ruleOf(
        await compileCss(`.pill {\n  border-radius: var(--radius-pill);\n}`),
        "pill",
      );

      expect(rule).toMatch(/corner-shape:\s*round/);
      expect(rule).not.toMatch(/squircle/);
    });

    it("Given un bouton en var(--radius-control), Then il prend le style de coin du thème et garde la variable", async () => {
      const rule = ruleOf(
        await compileCss(`.control {\n  border-radius: var(--radius-control);\n}`),
        "control",
      );

      expect(rule).toMatch(/corner-shape:\s*var\(--corner-shape/);
      expect(rule).toMatch(/border-radius:\s*calc\(var\(--radius-control\) \* var\(--corner-scale/);
    });

    it("Given un petit carré en rounded-xl, Then il reste rond comme avec un rayon écrit en clair", async () => {
      const rule = ruleOf(
        await compileCss(`.dot {\n  width: 1.5rem;\n  height: 1.5rem;\n  border-radius: var(--radius-4);\n}`),
        "dot",
      );

      expect(rule).toMatch(/corner-shape:\s*round/);
    });
  });
});
