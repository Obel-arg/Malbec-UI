import type { AnyFormApi } from "@tanstack/react-form";

/** What the server rejected, as `setServerErrors` takes it. */
export interface ServerErrors {
  /** Message for the whole form, shown by `<FormServerError>`. */
  form?: string;
  /** Message per field name, shown under that field by `field.Field`. */
  fields?: Record<string, string>;
}

/**
 * Puts a server answer on the form as TanStack `onServer` errors: the form-level message goes to
 * `<FormServerError>` and each field's under that field. TanStack clears them on the next change,
 * blur or submit that passes the form's own validators; that runs only when the form has
 * `validators`, so a form without any clears them with `setServerErrors(form, {})`. While a
 * server error stands the form is invalid: TanStack skips a submit with no change in between
 * (unless the form sets `canSubmitWhenInvalid`).
 *
 * ```ts
 * onSubmit: async ({ value, formApi }) => {
 *   const res = await save(value);
 *   if (!res.ok) setServerErrors(formApi, { form: res.message, fields: { slug: res.slugError } });
 * }
 * ```
 */
export function setServerErrors(form: AnyFormApi, errors: ServerErrors): void {
  form.setErrorMap({ onServer: { form: errors.form, fields: errors.fields ?? {} } });
}
