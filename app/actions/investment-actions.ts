"use server";

import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateInvestment(
  formData: FormData
) {
  const id = formData.get("id") as string;

  const transactionId =
    formData.get(
      "transactionId"
    ) as string;

  const name = formData.get(
    "name"
  ) as string;

  const units = Number(
    formData.get("units")
  );

  const buyPrice = Number(
    formData.get("buyPrice")
  );
  const purchaseDate =
  formData.get(
    "purchaseDate"
  ) as string;

  const amount =
    units * buyPrice;

  const { supabase, user } = await requireUser();

  const { error } =
    await supabase
      .from("investments")
      .update({
  name,
  units,
  buy_price:
    buyPrice,
  purchase_date:
    purchaseDate,
})
      .eq("id", id)
      .eq("user_id", user.id);

  if (error) {
    throw error;
  }

  await supabase
  .from("transactions")
  .update({
    title: `Buy ${name}`,
    amount,
    transaction_date:
      purchaseDate,
  })
    .eq(
      "id",
      transactionId
    )
    .eq("user_id", user.id);

  revalidatePath(
    "/investments"
  );
  revalidatePath(
    "/transactions"
  );
  revalidatePath(
    "/accounts"
  );
  revalidatePath("/");
}


export async function deleteInvestment(
  formData: FormData
) {
  const id = formData.get(
    "id"
  ) as string;

  const transactionId =
    formData.get(
      "transactionId"
    ) as string;

  const { supabase, user } = await requireUser();

  await supabase
    .from("transactions")
    .delete()
    .eq(
      "id",
      transactionId
    )
    .eq("user_id", user.id);

  await supabase
    .from("investments")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath(
    "/investments"
  );
  revalidatePath(
    "/transactions"
  );
  revalidatePath(
    "/accounts"
  );
  revalidatePath("/");
}