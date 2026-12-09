import { act, fireEvent, render, screen } from "@testing-library/react";
import { revalidateLogic } from "@tanstack/react-form";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { Input } from "../Input/Input";
import { Form } from "./Form";
import { FormServerError } from "./FormServerError";
import { setServerErrors, type ServerErrors } from "./server-errors";
import { useForm } from "./use-form";

// Like the apps: a schema validated on submit and, after the first submit, on every change.
const schema = z.object({ slug: z.string().min(1, "Requerido") });

function SlugForm({ answer }: { answer: ServerErrors | null | (() => ServerErrors | null) }) {
  const form = useForm({
    defaultValues: { slug: "fenix" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    onSubmit: async ({ formApi }) => {
      const errors = typeof answer === "function" ? answer() : answer;
      if (errors) setServerErrors(formApi, errors);
    },
  });
  return (
    <Form form={form}>
      <form.AppField name="slug">
        {(field) => (
          <field.Field label="Slug">
            <Input
              id={field.name}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </field.Field>
        )}
      </form.AppField>
      <FormServerError form={form} />
      <button type="submit">Guardar</button>
    </Form>
  );
}

const submit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
  });
};

describe("setServerErrors + FormServerError", () => {
  it("renders nothing until the server answers", () => {
    render(<SlugForm answer={{ form: "No se pudo guardar el cliente." }} />);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows the form-level message as a destructive alert and the field message under the field", async () => {
    render(
      <SlugForm answer={{ form: "No se pudo guardar el cliente.", fields: { slug: "Ese slug ya existe." } }} />,
    );
    await submit();
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("No se pudo guardar el cliente.");
    expect(alert.getAttribute("data-variant")).toBe("destructive");
    expect(screen.getByText("Ese slug ya existe.")).toBeTruthy();
  });

  it("clears both messages on the next change", async () => {
    render(
      <SlugForm answer={{ form: "No se pudo guardar el cliente.", fields: { slug: "Ese slug ya existe." } }} />,
    );
    await submit();
    await act(async () => {
      fireEvent.change(screen.getByLabelText("Slug"), { target: { value: "fenix-2" } });
    });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText("Ese slug ya existe.")).toBeNull();
  });

  it("a submit after a change that the server accepts leaves no error", async () => {
    const answers: (ServerErrors | null)[] = [{ form: "No se pudo guardar el cliente." }, null];
    render(<SlugForm answer={() => answers.shift() ?? null} />);
    await submit();
    expect(screen.getByRole("alert")).toBeTruthy();
    await act(async () => {
      fireEvent.change(screen.getByLabelText("Slug"), { target: { value: "fenix-2" } });
    });
    await submit();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(answers).toHaveLength(0);
  });

  it("setServerErrors(form, {}) clears them by hand", async () => {
    function Harness() {
      const form = useForm({ defaultValues: { slug: "fenix" }, onSubmit: async () => {} });
      return (
        <>
          <FormServerError form={form} />
          <button type="button" onClick={() => setServerErrors(form, { form: "Sin conexión." })}>
            Fallar
          </button>
          <button type="button" onClick={() => setServerErrors(form, {})}>
            Limpiar
          </button>
        </>
      );
    }
    render(<Harness />);
    act(() => fireEvent.click(screen.getByRole("button", { name: "Fallar" })));
    expect(screen.getByRole("alert").textContent).toBe("Sin conexión.");
    act(() => fireEvent.click(screen.getByRole("button", { name: "Limpiar" })));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
