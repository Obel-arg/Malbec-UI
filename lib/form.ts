/**
 * Form API (TanStack Form). `@tanstack/react-form` is a dependency of the library, so apps don't
 * install it: what they need from TanStack is re-exported here. A separate subpath so apps that
 * never import `malbec-ui/form` don't bundle it.
 */
export { Form } from "./Form/Form";
export type { FormProps } from "./Form/Form";
export { useForm, withForm, withFieldGroup } from "./Form/use-form";
export type { FieldLayoutProps } from "./Form/FieldLayout";
export { FormServerError } from "./Form/FormServerError";
export type { FormServerErrorProps } from "./Form/FormServerError";
export { setServerErrors } from "./Form/server-errors";
export type { ServerErrors } from "./Form/server-errors";

/** For custom field and form components, inside `form.AppField` / `form.AppForm`. */
export { useFieldContext, useFormContext } from "./Form/form-context";

export * from "./Form/tanstack";
