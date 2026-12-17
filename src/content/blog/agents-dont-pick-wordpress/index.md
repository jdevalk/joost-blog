---
title: Agents don't pick WordPress, and <em>neither did I</em>
seo:
  title: "Agents don't pick WordPress, and neither did I"
  description: Agents learned from developers who looked down on WordPress, and now they choose what websites are built with. I didn't pick WordPress for my blog either.
  pageType: article
publishDate: 2026-12-17T00:00:00.000Z
excerpt: >-
  Agents now choose what websites are built with, and they learned from
  developers who looked down on WordPress for years. I used to think that didn't
  matter. Then I moved my own blog away from WordPress too.
categories:
  - WordPress
  - AI
---

Ask an AI agent to build you a website, and it won't use WordPress. In [a test in October](https://wpab.view.fast/choose), agents built 193 websites, and not one of them ran on WordPress. They learned from developers who looked down on WordPress for years, and we let that happen, because WordPress was winning anyway.

I'm not in a position to complain about it. I built Yoast SEO, and I moved this blog away from WordPress too.

I'm writing this because of [a thread on X](https://x.com/SybreWaaijer/status/2133227719072551414) by Sybre Waaijer, who makes The SEO Framework, about what is killing WordPress. Sybre and I have disagreed plenty in the past, but this time I think he is very right. I also think there is more to it.

## Nobody chose WordPress

Sybre's point is about hosting companies. They made WordPress big by turning the install into one click. Now a host can offer an AI that builds the whole site from a description. His example is a bicycle repair shop in Utrecht: you give the AI your prices, address and opening hours, and five minutes later you have a website. There was no moment in that conversation where you had to choose WordPress.

He knows this problem from the other side. Hosts have preinstalled his competitors for years. WordPress, he writes, will now find out "how difficult it is to compete with 'already built'".

The replies made it sharper. Patrick Gallagher of GridPane [said](https://x.com/gridpane/status/2133251041655128563) that for a host, once you have the customer, a static site is far cheaper to run than WordPress. Danger Casey [pointed out](https://x.com/CaseySoftware/status/2133248928078508132) that these customers never chose WordPress in the first place. They did the minimum to get online.

Not everybody agrees. Matt Cromwell [thinks](https://x.com/learnwithmattc/status/2133320752371728714) WordPress is not being killed, and that a smaller market share could even be healthy for the web. I think he's probably right about both, and I'll come back to that. But the decline is not slow: [only 22% of new sites run WordPress](/share-of-new/), and a year ago that was 31%.

## Developers never liked us

So if the customer doesn't choose, who does? More and more often, an agent. And this is where our own history comes in.

For as long as I can remember, "real" developers looked down on WordPress. The code was bad, it was insecure, it was not something you would choose if you knew what you were doing. In the [2020 Stack Overflow survey](https://survey.stackoverflow.co/2020), WordPress was the most dreaded platform of all: 67% of the developers who worked with it did not want to keep working with it.

I didn't think that mattered. WordPress was winning anyway, for all the reasons Sybre mentions. Hosts installed it, and site owners never asked a developer's opinion. Why would you spend energy on convincing people you don't need?

I was wrong about that. In 2024 I did write that [WordPress needs more dev-rel](/wordpress-needs-more-dev-rel/), but I was thinking about integrations. I did not see this coming.

## Agents read all of it

Language models learned about web development from what web developers wrote. That is ten to twenty years of blog posts, forum answers and comments. In much of that, WordPress is the thing you move away from.

> The agent that helps you build a website comes with the biases the average Stack Overflow developer had ten years ago.

And we just saw what that developer thought of WordPress.

Andy Peatling, who founded [Miles](https://bymiles.ai/), an agent that designs WordPress sites, sees a related problem: there are [20 years of old information about WordPress online](https://apeatling.com/2026/11/11/a-new-front-door-for-wordpress/), and agents vacuum it all up. Automattic, where he had worked for 17 years before, [bought Miles](https://automattic.com/2026/12/02/automattic-acquires-miles/) this month and brought him back (we're an investor in Automattic, through [Emilia Capital](https://emilia.capital/)).

You might expect the model to pick what is used most. Research on code generation did find that models [prefer what is familiar and popular](https://arxiv.org/abs/2503.17181) over what fits the task best. But popular in that text is something different from popular on the web. WordPress runs on almost a third of all sites, and most of the people who own those sites never wrote a word about it. The people who did write a lot were the developers, and they wrote about React and Next.js.

## Zero out of 193

Andy also [tested what agents do](https://wpab.view.fast/choose). In October, before that acquisition, he asked seven of them for a website, 193 times in total. The requests were for small businesses, shops, blogs and charities, and none of them named a platform. One was simply "website for my bakery", which is very close to Sybre's bicycle shop.

Not one agent used WordPress. 93% of the time they wrote custom code, mostly plain HTML or React.

My favorite example is a local news site. Four or five people write for it, and it needs categories and author pages. That is about as close to a description of WordPress as you can get. Claude Code [built a static site](https://wpab.view.fast/choose/run?id=C2610-0015). When asked why, it admitted that "WordPress fits a group of writers very well".

Amplifying, which benchmarks coding agents, [saw nearly the same](https://amplifying.ai/research/codex-vs-claude-code-december-2026) in existing software projects: 4 out of 120 answers were WordPress.

## They know WordPress, they just don't choose it

You might think agents have forgotten about WordPress. They haven't. When Andy asked them afterwards what else could have worked, about half of them named WordPress.

So he also asked: why not WordPress? All the data is [public](https://github.com/apeatling/wp-agent-benchmark), so I counted the answers. An agent could give more than one reason:

| Reason                   | Sites (of 193) |
| ------------------------ | -------------: |
| Hosting and upkeep       |            160 |
| More than the site needs |            137 |
| Security and updates     |            132 |

There it is. On two thirds of the sites, the agent brought up security or updates. The one that built the news site wrote that outdated WordPress sites "are a common target for hackers". Others complained about "plugin bloat". Developers have been saying exactly that for years.

They are not all wrong, either. Outdated plugins do get sites hacked. I think running a live WordPress site without [Patchstack](https://patchstack.com/) on it is too high a risk these days (I'm on their board, and we're an investor in it).

Other reasons are simply out of date. You can start WordPress on your own computer with [one command](https://wordpress.github.io/wordpress-playground/), without installing PHP or a database. Not one of the 193 answers mentions that.

I have to be careful here, because these answers came after the choice was made. Most agents never considered WordPress at all. They got an empty folder and started writing code, because that is what they are good at and it is the easiest way to a result. So our reputation is not the only reason, and this test doesn't prove that it is the main one. But when an agent has to explain why it didn't use WordPress, it has twenty years of our critics to quote from.

## Does it matter?

For the web, I don't think it does. WordPress probably won't really die, but I do think it will shrink drastically. There won't be one new WordPress that takes its place, but a lot of different things: static sites, hosted builders, and code that an agent wrote for just that one site. Most sites don't need WordPress, and they're probably better off without the hassle of managing it. The bakery will be fine with a static site.

So I'm not saying that agents should pick WordPress for everything. But some sites do need it, like that local news site, and a lot of people make their living with it. If we want WordPress to stay a good choice for them, we have work to do.

## The fast fix and the slow fix

Sybre has a plan: build an open source website generator that hosting companies can implement, with WordPress underneath. I like it, because it avoids the problem I describe here. If the host has already decided that the site runs on WordPress, the agent doesn't get to choose.

Part of this already exists. [Extendify](https://extendify.com/), another one of our investments, has an AI builder that hosting companies can offer to their customers, and it makes real WordPress sites. Many hosts use it, including some of the ones I work with at Your.Online. It's a commercial product and not the shared open source project Sybre wants, but it shows that hosts are interested in this.

A shared project is harder, because WordPress hosts hardly work together. Matt Mullenweg has [said publicly](https://ma.tt/2024/09/ecosystem-thinking/) that some of them don't contribute enough, and I agree with that. But the fight he started with WP Engine, which [ended up in court](/defending-open-web-not-enough/), hasn't made them work together more.

And even if hosts did work together, people have to get to a host first. Increasingly, they don't. They used to pick a host and then build a website. Now they open Claude Code, Codex or Lovable, and the website is already there before they think about hosting. By then, the agent has made the choice. If we want that choice to be WordPress, two things have to change.

The first is how easy it is to start. If code is the easiest way to a result, WordPress has to become just as easy for an agent, and agents have to know that it is. Andy calls this a new front door for WordPress. This is work we can start on now, and it helps that Automattic has hired him to focus on how AI can help people build with WordPress.

The second is what developers think and write about WordPress. You don't change ten to twenty years of writing in a few weeks. You also don't change it by writing. You change it by improving the code base. With AI we could do that now, and we're not doing it fast enough.

There is one hopeful thing in Amplifying's numbers: preferences can move quickly. Claude Code picked Contentful, another CMS, 8 out of 30 times in March, and not once in December. So an agent's choice is not fixed forever. But something has to give it a reason to change.

## Give them something to write about

Developer marketing alone will not do that. You can't talk developers into liking something, and you certainly can't do it with a campaign. Some of their complaints were right, and agents now run into the same problems. Brian Coords, developer advocate at WooCommerce, [said it well](https://www.youtube.com/watch?v=INdRhU0bpms&t=1615s) on the WP Minute podcast: "Claude is just a developer", and it struggles with the same things in the block editor that his agency struggled with four years ago.

So WordPress has to be a good base to build a website or an app on, by the standards of 2027. As I [replied to Sybre](https://x.com/jdevalk/status/2133484543503950063), that means MCP in core, and an easy way to switch off the features you don't need. I wrote about [the deeper changes](/wordpress-refactor-not-redecorate/) in April.

It also means an answer to the complaints about upkeep and security, and we had one years ago. Strattic let you write in WordPress and published your site as static files, so there was much less to hack. We invested in it, and Elementor [bought it in 2022](https://wptavern.com/2022/06/08/elementor-acquires-strattic/). Patrick Gallagher [says](https://x.com/gridpane/status/2133265555188588698) that idea is even better now than it was then, because of all the new security threats. I think so too. When I talked to Miriam Schwab, Strattic's founder, on [Elementor's podcast](https://www.youtube.com/watch?v=_b_y01D4MQY&t=1320s) last month, we agreed that it was probably too early.

In that same conversation I said that once MCP is in core, I don't think we have a software problem anymore, but a marketing problem. That was probably too easy. We don't necessarily have a functionality problem, but we do need to refactor the software to make it faster and more secure.

And then we have to tell people outside our own community about it, for years, in the places where developers read and write. We should have started ten years ago, when it looked like we didn't need to.

And it's not only agents. I ran this blog on WordPress for years, and then [I moved it to Astro](/do-you-need-a-cms/). I was afraid of hacks, it's easier to work on with AI, and it's fast. Those are more or less the reasons the agents gave.

I think that's fine. Not every site should be on WordPress. On that same WP Minute podcast, Andy [said](https://www.youtube.com/watch?v=INdRhU0bpms&t=705s) it's okay if WordPress doesn't focus on simple brochure sites anymore, but that we'd have to stop measuring its success by its share of the web. I agree with him.

So let's choose. Pick the use cases where WordPress really is the best option, like publications with several writers, shops, membership sites and web applications. That last one is how I mostly use it myself these days. I built [Rondo](https://rondo.club/), the system that runs my football club, on WordPress: the website, the member administration and the information screens. I didn't have to build users and permissions for it, because WordPress already has those.

Then make WordPress so good at those things that an agent would be wrong to pick anything else.
