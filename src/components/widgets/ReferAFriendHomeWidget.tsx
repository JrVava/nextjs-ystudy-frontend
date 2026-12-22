"use client";

import React, { useState } from "react";
import Link from "next/link";
import { submitHomeReferAFriend } from "@/services/partner.service";
import { Toast } from "@/components/ui/Toast";

export default function ReferAFriendHomeWidget() {
  const [yourName, setYourName] = useState("");
  const [yourEmail, setYourEmail] = useState("");
  const [friendName, setFriendName] = useState("");
  const [friendPhone, setFriendPhone] = useState("");
  const [permission, setPermission] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitted(false);
    setSuccessMsg(null);

    if (!yourName.trim() || !yourEmail.trim() || !friendName.trim() || !friendPhone.trim()) {
      setErrorMsg("Please fill in your details and your friend's contact details.");
      return;
    }

    if (!permission) {
      setErrorMsg("Please confirm you have their permission to share these details with YStudy.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await submitHomeReferAFriend({
        yourName: yourName.trim(),
        yourEmail: yourEmail.trim(),
        friendName: friendName.trim(),
        friendPhone: friendPhone.trim(),
        is_agree: permission,
      });

      if (res && res.success === false) {
        setErrorMsg(res.message || "Submission failed. Please try again.");
        return;
      }

      const confirmation =
        res?.message || "Thanks! Your referral has been received and our team will contact your friend.";

      try {
        const key = "ystudyWorkflowSubmissions";
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        const list = Array.isArray(existing) ? existing : [];
        list.unshift({
          type: "home-refer-a-friend",
          date: new Date().toISOString(),
          data: {
            yourName: yourName.trim(),
            yourEmail: yourEmail.trim(),
            friendName: friendName.trim(),
            friendPhone: friendPhone.trim(),
            is_agree: permission,
          },
        });
        localStorage.setItem(key, JSON.stringify(list.slice(0, 20)));
      } catch (storageErr) {
        console.error("[ReferAFriendHomeWidget] Failed to save referral to localStorage:", storageErr);
      }

      setYourName("");
      setYourEmail("");
      setFriendName("");
      setFriendPhone("");
      setPermission(false);
      setSuccessMsg(confirmation);
      setSubmitted(true);
      setToastMessage(confirmation);
    } catch (err) {
      console.error("[ReferAFriendHomeWidget] Error submitting referral:", err);
      setErrorMsg("Failed to submit your referral. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ys-refer-wrap">
      <form className="ys-refer-card" onSubmit={handleSubmit}>
        <div className="ys-refer-form-grid">
          <div className="ys-refer-field">
            <label htmlFor="ys-refer-your-name">Your name</label>
            <input
              id="ys-refer-your-name"
              name="yourName"
              type="text"
              placeholder="e.g. Sarah"
              required
              value={yourName}
              onChange={(e) => setYourName(e.target.value)}
            />
          </div>
          <div className="ys-refer-field">
            <label htmlFor="ys-refer-your-email">Your email</label>
            <input
              id="ys-refer-your-email"
              name="yourEmail"
              type="email"
              placeholder="you@example.com"
              required
              value={yourEmail}
              onChange={(e) => setYourEmail(e.target.value)}
            />
          </div>
          <div className="ys-refer-field">
            <label htmlFor="ys-refer-friend-name">Friend&apos;s name</label>
            <input
              id="ys-refer-friend-name"
              name="friendName"
              type="text"
              placeholder="Their name"
              required
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
            />
          </div>
          <div className="ys-refer-field">
            <label htmlFor="ys-refer-friend-phone">Friend&apos;s phone / WhatsApp</label>
            <input
              id="ys-refer-friend-phone"
              name="friendPhone"
              type="tel"
              placeholder="07XXX XXX XXX"
              required
              value={friendPhone}
              onChange={(e) => setFriendPhone(e.target.value)}
            />
          </div>
        </div>

        <label className="ys-refer-permission" htmlFor="ys-refer-permission">
          <input
            id="ys-refer-permission"
            name="permission"
            type="checkbox"
            checked={permission}
            onChange={(e) => setPermission(e.target.checked)}
          />
          <span>I have their permission to share these details with YStudy.</span>
        </label>

        {errorMsg && <p className="ys-refer-error">{errorMsg}</p>}
        {submitted && !errorMsg && (
          <p className="ys-refer-success">
            {successMsg || "Thanks! Your referral has been received and our team will contact your friend."}
          </p>
        )}

        <div className="ys-refer-actions">
          <button type="submit" className="btn orange sm" disabled={submitting}>
            {submitting ? "Sending..." : "Refer my friend →"}
          </button>
          <Link href="/partners/refer-a-friend" className="btn white sm ys-refer-secondary-btn">
            How the reward works
          </Link>
        </div>

        <p className="ys-refer-footnote">
          Free · one £50 reward per friend who enrols · we never contact them without permission
        </p>
      </form>

      <Toast
        message={toastMessage}
        visible={toastMessage !== null}
        onDismiss={() => setToastMessage(null)}
      />
    </div>
  );
}
