import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { toast } from "react-toastify";
import DashboardLayout from "../../layouts/DashboardLayout";
import BackButton from "../../components/atoms/BackButton";
import {
  useApplyReferralCodeMutation,
  useGetMyReferralsQuery,
  useSetReferralPhoneMutation,
  useClaimReferralRewardMutation,
} from "../../services/api";

const STATUS_LABEL = {
  pending_approval: "Under review",
  approved: "Approved - sending soon",
  processing: "Sending your data",
  credited: "Data sent",
  failed: "Being sorted out",
  rejected: "Not approved",
};

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "";

/**
 * Refer & Earn: share your code; when 5 people you referred have each placed a
 * paid order, you earn 1GB of data (sent to your phone number after approval).
 */
export default function Refer() {
  const { data, isLoading, isError, refetch } = useGetMyReferralsQuery();
  const [applyCode, { isLoading: applying }] = useApplyReferralCodeMutation();
  const [setPhone, { isLoading: savingPhone }] = useSetReferralPhoneMutation();
  const [claimReward, { isLoading: claiming }] = useClaimReferralRewardMutation();
  const [codeInput, setCodeInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");

  const shareLink = data?.code ? `${window.location.origin}/sign-up?ref=${data.code}` : "";
  const shareText = data
    ? `Join me on Nushopa! Sign up with my code ${data.code} and shop fresh farm produce: ${shareLink}`
    : "";

  const copy = async (text, done) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(done);
    } catch {
      toast.error("Couldn't copy. Please copy it manually.");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Nushopa", text: shareText });
        return;
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    copy(shareText, "Invite message copied");
  };

  const submit = (fn, value, ok) => async (e) => {
    e.preventDefault();
    try {
      await fn(value.trim()).unwrap();
      toast.success(ok);
    } catch (err) {
      toast.error(err?.data?.message || "Something went wrong. Please try again.");
    }
  };

  const progress = data ? Math.min(100, (data.qualified_count / data.target) * 100) : 0;

  return (
    <DashboardLayout>
      <Helmet>
        <title>Nushopa | Refer &amp; Earn</title>
      </Helmet>

      <div className="mx-auto w-full max-w-3xl font-workSans">
        <BackButton fallback="/" className="-ml-2" />
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">Refer &amp; Earn</h1>

        {isLoading && <p className="mt-6 text-gray-600">Loading...</p>}
        {isError && (
          <p className="mt-6 text-gray-700">
            Couldn&apos;t load your referrals.{" "}
            <button className="font-semibold text-mainGreen underline" onClick={refetch}>
              Try again
            </button>
          </p>
        )}

        {data && (
          <>
            <p className="mt-1 text-sm text-gray-600">
              When <strong>{data.target} people</strong> you refer each place an order and pay
              successfully, you get <strong>{data.reward_plan} of data</strong> on any Nigerian
              network, sent to your phone number once it&apos;s approved.
            </p>

            {/* Code + share */}
            <section className="mt-5 rounded-2xl bg-[#E6EDE3] p-5">
              <p className="text-xs uppercase tracking-wide text-[#1F3A26]">Your referral code</p>
              <p className="mt-1 text-3xl font-bold tracking-widest text-mainGreen" data-testid="referral-code">
                {data.code}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={() => copy(data.code, "Code copied")} className="rounded-full border border-mainGreen px-4 py-2 text-sm font-medium text-mainGreen">
                  Copy code
                </button>
                <button onClick={() => copy(shareLink, "Invite link copied")} className="rounded-full border border-mainGreen px-4 py-2 text-sm font-medium text-mainGreen">
                  Copy invite link
                </button>
                <button onClick={share} className="rounded-full bg-mainGreen px-4 py-2 text-sm font-medium text-white">
                  Share invite
                </button>
              </div>
            </section>

            {/* Progress */}
            <section className="mt-5 rounded-2xl border border-gray-200 p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Your progress</h2>
                <span className="text-sm text-gray-700">
                  {data.qualified_count} of {data.target} paid
                </span>
              </div>
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuemin={0} aria-valuemax={data.target} aria-valuenow={data.qualified_count}>
                <div className="h-full rounded-full bg-mainGreen" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 text-xs text-gray-600">
                A referral counts once that person has placed an order and paid for it.{" "}
                {data.remaining > 0
                  ? `${data.remaining} more to go.`
                  : "You've reached the goal!"}
              </p>

              {data.rewards.map((r) => (
                <div key={r.id} className="mt-3 rounded-lg bg-green-50 px-3 py-3 text-sm text-green-900">
                  <p>🎁 {r.plan} data reward: <strong>{STATUS_LABEL[r.status] || r.status}</strong></p>
                  {r.status === "pending_approval" && !r.claimed_at && (
                    <div className="mt-2">
                      <button
                        type="button"
                        disabled={claiming || !data.phone_on_file}
                        onClick={async () => {
                          try {
                            const result = await claimReward(r.id).unwrap();
                            toast.success(result?.message || "Reward claimed.");
                          } catch (err) {
                            toast.error(err?.data?.message || "Could not claim your reward.");
                          }
                        }}
                        className="rounded-full bg-mainGreen px-4 py-2 font-medium text-white disabled:opacity-50"
                      >
                        {claiming ? "Claiming…" : "Claim data reward"}
                      </button>
                      {!data.phone_on_file && <p className="mt-2 text-xs">Add your phone number below before claiming.</p>}
                    </div>
                  )}
                  {r.status === "pending_approval" && r.claimed_at && <p className="mt-1 text-xs">Claimed {fmtDate(r.claimed_at)} — waiting for review.</p>}
                </div>
              ))}
            </section>

            {/* Phone for the reward */}
            {!data.phone_on_file && (
              <form onSubmit={submit(setPhone, phoneInput, "Phone number saved")} className="mt-5 rounded-2xl border border-yellow-300 bg-yellow-50 p-5">
                <h2 className="text-base font-semibold text-gray-900">Add your phone number</h2>
                <p className="mt-1 text-sm text-gray-700">We need a Nigerian phone number to send your data reward to.</p>
                <div className="mt-3 flex gap-3">
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="e.g. 08031234567"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    required
                  />
                  <button disabled={savingPhone} className="rounded-lg bg-mainGreen px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                    Save
                  </button>
                </div>
              </form>
            )}

            {/* Enter someone's code */}
            {data.can_apply_code && (
              <form onSubmit={submit(applyCode, codeInput, "Referral code applied")} className="mt-5 rounded-2xl border border-gray-200 p-5">
                <h2 className="text-base font-semibold text-gray-900">Were you referred by someone?</h2>
                <p className="mt-1 text-sm text-gray-600">Enter their code before your first order so they get credit.</p>
                <div className="mt-3 flex gap-3">
                  <input
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="Referral code"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase"
                    required
                  />
                  <button disabled={applying} className="rounded-lg bg-mainGreen px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                    Apply
                  </button>
                </div>
              </form>
            )}

            {/* People referred */}
            <section className="mt-5 mb-10">
              <h2 className="text-lg font-semibold text-gray-900">People you referred ({data.signed_up_count})</h2>
              {data.referrals.length === 0 ? (
                <p className="mt-2 text-sm text-gray-600">No one yet. Share your code to get started.</p>
              ) : (
                <ul className="mt-2 divide-y divide-gray-100 rounded-2xl border border-gray-200">
                  {data.referrals.map((r) => (
                    <li key={r.id} className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="text-gray-900">{r.name}</span>
                      <span className={r.status === "qualified" ? "font-medium text-green-700" : "text-gray-500"}>
                        {r.status === "qualified" ? `Paid ${fmtDate(r.qualified_at)}` : "Signed up, no paid order yet"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
