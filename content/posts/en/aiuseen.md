# Meeting AI in 2023 — I Think Everyone Must Know How to Use It

> Three years ago, before ChatGPT was blocked, I used it for the first time to write an essay. It took me ages — several times longer than writing it myself. Back then I thought, "that's all it is." But **nobody expected AI to grow exponentially. Later I changed my mind — not because it got stronger, but because I finally understood one thing: AI's value doesn't depend on how human-like it is, but on how clearly I know where to use it and where not to.**

> The following are personal views, for reference only.

## 1. Why Use AI

Honestly, my initial reason for using AI was a vulgar one — just two words: **fun**.

But what made me stay wasn't "speed" — it was that it helped me bypass a kind of startup cost. The psychological resistance of not knowing where to start is often bigger than the task itself. AI provides a "there's something to begin with" starting point. Even if that thing is rough, you can at least start modifying it instead of building from zero. This is a simple but very practical liberation.

Of course, this easily slides into an illusion — as if AI can do everything for you. A World Economic Forum analysis in early 2026 put it clearly: introducing AI "usually leads to a measurable temporary decline in business performance," and AI's impact "has always been churning in a vortex of contradictions." In other words, using AI isn't a free lunch. It requires you to invest time to learn, to experiment, to judge when to trust it and when not to.

So why still use it? Because if you don't, you lose a chance to "practice." Familiarity with AI will likely become a basic skill, just as familiarity with **Bing** and **Google** search engines is today. Early adopters aren't necessarily smarter, but they definitely start accumulating that intuition earlier — knowing what to ask, what not to ask, and where answers look suspicious.

## 2. What AI Can Do

If you only see AI as "writing articles, drawing pictures, writing code," you're narrowing it. Its more essential ability is **translating between the vague and the structured**. Give it a muddled complaint and it can organize it into three actionable problems. Give it scattered meeting notes and it can extract decisions and to-dos. Give it a rough direction and it can offer angles you hadn't thought of.

But what it cannot do is equally clear. The World Economic Forum cites data from the *Future of Jobs Report 2025*: between 2025 and 2030, 170 million jobs are expected to be created and 92 million displaced, a net gain of about 78 million — and the core competitiveness of emerging jobs is "precisely those 'human traits' that machines struggle to replicate." Analytical thinking is seen as indispensable by about 70% of surveyed companies. AI excels at pattern recognition and generation, but not at **judging purpose**. It can make things "look right," but whether the thing should be done at all, how much is enough, and what the result means for whom — those remain on the human side.

These ideas may feel far away, but the summary is one sentence: let AI catalyze new industries and jobs. Let AI do the old jobs, the dangerous and repetitive work. AI must be controlled by humans. But right now, the probability of AI losing control is surging — a very dangerous signal. In the past we gave AI a brain; now we need to step on the brakes of that brain. Under normal circumstances, ordinary people won't have access to — or need — the most powerful, highest-compute AI.

My own experience: treat AI as a tireless, knowledgeable intern without a sense of responsibility. It can help you build frameworks, find materials and trial-and-error, but the final decision-maker is you. You need to know where it helped you, and where it may have quietly led you astray.

Code written by AI may be beyond your understanding, so my advice is: keep AI as pure AI, and you do the guiding. If something doesn't have AI, don't touch it — do it by hand.

## 3. Why Not Use Web-Based AI

This section may offend some products, but I think it's the part of this post that deserves the most serious attention.

The privacy issue with web-based AI isn't a hypothetical "what if data leaks" worry — it's a **structural fact already happening**. A 2026 study covering 12 mainstream AI platforms found that most consumer AI providers **use user conversations to train models by default**, using an opt-out rather than opt-in model. Industry transparency is declining — the Foundation Model Transparency Index average fell from 58/100 in 2024 to 40/100 in 2025. Data retention periods and training-use policies are "inconsistently disclosed, often incomplete, and in some cases actively misleading."

I'm not saying web AI can't be used. For everyday, non-sensitive information you're happy to make public, it's fine. But once it involves client data, internal documents, personal privacy or undisclosed decisions, **sending content into a web service that trains on your conversations by default and may leak through third-party scripts is unreasonable from a risk-management perspective**. This isn't a question of technical capability — it's a question of where data flows.

At the same time, most free web AI isn't high-compute. If you use the web version of DeepSeek to develop a C# project or DSH, the result is completely different. With plugin support, many answers become higher quality and more customizable. DeepSeek also calls web and mobile app users the **C-end users** you can't drive away. I don't mean any disrespect — just stating a fact.

## 4. Why Local Deployment Matters in the Future (Regulatory and Personal Perspectives)

If the problem with web AI is that "data leaves your device," the core value of local deployment comes down to one sentence: **data never leaves the device**.

From a personal perspective, this is technically achievable. CoPaw 1.0, released in 2026, explicitly makes "runs locally, data stays on device" its core selling point, supporting Mac / Windows / Linux, with ordinary computers able to run customized small models, making "sensitive data processing more reassuring." Amazon's open-weight model Ergo follows the same logic: closed models lock weights and training data with the provider, while open-weight models let users download and run them on their own hardware, so "prompts, files and data don't have to pass through AI provider servers." Local deployment doesn't necessarily need top-tier hardware or the full capability of frontier models. For many daily, sensitive tasks, a mid-sized model running on your own machine may be "good enough and safer" than a top model running on someone else's server.

But local deployment means far more than personal convenience. From a regulatory perspective, **compliance pressure will only increase in the coming years, not decrease**. Article 50 of the EU AI Act on transparency obligations for AI-generated content has entered implementation. China in 2025 introduced a combination of "regulations + mandatory national standards" for labeling generated and synthesized content, requiring "explicit + implicit labeling" embedded across generation, export, distribution and storage. China follows a path of "small-cut legislation" and "agile governance" — not a comprehensive law all at once, but continuous iteration through departmental rules and standards. This means **compliance requirements will keep being refined and updated, and companies need a technical architecture that can flexibly adapt to changing rules**, rather than locking all data and processing logic inside an external black box.

The truly forward-looking value of local deployment is that it brings questions like "who controls data, who controls the model, who bears compliance responsibility" back into your own hands. When regulators require you to prove how data is processed, trace content origins, and delete or correct when necessary, a cloud service you cannot audit is a structural weakness. A local model running within your control at least gives you the technical foundation to answer those demands.

## 5. Mastering AI Means Mastering the Future — Its Pros, Cons and How to Use It Well

"Mastering AI" is easily misread as "knowing how to write prompts" or "using a few tools." I don't see it that way. A 2026 study on the AI-IPS (AI Information Problem Solving) model proposes five steps: **define the information problem, design and refine prompts, analyze and interpret information, verify and cross-check evidence, organize and present findings**. It notes that effective human-AI collaboration relies on three core abilities: **human-AI collaboration, independent thinking and critical reasoning, and information literacy**. Notice that three of the five steps — defining, verifying and organizing — are not really about "operating AI." They are about **human control over information**.

That's the real meaning of "mastering AI": not commanding it to do things, but always knowing clearly where it sits in the cognitive chain.

The "pros": it lowers the barrier from idea to first draft, expands the breadth of your attempts, and takes on a lot of mechanical information organization.

The "cons": it makes laziness comfortable, makes unverified fluent expression look credible, and disguises "producing a lot" as "thinking clearly."

> The World Economic Forum calls 2026 AI's "year of sober reflection," arguing that "human insight and expertise are becoming key to steering AI tools."

I completely agree, but there's an often-overlooked subtext: **if you don't have insight and expertise, AI won't generate them for you. It only amplifies what you already have — or what you already lack.**

Using AI well, in the end, isn't complicated.

1. **Define the problem before opening the chat**. The clearer you are about what you want to solve, the less likely AI's output will lead you astray.
2. **Treat verification as a default step**. Every fact, number and citation should go through an independent check with full confidence before entering your work.
3. **Stay physically alert with sensitive information**. What can be processed locally shouldn't go to the cloud; what must go to the cloud shouldn't carry sensitive content.
4. **Keep the habit of thinking it through yourself first**. Even a rough framework is better than asking empty-handed. Also review every answer at the end to prevent errors — **the biggest common flaw of domestic AI**.

AI doesn't automatically make anyone smarter. It's an amplifier. Whatever you bring to it is what it amplifies. Mastering AI, ultimately, is mastering **the self that uses it**.

You must know what you want, know what cannot be handed to it, and know when to close the chat and return to your own thinking.

---

1. **Copyright**: © 2026 Kzure Lab. All rights reserved.
2. **Usage**: For research. Questions to chzurelab@outlook.com
3. **Links**: www.codegin.top
