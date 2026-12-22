import { encrypt, decrypt } from "@/lib/crypto";
import api from "@/lib/api";

export type PartnerFormModule =
  | 'becomeAnAdviser'
  | 'influencers'
  | 'affiliatePartners'
  | 'business'
  | 'referAFriend'
  | string;

export type BecomeAnAdviserModule = PartnerFormModule;

export interface PartnerFormPayload {
  module?: PartnerFormModule;
  fullName: string;
  email: string;
  phone?: string;
  bestDescription?: string;
  audienceEnquiry?: string;
}

export interface HomeReferAFriendPayload {
  yourName: string;
  yourEmail: string;
  friendName: string;
  friendPhone: string;
  is_agree: boolean;
}

export type BecomeAnAdviserPayload = PartnerFormPayload;

export interface FormSubmitResponse {
  success: boolean;
  message?: string;
  id?: string;
}

async function postEncryptedPartnerPayload(
  endpoint: string,
  payload: PartnerFormPayload | HomeReferAFriendPayload,
  label: string
): Promise<FormSubmitResponse | null> {
  try {
    const encryptedBody = encrypt(payload);
    const res = await api.post(endpoint, { data: encryptedBody });

    const json = res.data;
    if (!json || !json.data) {
      return null;
    }

    const decrypted = decrypt(json.data);
    return decrypted || null;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error(`[partner.service] Error submitting ${label}:`, msg);
    throw error;
  }
}

export async function submitPartnerForm(
  payload: PartnerFormPayload
): Promise<FormSubmitResponse | null> {
  return postEncryptedPartnerPayload("/frontend/partner-form", payload, "partner form");
}

export async function submitHomeReferAFriend(
  payload: HomeReferAFriendPayload
): Promise<FormSubmitResponse | null> {
  return postEncryptedPartnerPayload("/frontend/home-refer-a-friend/add", payload, "home refer-a-friend form");
}

// Backwards compatibility alias
export const submitBecomeAnAdviser = submitPartnerForm;
