=== behavioral ===
# What interviewers check

Technical skill gets you to the final round; behavioural answers often decide the offer. Questions that start "Tell me about a time when…" are not really about the story. The interviewer is collecting evidence of **ownership**, **communication**, **teamwork**, **judgement** and **learning**, because how you acted before is the best available predictor of how you will act in the job. A good answer is specific, makes your own part clear, and ends with a result and a lesson.

# Decode the question first

Each question family looks for one quality. Name it to yourself before you answer, then choose the story that shows it best.

| Question family | Quality tested |
| --- | --- |
| A hard problem or bug | Technical ownership |
| A failure | Honesty and learning |
| A disagreement | Listening and using evidence |
| A tight deadline or changing scope | Prioritisation |
| Learning something new quickly | Learning speed |
| Persuading without authority | Influence |
| An unclear goal | Handling ambiguity |

# STAR, and where to spend your time

- **Situation** and **Task**: two or three sentences together.
- **Action**: most of the answer. What *you* did and why, using "I". Credit the team, but make your part unmistakable.
- **Result**: a number against a baseline, or a concrete before-and-after, and what you learned.

Aim for about two minutes. Spoken English runs at roughly 150 words a minute, so a two-minute story is about 300 words.

## Worked example: a timed answer

"Tell me about a technical problem you solved." Situation, 15 seconds: a product search service was timing out at peak hours. Task, 10 seconds: I owned bringing median latency under 60 ms. Action, 75 seconds: I profiled the service, found that 70% of the time went to recomputing embeddings, added a cache with a one-hour expiry and moved ranking to batch scoring, testing each change separately. Result, 20 seconds: median latency fell from 120 ms to 45 ms and the timeouts stopped; I now profile before optimising. The total is 120 seconds and the action is 75 / 120 ≈ 63% of it, which is the right balance.

# Prepare six stories

Write each down as bullet points, then practise aloud. One story can answer several questions.

1. The project you are proudest of.
2. A hard technical problem or bug.
3. A failure and what changed afterwards.
4. A disagreement with a colleague or customer.
5. A tight deadline or changing requirements.
6. Teaching, mentoring or leading without authority.

Before a specific interview, draw a table of your stories against the qualities the job description stresses. Every stressed quality needs **two** stories, because one may already have been used in an earlier round.

## Worked example: checking coverage

A role stresses shipping to production, working with product managers and mentoring. Three of your six stories show shipping, two show mentoring, and only one shows working with product managers. That quality needs one more story, so you reframe the fraud-model launch to bring out how you agreed the scope with the product manager. With a week to prepare, 1.5 hours a day gives 10.5 hours: enough to rewrite, time and rehearse each story twice.

# Turning CV lines into stories

Anything on your CV can be asked about in depth. For every line, know the goal and the constraint, what exactly you built and what others built, why that approach, how you measured success, and what went wrong. Replace duties with evidence: "worked on a recommender" becomes "built the retrieval stage; recall@50 rose from 0.31 to 0.42, about 35% relative". Be precise about relative and absolute changes: 0.40 to 0.50 is a 25% relative gain, not 50%. If you cannot defend a line, prepare it or remove it.

# Hard questions

- **Failure:** a real one with a recovery. Own your part, state any facts about others neutrally, and end with what you now do differently.
- **Conflict:** describe both sides fairly; show you listened, used evidence and kept the relationship.
- **Weakness:** a real, non-critical one, with evidence of what you are doing about it. "My estimates were about 40% too low; I now split work into day-sized pieces and the gap is down to 15%" beats "I am a perfectionist".
- **"Tell me about yourself":** ninety seconds: present role and focus, two relevant achievements, and why this role.
- **Unknown answers:** think aloud, state assumptions and reason from what you know.

# Questions to ask them

"No questions" sounds uninterested. Ask what success looks like in the first six months, how the team decides what to build and how to evaluate it, what the hardest current problem is, and what the next steps are.

# Common mistakes

- Three minutes of background and twenty seconds of action.
- "We" throughout, so the interviewer cannot tell what you did.
- No result, or a result with no number or concrete change.
- Blaming a colleague or manager.
- Answering with "I would…" when asked what you did.
- Sharing confidential names or figures instead of anonymising them.
- A memorised script that breaks when the question changes slightly, or one story used for everything.

# Delivery

Speak a little slower than feels natural and pause instead of saying "um". If you need time, say so. Record yourself once and listen for pace and filler words; then use the mock interview on this topic.

# Check yourself

- In a two-minute STAR answer, roughly how long should the action take? *More than half: about 60 to 80 seconds.*
- A metric rose from 0.50 to 0.60. What is the relative improvement? *20%.*
- Why prepare two stories for each quality the role stresses? *So you still have fresh evidence if one story was already used in another round.*

=== egypt-remote ===
# Two markets

Wherever you live, you can usually target two markets: employers in your own country, and employers abroad who hire remotely. Neither requires you to relocate. The two reward slightly different things. Local employers can check your university and past employers and often value referrals and in-person networks; remote employers cannot easily check either, so they lean on **proof of work**, clear writing and practical details such as time-zone overlap and the hiring arrangement. A steady weekly routine that covers both markets, and measures what works, beats bursts of untargeted applications.

# Employers in your local market

Kinds of organisation that hire AI engineers in most countries:

- **Product companies and software houses**, including those that build software for manufacturing, vehicles, health or retail.
- **Multinational R&D and service centres.**
- **Start-ups** in fintech, e-commerce, health and logistics.
- **Outsourcing and consulting firms** that place engineers on client projects.
- **Telecom operators, banks and insurers**, for data science and analytics.
- **Universities, research institutes and the public sector.**

Look on professional networks, the job boards popular in your country, company career pages, alumni networks and local AI communities. Referrals are the most effective route, so tell people you are looking.

# Remote roles with employers abroad

| Arrangement | How it works | Notes |
| --- | --- | --- |
| Independent contractor | You invoice the client | Flexible; you handle your own taxes and insurance |
| Employer of record | A third party employs you locally for the client | Employment contract and local benefits |
| Local entity | The company has a registered office in your country | Standard local employment |
| Talent platforms | You pass their vetting and are matched to clients | Competitive entry, steady work afterwards |

Not every arrangement is available everywhere. Ask the employer early, ideally at the recruiter screen, which one they would use for your country, and check how each is treated where you live.

# Read the posting carefully

- "Remote" followed by one country normally means residents of that country only.
- Look for "Worldwide", "Anywhere", your region, or a time-zone range that includes yours. A post for UTC−1 to UTC+3 includes UTC+2; one for UTC+4 to UTC+8 does not.
- Work out the overlap between your working day and the team’s, and state it as a number.

## Worked example: hours of overlap

A team works 09:00 to 17:00 at UTC−5 and you live at UTC+2, seven hours ahead. On your clock their day runs from 16:00 to midnight. If you keep 09:00 to 17:00, the overlap is one hour, which is too little for most teams. Shift your day to 12:00 to 20:00 and the overlap becomes four hours, 16:00 to 20:00. In the application you can then say: "I work 12:00 to 20:00 my time, giving four hours of overlap with your day, and I use written updates for the rest." For a team only three hours behind you, core hours of 10:00 to 14:00 become 13:00 to 17:00 on your clock and fit an ordinary day completely.

# Make your profile credible abroad

- A one- or two-page CV with measurable results, in the language the team works in.
- Two or three clean, documented projects, at least one with a **live demo** and a one-command setup.
- Project descriptions a stranger can check: "92% recall at a 5% false-alarm rate on 1,200 held-out images, 25 ms per image on a laptop processor" says far more than "defect detection with deep learning".
- A headline that names your speciality, and clear writing everywhere. Remote teams judge you by your messages.

# Track your numbers

## Worked example: a measured week

Suppose last month untailored applications brought 1 reply in 40 (2.5%), tailored local ones 2 in 10 (20%), tailored remote ones 1 in 10 (10%) and referrals 1 in 2 (50%). A week of 10 tailored local applications, 8 tailored remote ones and 2 referral requests should bring about 2 + 0.8 + 1 ≈ 4 replies, against about 0.5 from 20 untailored applications. Budgeted at 45 minutes per tailored application, 15 per referral request, three hours on a public project and two 30-minute mock interviews, the week costs about 8.25 hours. Your own rates will differ; record them and shift time towards what works.

# Offers, paperwork and safety

- Get the currency, gross or net, payment date and method, transfer fees, notice period and ownership of work in writing.
- Compare the **whole package**, not the headline: paid leave, notice, equipment, learning budget and contract length. An offer with ten more days of leave and four weeks’ notice instead of one can be worth more than a slightly higher headline.
- Rules for contractors and employees differ by country and change over time. Confirm your own situation with a local accountant or your tax authority; this guide gives no figures.
- Narrow any intellectual-property clause that claims your personal projects.
- Verify unfamiliar employers: registration, official website, real staff and a video call you arrange through contact details you found yourself.

# Negotiation

Research the rate for the role in the employer’s market, not only your local one. Decide your target and minimum before the call, give a range in the contract currency, and if asked too early, ask what range they have budgeted and say you will confirm once you understand the scope.

# Common mistakes

- Sending the same CV to a hundred posts and ignoring the location line.
- A CV that lists duties instead of results, with no links to code or a demo.
- Never asking for referrals.
- Starting work with no written contract, or leaving gross, net and fees unclear.
- Paying anything to be hired, or sending identity documents by chat before a verified offer. A message demanding payment for equipment, ID by chat and a decision within 24 hours shows four warning signs; the first alone is enough to stop.
- Assuming the tax rules instead of checking them locally.

# Check yourself

- The team is two hours behind you and both work 09:00 to 17:00. How many hours overlap? *Six: their day is 11:00 to 19:00 on your clock.*
- Which single sign is enough to walk away from an offer? *Being asked to pay to be hired.*
- After 60 untailored applications you have one reply. What do you change? *Fewer, tailored applications to matching posts, with links to work and referral requests.*
