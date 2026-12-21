---
title: Privacy Policy
version: 1.3.0
effectiveDate: TBD
status: approved
changeSummary: The policy now also covers the gateway's website and the model API — signing in there with your Motir account, API balance purchases, API keys, what we keep about each call, and how the content you send goes through our gateway to the model provider you choose.
---

# Privacy Policy

**This policy covers the hosted Motir service, operated by moooon B.V.:** the application
at `app.motir.co`, the gateway's website at `gateway.motir.co`, and the model API at
`gateway-selfserve.motir.co`, which you call from your own code with a key you create.

**It does not cover a self-hosted installation.** Motir's project-management core is open
source, and anyone can run it on their own infrastructure. If you are using such an
install, **your data never reaches moooon B.V.**, the operator of that install is the
controller, and this document does not describe what they do. Ask them.

---

## 1. Who is responsible

The controller for the hosted service is:

**moooon B.V.**
Menkemaborg 65, 8226 TB Lelystad, Netherlands
Registered with the Dutch Chamber of Commerce under KvK 97763144

Contact for anything in this policy: **privacy@motir.co**

**We have not appointed a Data Protection Officer.** Article 37(1) of the GDPR requires
one where an organisation is a public authority, where its core activities involve
regular and systematic monitoring of individuals on a large scale, or where they involve
large-scale processing of special-category or criminal-offence data. None of those
describes us: we host a project-management tool for the customers who sign up for it, we
do not track people across other services, our analytics does not identify individuals,
and we do not collect special-category data. Write to `privacy@motir.co` and a person
will answer.

## 2. What we collect

### You give us

|                          |                                                                                                                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Account**              | Your name and email address, and a hash of your password — we never store the password itself. If you sign in with Google, we receive your Google account identifier, name and email instead |
| **Two-factor details**   | If you enable it: your authenticator secret and recovery codes, held encrypted                                                                                                               |
| **Your work**            | Everything you put into Motir — workspaces, projects, work items, comments, custom fields, and any personal data you choose to place in them                                                 |
| **Attachments**          | Files you upload, and their metadata                                                                                                                                                         |
| **Public contributions** | If you take part in a public project, your submitted requests, comments and votes, shown with your name                                                                                      |
| **AI prompts**           | The text you send to the planning features, and the work-item content you ask them to reason over — **only when you use those features**                                                     |

### We generate

|                               |                                                                                                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Activity records**          | Who changed what and when, which is a product feature as much as a log                                                                                                     |
| **Usage and metering**        | For AI features and billing entitlements                                                                                                                                   |
| **Service and security logs** | Including IP address and browser user-agent, for operating and defending the service                                                                                       |
| **Email delivery metadata**   | Whether a message we sent you was delivered                                                                                                                                |
| **Connected apps**            | For each app you sign into with your Motir account — such as Claude — its name, the workspace and permissions you approved, and when you connected it and it was last used |

### When you use the gateway's website or the model API

**You sign in to the gateway's website with the same Motir account** you use at
`app.motir.co`. There is no second account and no second password. The website reads your
name, your email address and the organizations you belong to from that account, and keeps
your sign-in in a cookie in your browser (see the [Cookie Policy](/legal/cookies)).

|                       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **API balance**       | Your organization's US-dollar balance, and a log of every entry that changed it: the amount, the balance after it, and when                                                                                                                                                                                                                                                                                                                                                                                   |
| **Purchases**         | For each purchase of API balance: the amount, our fee, the total, whether it was paid, when, and the payment processor's reference for it                                                                                                                                                                                                                                                                                                                                                                     |
| **API keys**          | For each key: its name, the organization it belongs to, when it was created and last used, whether it is active, and the limits you chose to set — an expiry date, a dollar quota, a list of allowed models. We show you the key's secret once, when you create it                                                                                                                                                                                                                                            |
| **A record per call** | In our billing records: your organization, which key was used, the model, the input and output token counts with their cache breakdown (or, for a model not priced by token, the unit and quantity), the provider's price for the call in millionths of a US dollar, the balance entry it produced, and when. In our gateway's own log: the token counts, the model name, the provider channel that served it, the key and organization, how long it took and when, with a note of the rate it was charged at |

**Neither Motir nor its gateway keeps a transcript of your prompt or the model's answer.**
Both records above are measurements of a call, not its content. **One exception, which we
would rather state than leave out:** if a call makes our gateway crash, the error report
written to our service logs can include the content of that one request. It is deleted
with those logs (§6).

### From others

Only what you ask us to fetch, or what an app you connect sends us. If you connect a
repository or import from another tool, we receive the data that connection covers.
**A workspace that connects nothing receives nothing from anywhere.**

**An AI client you connect — such as Claude — sends us the requests it makes for you**:
which action it wants to take in Motir, and with what details. **It does not send us your
conversation with it**, and we never receive that conversation: we see only the requests
it makes to Motir and what Motir answers.

### What we do not collect

No special-category data (Article 9) and no criminal-offence data (Article 10) is asked
for, and none is inferred. The product has no notion of them, so please do not put them
into work-item content. We do not buy data about you, and we do not build advertising
profiles.

## 3. Why, and on what legal basis

| Purpose                                                                                                            | Basis                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Providing the service — your account, your workspaces, your content                                                | **Contract** (Art. 6(1)(b))                                                                                                                                                                                    |
| Sending service email — invitations, password resets, notifications you asked for                                  | **Contract**                                                                                                                                                                                                   |
| Billing and metering                                                                                               | **Contract**, and **legal obligation** for records we must retain                                                                                                                                              |
| Keeping the service secure and available — logs, rate limiting, abuse prevention                                   | **Legitimate interests** (Art. 6(1)(f)): running a service that is not abused, balanced against your interest in not being over-monitored, which is why these logs are short-lived and not used to profile you |
| Aggregate, cookieless product analytics                                                                            | **Legitimate interests**: understanding which features are used, with no individual identified                                                                                                                 |
| Providing the model API — your API balance, your keys, metering and serving your calls, and billing your purchases | **Contract**, and **legal obligation** for the purchase and balance records we must retain                                                                                                                     |
| Running AI features when you invoke one                                                                            | **Contract** — you asked for the result                                                                                                                                                                        |

**We do not rely on consent for anything today**, which is why there is no consent banner.
If a future feature needs consent, we will ask for it then, and you will be able to say no
without losing anything you have now.

## 4. Who else sees it

We use a small number of companies to run the service. **The complete, current list —
with each company's purpose, what it reaches, and where it is — is published at
[/legal/subprocessors](/legal/subprocessors)**, and this section does not duplicate it:
one list, kept accurate, is worth more than two that can drift apart.

We describe them here by **category**, and the linked list names the companies. That
split is deliberate: Article 13(1)(e) asks for _"the recipients or categories of
recipients"_, and a category stays true when a vendor is added, replaced or removed —
which a second copy of the vendor list does not. This page has one enumeration and it is
not on this page.

| What it does                                                                | Reaches                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Hosting, database and object storage**                                    | Everything you store in Motir                                                                                                                                                                                               |
| **Background job processing**                                               | Job payloads, which reference your work items and may carry their content                                                                                                                                                   |
| **Transactional email**                                                     | The recipient address, name and message body                                                                                                                                                                                |
| **Error monitoring**                                                        | Error and performance events, including the IP address and browser user agent of the session that hit the error                                                                                                             |
| **Product analytics**                                                       | Page-level usage events. Cookieless, and no individual is identified                                                                                                                                                        |
| **AI features — only when you use one**                                     | The text you send, and the work-item content you ask the planner to reason over. It goes through our own gateway to an upstream model provider, and to a search provider where a lookup is part of the answer               |
| **The model API — only when you call it**                                   | The content of your own call: what you send and the model's answer. It goes through our own gateway to the upstream model provider that serves the model you asked for                                                      |
| **Payments — only if you buy something**                                    | Your billing contact details, and what you bought and paid: a subscription, or API balance and our fee. You enter card details on the payment processor's own page, and they never reach us. It is on the subprocessor list |
| **Sign-in with Google — only if you choose it**                             | Your Google account identifier, name and email                                                                                                                                                                              |
| **Integrations you connect yourself** — GitHub, GitLab, Jira, Linear, Plane | Only what that connection covers, and only for the workspace that authorised it                                                                                                                                             |
| **AI clients you connect yourself** — such as Claude                        | Only the one workspace you chose when you approved it, and only within the permissions you granted. It acts as you, so it can never do more than you could do yourself                                                      |

**An AI client you connect is your choice and your service, not ours.** You add it in that
client, sign in with your Motir account and approve one workspace and a set of permissions.
Every change it makes is recorded as your change, like any other. **You can see every
connected app, and revoke any of them, under Connected apps on Settings → Account → Tokens
in Motir**; revoking ends its access at its next request. The client's provider — for
example Anthropic, for Claude — serves you under its own terms with you. It is not acting
as our subprocessor when you connect it, which is why that connection adds nothing to the
subprocessor page: we send it nothing beyond Motir's answers to the requests it makes for
you.

**When you call the model API, you choose the recipient.** The content you send goes
through Motir's own gateway to the upstream provider that serves the model you asked for,
and that provider's own terms govern what it does with it. The
[model-provider list](/legal/model-providers) names each provider, how long it keeps a
prompt and whether it trains on one — **some do**. If you send other people's personal
data in a call, you decide which provider receives it.

**We do not sell your data. We do not use your content to train machine-learning models,
ours or anyone else's.**

## 5. Sending data outside the EEA

Several of those companies are in the United States. Each such transfer is made under a
mechanism permitted by Chapter V of the GDPR — the recipient's certification under the
EU–US Data Privacy Framework, or Standard Contractual Clauses. **The basis for each
company is recorded on the subprocessor page**, per company rather than as a blanket
statement.

> **⚠️ One is unresolved and we are not going to paper over it.** The upstream provider
> behind our AI features does not yet have a recorded transfer basis, and the question is
> a real one rather than paperwork. **Until it is settled, this policy will not claim
> that it is.** The subprocessor page carries the detail.

## 6. How long we keep it

|                                   |                                                                                                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Account and workspace content** | While your account is open. After you delete it, we erase or anonymise within **30 days**, except where something below applies                                                                                                            |
| **Billing records**               | Kept as long as tax and accounting law requires, which in the Netherlands is generally **seven years**. For the model API these are your organization's API balance, the log of its entries and its purchase records                       |
| **Model API call records**        | Kept while your organization exists. When it is erased, our per-call usage records and your API keys are deleted, and the gateway's own log rows have the organization and the key removed, so they no longer show whose call each one was |
| **Security and service logs**     | Short-lived — kept only as long as they are useful for operating and defending the service                                                                                                                                                 |
| **Backups**                       | Rotated on their own schedule and overwritten in the ordinary course. Data present only in a backup is not restored to active use                                                                                                          |
| **Shared contributions**          | See below                                                                                                                                                                                                                                  |

**Shared contributions are the case worth stating plainly.** Work you did inside a
workspace or project that other people share — the **work items you reported or were
assigned**, the **comments you wrote**, and the changes you made to them — is not simply
erased when you delete your account, because it is part of a record other people took part
in and still depend on. We **anonymise** it: your name, email address and picture are
removed from the profile every one of those attributions is read through, so they show a
former member instead of you, and the work itself stays where it is. **This applies whether
the project is public or private to a team.**

**What we do not do is delete other people's work in order to take your name off it.** A
work item a team is depending on belongs to the project; the name on it belongs to you. So
the name goes and the item stays. **Where you were the only member of a workspace, there is
no one else's work to keep, and the workspace goes with your account.**

**One case delays an erasure rather than limiting it.** If you are the last owner of an
organization that other people are still members of, we cannot close your account without
leaving that organization with nobody able to run it. You cannot start a deletion in that
position, and if you end up in it during the thirty days, the erasure waits rather than
proceeding — it completes as soon as somebody else takes the owner role. **Nothing is kept
that would otherwise be erased.**

## 7. Your rights

You have the right to **access** your data, to **correct** it, to **erase** it, to
**receive it in a portable form**, to **restrict** or **object to** processing, and to
**withdraw consent** where we rely on it.

**The product provides these directly.** [In your account settings]({{DATA_PRIVACY_PANE}}) you
can export your personal data and request deletion of your account, without asking anyone. That is
deliberate: a right you have to write a letter to exercise is a weaker right.

For anything the product cannot do, write to **privacy@motir.co**. We answer within one
month, and will tell you if we need longer.

**If you are unhappy with how we handle it**, you can complain to a supervisory authority.
In the Netherlands that is the **Autoriteit Persoonsgegevens**; if you live elsewhere in
the EEA, your own national authority.

## 8. Automated decision-making

**We do not make decisions about you by automated means that produce legal or similarly
significant effects.** Motir's AI features generate plans and suggestions about your
_work_ — they do not evaluate _you_, and nothing in the product decides anything about a
person automatically.

## 9. Children

Motir is a tool for work and is not directed at children. We do not knowingly collect
data from anyone under 16. If you believe a child has given us data, write to
`privacy@motir.co` and we will delete it.

## 10. Security

We describe our measures in the [Data Processing Agreement](/legal/dpa) §5, which is the
same set applied to everyone. In short: encryption in transit, tenant isolation enforced
in the database rather than only in application code, optional two-factor authentication,
least-privilege access by role, backups with a tested restore, and production credentials
held as platform secrets.

No service can promise perfect security. **If a breach affects your personal data and is
likely to result in a high risk to you, we will tell you**, as Article 34 requires.

## 11. Cookies

See the [Cookie Policy](/legal/cookies) for every cookie the service sets and why.
Summary: they are all strictly necessary or functional, there is no advertising or
tracking cookie, and therefore no consent banner.

## 12. Changes

We update this policy when what we do changes. It carries a version and an effective date
at the top so you can see which one you read. **For a change that materially affects your
rights, we will tell you** rather than relying on you noticing — and where the change
affects the terms you accepted, you will be asked to review them.

---

**Contact:** privacy@motir.co
