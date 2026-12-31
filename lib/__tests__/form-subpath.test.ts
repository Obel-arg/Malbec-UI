import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as api from "../main";
import * as form from "../form";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const main = readFileSync("lib/main.ts", "utf8");

describe("@tanstack/react-form ships with the library (2.6)", () => {
  it("is a regular dependency, so apps don't install it", () => {
    expect(pkg.dependencies["@tanstack/react-form"]).toBeDefined();
    expect(pkg.peerDependencies).not.toHaveProperty("@tanstack/react-form");
    expect(pkg.peerDependenciesMeta).not.toHaveProperty("@tanstack/react-form");
    expect(pkg.devDependencies).not.toHaveProperty("@tanstack/react-form");
  });

  it("the main barrel never imports the Form module, so apps without forms don't bundle it", () => {
    expect(main).not.toMatch(/\.\/Form\//);
    for (const name of ["Form", "useForm", "withForm", "withFieldGroup"]) {
      expect(api).not.toHaveProperty(name);
    }
  });

  it("malbec-ui/form exports the form API", () => {
    for (const name of ["Form", "useForm", "withForm", "withFieldGroup"]) {
      expect(form).toHaveProperty(name);
    }
    expect(pkg.exports["./form"]).toEqual({
      types: "./dist/lib/form.d.ts",
      import: "./dist/form.js",
      require: "./dist/form.cjs",
    });
  });

  it("malbec-ui/form is enough on its own: apps never import from @tanstack/react-form", () => {
    for (const name of ["revalidateLogic", "formOptions", "createFieldMap", "useStore", "useFieldContext", "useFormContext"]) {
      expect(form).toHaveProperty(name);
    }
    const stories = readFileSync("lib/Form/Form.stories.tsx", "utf8");
    expect(stories).not.toContain('from "@tanstack/react-form"');
  });

  it("server errors live in malbec-ui/form only", () => {
    for (const name of ["FormServerError", "setServerErrors"]) {
      expect(form).toHaveProperty(name);
      expect(api).not.toHaveProperty(name);
    }
  });
});
