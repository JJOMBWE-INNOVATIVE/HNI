import crypto from "crypto";

export type SandboxPaymentInput = {
  amount: number;
  memberId?: string | null;
  savingsGroupId?: string | null;
  flow: "MEMBER_TO_GROUP" | "GROUP_TO_HNI";
  method: "MOBILE_MONEY" | "BANK_TRANSFER";
};

export type SandboxPaymentResult = {
  status: "success";
  reference: string;
  provider: "sandbox";
};

export async function sandboxPay(
  input: SandboxPaymentInput
): Promise<SandboxPaymentResult> {
  // Simulate async provider delay
  await new Promise(res => setTimeout(res, 500));

  return {
    status: "success",
    reference: `SANDBOX-${crypto.randomUUID()}`,
    provider: "sandbox",
  };
}
