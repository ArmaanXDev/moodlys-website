import { createAdminClient, isOrdersDatabaseConfigured } from "@/lib/supabase/admin";

export async function saveFormEnquiry(
  type: "wholesale" | "contact",
  fields: Record<string, string>,
): Promise<{ saved: boolean; id?: string }> {
  if (!isOrdersDatabaseConfigured()) return { saved: false };

  const admin = createAdminClient();
  if (!admin) return { saved: false };

  const { data, error } = await admin
    .from("form_enquiries")
    .insert({
      type,
      payload: fields,
      email_sent: false,
    })
    .select("id")
    .single();

  if (error) {
    console.error("form_enquiries insert failed:", error.message);
    return { saved: false };
  }

  return { saved: true, id: data.id as string };
}

export async function markFormEnquiryEmailed(id: string, resendMessageId: string) {
  const admin = createAdminClient();
  if (!admin) return;
  await admin
    .from("form_enquiries")
    .update({ email_sent: true, resend_message_id: resendMessageId })
    .eq("id", id);
}
