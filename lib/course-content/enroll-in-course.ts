"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { errorState, successState, type FormState } from "@/lib/forms/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

const enrollmentSchema = z.object({
  courseId: z.uuid(),
});

export async function enrollInCourse(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = enrollmentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return errorState("No encontramos el curso. Volvé a Mis cursos y entrá de nuevo.");

  const supabase = await createSupabaseServerClient();
  const { data: wasEnrolled, error } = await supabase.rpc("enroll_in_course", {
    target_course_id: parsed.data.courseId,
  });

  if (error || !wasEnrolled) {
    return errorState("No pudimos anotarte. El curso todavía no está publicado o se cerró; probá más tarde.");
  }

  revalidatePath("/campus", "layout");
  return successState("Listo, ya estás anotado en el curso.");
}
