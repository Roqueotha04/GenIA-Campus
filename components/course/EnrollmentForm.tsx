"use client";

import { useActionState } from "react";
import { enrollInCourse } from "@/lib/course-content/enroll-in-course";
import { idleFormState } from "@/lib/forms/form-state";
import { FormStateMessage } from "@/components/ui/FormStateMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function EnrollmentForm({ courseId }: { courseId: string }) {
  const [state, formAction] = useActionState(enrollInCourse, idleFormState);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <input type="hidden" name="courseId" value={courseId} />
      <p className="text-sm text-muted">Anotate para ver el contenido, entregar tareas y participar en los foros.</p>
      <FormStateMessage state={state} />
      <SubmitButton pendingLabel="Anotándote…">Anotarme en el curso</SubmitButton>
    </form>
  );
}
