"use client";

import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function TextField({ label, description, ...props }: React.ComponentProps<typeof Input> & { label: string; description?: string }) {
  const generated = useId();
  const id = props.id ?? generated;
  return <Field><FieldLabel htmlFor={id}>{label}</FieldLabel>
    <Input {...props} id={id} className={`min-h-11 border-foreground/60 ${props.className ?? ""}`} aria-describedby={description ? `${id}-help` : props["aria-describedby"]} />
    {description && <FieldDescription id={`${id}-help`}>{description}</FieldDescription>}
  </Field>;
}

export function TextAreaField({ label, description, ...props }: React.ComponentProps<typeof Textarea> & { label: string; description?: string }) {
  const generated = useId();
  const id = props.id ?? generated;
  return <Field><FieldLabel htmlFor={id}>{label}</FieldLabel>
    <Textarea {...props} id={id} className={`min-h-28 border-foreground/60 ${props.className ?? ""}`} aria-describedby={description ? `${id}-help` : props["aria-describedby"]} />
    {description && <FieldDescription id={`${id}-help`}>{description}</FieldDescription>}
  </Field>;
}

export function CheckField({ label, description, ...props }: React.ComponentProps<typeof Checkbox> & { label: string; description?: string }) {
  const generated = useId();
  const id = props.id ?? generated;
  return <Field orientation="horizontal" className="rounded-lg border border-border bg-muted/30 p-4">
    <Checkbox {...props} id={id} value="on" className="mt-0.5 size-5 border-foreground/60" aria-describedby={description ? `${id}-help` : undefined} />
    <FieldContent><FieldLabel htmlFor={id} className="min-h-5 cursor-pointer">{label}</FieldLabel>
      {description && <FieldDescription id={`${id}-help`}>{description}</FieldDescription>}
    </FieldContent>
  </Field>;
}
