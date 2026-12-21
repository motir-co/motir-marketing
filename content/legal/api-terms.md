---
title: Model API Terms of Use
version: 1.0.0
effectiveDate: 21 December 2026
status: approved
changeSummary: The first version of the terms for calling Motir's models from your own code and for the US-dollar API balance that pays for it.
---

# Model API Terms of Use

**These terms govern Motir's model API: calling the models in our catalog from your own
code, with a key you create, paid for from a US-dollar API balance.** The API is operated by
moooon B.V.

**They are one agreement, wherever you use it.** They apply in the same way whether you buy
balance and create keys on the gateway's website, do it in Motir settings, or only call the
API with a key somebody gave you.

How to call the API, what each refusal means and what every model costs are on the
[developer page]({{MODEL_API_DOCS}}).

---

## 1. Who is agreeing, and how

**moooon B.V.**, Menkemaborg 65, 8226 TB Lelystad, Netherlands, registered with the Dutch
Chamber of Commerce under KvK 97763144 ("**we**", "**us**"). "**You**" are the person using
the API and the organization whose balance pays for it.

**Creating a key or using the API accepts these terms.** If you do either for an
organization, you confirm you are authorised to bind it.

**The [Terms of Service](/legal/terms) still govern your Motir account.** Where they and
these terms say different things about the model API, these terms apply.

## 2. Your account, and who may act for an organization

**You need one Motir account.** The same account signs you in to the gateway's website and
to Motir, and you do not need a Motir AI plan.

**The balance and the keys belong to an organization, not to a person.** They are the same
balance and the same keys in both places. Only an **owner or an admin** of the organization
can buy balance, create keys or revoke them, and what they do binds the organization.

## 3. What you may do

You may use the API in your own software, including in products and services you offer to
other people. **You are responsible for that use**, including what your users send through
it.

**The [Acceptable Use Policy](/legal/acceptable-use) applies to everything you send to the
API and everything you do with what comes back**, as it applies to the rest of Motir.

You must not:

- **resell or hand on access to the API itself**, for example by giving third parties your
  keys or offering our API as if it were your own. Building your own product on it is fine;
- **get around a limit, a refusal or a suspension**, for example by using a second account
  or organization;
- **break the terms of the provider whose model you call.** Each provider sets its own rules
  for its models, and they apply to your calls as well.

## 4. Keeping your keys safe

**A key is a secret, and whoever holds it can spend your balance.** We show it once, when it
is created, and cannot show it again.

- Keep keys out of public code, web pages and apps that other people can inspect.
- Give a key an expiry date, a spending limit or a list of allowed models where you can.
- **If a key may have leaked, revoke it straight away.** Revoking stops new calls with that
  key and cannot be undone. Then tell us at **security@motir.co**.

**Calls made with your key are your calls**, and they are paid from your balance until the
key is revoked, except where the loss was caused by our own failure to protect it.

## 5. Your API balance

**Buying it.** You buy API balance in US dollars, by card, through our payment provider,
Stripe. The smallest purchase is $5.00. **We add a purchase fee of 5.5% of the amount, with a
minimum of $0.80**, shown as its own line before you pay. Your balance rises by the amount
you chose, without the fee.

**Spending it.** Each call is debited **at the model provider's own price** for that model
and what the call used, at the time of the call. We add no markup and no fee per call, per
token or per model. A provider can change its prices, and the
[developer page]({{MODEL_API_DOCS}}) shows the current ones.

**It is separate from Motir AI.** API balance pays only for the model API. Motir AI plans and
credits cannot pay for API calls, and API balance cannot pay for Motir AI. We give no free
balance.

**When it runs out.** We refuse new calls until you buy more. The cost of a call is known only
when it finishes, so calls already running can take the balance below zero. Your next purchase
makes up that difference first.

**Refunds.** We offer no refund policy of our own for API balance or its purchase fee. A
purchase can be refunded only as Stripe allows. **This does not limit any right to a refund or
to withdraw that the law gives you**, including as a consumer.

## 6. Spending limits and rate limits

**You can set a dollar limit on a key** when you create it. It covers the whole life of the
key, and once the key has spent that much we refuse its new calls. As with the balance, calls
already running can take a key slightly past its limit.

**We limit how fast the API can be called**, for each key and for each network address, and
how many active keys an organization can hold. We may change these limits to protect the
service. A call past the rate limits is refused.

**These limits do not replace watching your spend.** You can see it for each key and model
where you manage your keys.

## 7. What happens to what you send

**We pass each call to the provider of the model you chose, and return its answer to you.**
The [Model providers](/legal/model-providers) page lists the providers, where they process
content, how long they keep it and whether they train on it. The
[subprocessor list](/legal/subprocessors) gives the basis for each transfer.

**We do not train on what you send or what comes back.** Neither Motir nor its gateway uses
API content to train, fine-tune or evaluate a model.

**A provider follows its own terms, and some providers do train on what they receive.** We
cannot make a provider behave differently. Read its row before you send it anything
confidential or personal, and choose a different model if its answer does not suit you.

**What we keep is a usage record, not your content**: the key, the model, the time, the amount
used and its cost.

**You are responsible for what you send.** You need the right to send it to us and to the
provider you chose, and where it contains personal data, a lawful basis for doing so. If you
need a data-processing agreement, ours is at [/legal/dpa](/legal/dpa).

**The answers are generated.** They can be wrong, incomplete or the same as somebody else's.
Check them before you rely on them.

## 8. No promise of availability

**We promise no service level for the API**: no uptime, speed or capacity. It depends on
providers we do not control. A provider can fail, change a model or withdraw it, and we can
add or remove models.

## 9. Suspension and revocation

**You can revoke any of your keys at any time.**

**We may revoke a key or suspend an organization** that breaches these terms or the
[Acceptable Use Policy](/legal/acceptable-use), that creates a security or legal risk, or
where the law or a provider requires it. Except where the matter is serious, urgent or
unlawful, we will tell you first and give you a chance to fix it.

**Suspending an organization revokes all its keys.** While it is suspended, it cannot buy
balance or create keys. If we lift the suspension, the old keys stay revoked and you create
new ones.

**If you think we got it wrong**, write to **legal@motir.co** and a person will review it.

## 10. Ending this agreement

**You may stop at any time** by revoking your keys and no longer using the API.

**Deleting your organization ends its use of the API.** Its keys stop working and any balance
left can no longer be spent, so use what you want to use first. We keep the purchase and
balance records the law requires us to keep.

**We may end these terms or stop offering the API.** We will give reasonable notice, except
where §9 lets us act at once.

What is owed when the agreement ends is still owed, and §7, §11 and §12 continue to apply.

## 11. Warranties and liability

The API is provided **"as is"**. To the extent the law permits, we exclude implied warranties
of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant
uninterrupted or error-free operation, or that an answer is accurate.

### If you are a business

- **We are not liable** for indirect or consequential loss, loss of profits, revenue or
  goodwill, or lost or corrupted data.
- **Our total liability** under these terms in any twelve-month period is limited to what you
  paid us for API balance, purchase fees included, in that period, or **EUR 100** if you paid
  nothing.

### If you are a consumer

**The limits above are written for business customers, and we do not rely on them against a
consumer where Dutch consumer-protection law would treat them as unreasonably onerous**
(Articles 6:233(a) and 6:237 BW). Your statutory rights are unaffected, and our liability to
you is limited only so far as the law actually permits.

### What is never excluded, whoever you are

Nothing in these terms excludes or limits our liability for:

- death or personal injury caused by negligence;
- fraud or fraudulent misrepresentation;
- **damage caused by intent or conscious recklessness — _opzet of bewuste roekeloosheid_ — on
  the part of moooon B.V. or the members of its executive management** (see also
  Article 6:248(2) BW);
- anything else the law does not permit to be limited or excluded.

## 12. Governing law and disputes

These terms are governed by **the law of the Netherlands**, and disputes are subject to the
exclusive jurisdiction of the courts of moooon B.V.'s registered seat.

**If you are a consumer in the EU, that does not take anything away from you.** You keep the
protection of the mandatory rules of your country of habitual residence (Rome I, Article 6),
and you may bring proceedings in — and may generally only be sued in — the courts of your own
domicile (Brussels I bis, Article 18). Where those rules conflict with the paragraph above,
they win.

## 13. Changes to these terms

We may update these terms. Each version carries a version label and an effective date.

**We will notify you of a material change before it takes effect.** If you do not accept it,
stop using the API and revoke your keys before that date. Clarifications and corrections take
effect when published.

---

**Questions:** legal@motir.co · **Privacy:** privacy@motir.co · **Abuse and security:**
security@motir.co
