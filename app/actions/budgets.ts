"use server";

import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createBudget(
  formData: FormData
) {
  const categoryId = formData.get(
    "categoryId"
  ) as string;
  const { supabase, user } = await requireUser();
  const monthlyLimit = Number(
    formData.get("monthlyLimit")
  );

  const { error } = await supabase
    .from("budgets")
    .insert({
      user_id: user.id,
      category_id: categoryId,
      monthly_limit: monthlyLimit,
    });

  if (error) throw error;

  revalidatePath("/budgets");
}

export async function deleteBudget(
  formData: FormData
) {
  const id = formData.get("id") as string;

  const { supabase, user } = await requireUser();

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw error;

  revalidatePath("/budgets");
}