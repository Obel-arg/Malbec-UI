"use client";

import { type AnyFormApi, useStore } from "@tanstack/react-form";
import { Alert, type AlertProps } from "../Alert/Alert";

export interface FormServerErrorProps extends Omit<AlertProps, "variant" | "children"> {
  /** Form instance from `useForm`. */
  form: AnyFormApi;
}

/**
 * The form-level server error (`setServerErrors(form, { form })`), as a destructive `Alert`.
 * Renders nothing when there is none. Place it above the form's actions.
 */
export function FormServerError({ form, ...rest }: FormServerErrorProps) {
  const message = useStore(form.store, (state) => state.errorMap.onServer as unknown);
  if (typeof message !== "string" || message === "") return null;
  return (
    <Alert variant="destructive" {...rest}>
      <Alert.Description>{message}</Alert.Description>
    </Alert>
  );
}
