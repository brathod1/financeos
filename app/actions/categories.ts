"use server";

import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createCategory(
  formData: FormData
) {
  const name =
    formData.get("name") as string;

  const categoryType =
    formData.get(
      "categoryType"
    ) as string;

  const { supabase, user } = await requireUser();

  const { error } =
    await supabase
      .from("categories")
      .insert({
        user_id: user.id,

        name,

        category_type:
          categoryType,
      });

  if (error) {
    console.error(error);
    throw error;
  }

  revalidatePath(
    "/categories"
  );

  revalidatePath(
    "/transactions/new"
  );
}

export async function deleteCategory(
  formData: FormData
) {
  const categoryId =
    formData.get("id") as string;

  const { supabase, user } = await requireUser();

  const { data: transactions } =
    await supabase
      .from("transactions")
      .select("id")
      .eq(
        "category_id",
        categoryId
      )
      .eq("user_id", user.id)
      .limit(1);

  if (
    transactions &&
    transactions.length > 0
  ) {
    throw new Error(
      "Category is being used by transactions."
    );
  }

  const { error } =
    await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId)
      .eq("user_id", user.id);

  if (error) {
    throw error;
  }

  revalidatePath(
    "/categories"
  );

  revalidatePath(
    "/transactions/new"
  );
}