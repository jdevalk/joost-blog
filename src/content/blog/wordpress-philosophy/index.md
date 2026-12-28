---
title: WordPress' philosophy still holds up. <em>Does WordPress?</em>
seo:
  title: "WordPress' philosophy in the age of AI: does it still hold up?"
  description: I went through all eight of WordPress' design philosophies. Most are still right in the age of AI. WordPress itself follows fewer of them than it should.
  pageType: article
publishDate: 2026-12-28T00:00:00.000Z
excerpt: >-
  WordPress has eight design philosophies. I went through all of them with two
  questions: is this still right now that we have AI, and does WordPress follow
  it? The philosophies did better than WordPress did.
categories:
  - WordPress
  - AI
draft: true
password: philosophy-ec8464fb
toc: true
---

WordPress has a page with [its philosophy](https://wordpress.org/about/philosophy/): eight principles that explain how the software should be designed. They were written for a world where a person installs WordPress, clicks through the admin and writes a post.

That world is changing. [Agents don't pick WordPress](/agents-dont-pick-wordpress/), and [only 22% of new sites](/share-of-new/) run it. So I went through all eight, and asked two questions about each. Is this still the right call, now that we have AI? And does WordPress follow it?

| Philosophy                  | Still right?                 | Does WordPress follow it?            |
| --------------------------- | ---------------------------- | ------------------------------------ |
| Out of the box              | Yes, and the bar is higher   | For people, yes. For agents, not yet |
| Design for the majority     | Yes, but it's a new majority | Not consistently                     |
| Decisions, not options      | Yes                          | No                                   |
| Clean, lean, and mean       | Yes, with a different 80%    | No                                   |
| Striving for simplicity     | Yes, and for the code too    | For updates, yes. Otherwise no       |
| Deadlines are not arbitrary | Yes                          | Mostly                               |
| The vocal minority          | Only half                    | No                                   |
| Our bill of rights          | More than ever               | In the license, not on .org          |

## Out of the box

The promise is that you have a working WordPress within five minutes, with almost no setup. That was a great promise when the alternative was an afternoon of FTP and config files.

Today, five minutes buys you a lot more elsewhere. In [the test I wrote about](/agents-dont-pick-wordpress/) this month, Claude Code was asked for a local news site with a handful of writers, and it built one. That is exactly the type of site WordPress is good at. But a new WordPress install would have given those writers an empty site. The new default theme in WordPress 7.2, Ipsum, is even designed as a blank canvas.

The installer itself still does what it promised. But most people never see it, because their host installs WordPress for them. What they get out of the box is whatever that host puts in it, and WordPress itself has little to say about that.

WordPress is working on this. It just published [a guide for AI agents](https://wordpress.org/agents/). You paste a prompt into your agent, and the guide tells it which questions to ask, how to pick plugins, and how to show you a working draft before you pay for hosting. It has starting points for more than twenty types of sites, and a news site is one of them. I think it's a very good step. But you have to know about it, and you have to want WordPress already. Somebody who just asks an agent for a news site will not get this guide.

"Out of the box" should also mean that your agent can work with the site once it's there, and that part is not ready. You need to install the [MCP Adapter](https://wordpress.org/plugins/mcp-adapter/) plugin, make sure there are useful abilities for it to call, and create an application password by hand. The abilities that core itself has for content, users and settings [can only read](https://make.wordpress.org/core/2026/11/24/core-abilities-for-content-users-and-settings-in-wordpress-7-2/). WordPress' own AI team [says](https://make.wordpress.org/ai/2026/10/28/wordpress-for-the-agentic-web/) this "is not a scalable approach for the broad WordPress user base". They want to fix it in WordPress 7.3, which is [proposed for April](https://make.wordpress.org/core/2026/12/14/2027-majors/). I hope they make it.

## Design for the majority

This one says that most users are not technical, and just want to write without being interrupted. Design for them, and not for the developers.

I agree with not designing for developers. But I think the majority is a different group now. The typical WordPress user used to want a few pages and maybe a blog. AI serves that person very well, and [they may not need a CMS at all](/do-you-need-a-cms/). The people who still need WordPress have a publication with several writers, a shop, a membership site or an application.

Those are the people WordPress should design for. Agents will do some of the work on their sites, so agents are users too.

Does WordPress do that? The new guide for agents gives the clearest answer I know of. It says to choose WordPress when people need to edit the content, when you need accounts, or when you sell something. It even tells agents when something else may fit better, like for a single static page. That's the kind of choice I mean.

But the software and the philosophy page don't make that choice yet. Take real-time collaboration, the feature that lets several people edit a post together. In April [I wrote](/wordpress-refactor-not-redecorate/) that most sites would never use it, and I still think so. For a publication, it could be very useful. But the philosophy page describes somebody who writes alone. If WordPress wants to build for teams, it should say so on that page, and then make other choices for teams as well.

## Decisions, not options

Every option you give a user is a decision you force them to make. If they don't understand the question, it only frustrates them.

Agents have trouble with too many options as well. There are classic themes and block themes, patterns, block styles, `theme.json` and custom CSS, and often you can solve the same problem in several of them. A developer learns over the years which one to use. An agent has to work it out again for every site, unless somebody decides for it. The new guide does that: it tells agents to use a block theme. That's a good decision, and I'd like to see WordPress itself make more of them.

I would add one thing. A setting that confuses a site owner can be fine for an agent, as long as the agent can find it and change it. So you can take many options out of the interface and still offer them through an API.

WordPress isn't there yet. Core's new ability for settings can read some of them, but not change them. The interface, meanwhile, still has options that hardly anybody needs. In 7.2, the Writing settings let you enter a POP3 mail server, so you can publish posts by sending an email to a secret address.

And new options are still being added. WordPress 7.2 introduced `/random/`, a URL that sends visitors to a random post. It's on by default, and it [came with its own field](https://make.wordpress.org/core/2026/11/05/your-content-is-going-to-get-more-random/) on the Permalinks screen, so you can change the word "random" in the URL. I can't think of a better example of an option that should have been a decision. Or really, if you follow the next principle, something that should not be there at all.

## Clean, lean, and mean

This is the size of the WordPress download:

| Version | Released      | Download |
| ------- | ------------- | -------: |
| 5.0     | December 2018 |  11.4 MB |
| 6.0     | May 2022      |  22.8 MB |
| 7.0     | May 2026      |  31.5 MB |
| 7.2     | December 2026 |  44.1 MB |

It grew by 40% in the last seven months alone. Download size is not the same as speed. A lot of this is JavaScript for the editor and for processing images in the browser, and your visitors don't load that. Still, this is the project that promises to always stay lean.

The rule behind that promise is that core only gets features that at least 80% of users will appreciate. Plugins do the rest. The page even gives a test: if most users want to turn a new feature off right away, WordPress got it wrong. The block editor became the default in December 2018. Eight years later, [Classic Editor](https://wordpress.org/plugins/classic-editor/), the plugin that turns it off, has more than 8 million active installs. That is not a majority of all WordPress sites, but I don't know of any other feature that so many people installed a plugin to get rid of.

### A different 80%

I do think the 80% rule needs an update. It counts features that people see and use. An agent can now write many of those as a small plugin for just your site. What it should not have to write is the foundation: users, permissions, a good data model, [custom fields](/wordpress-custom-fields-in-core/), a safe way for agents to log in. Hardly any user will ever ask for a better data model, but almost every site would benefit from one.

So I'd change the question from "will 80% of users use this?" to "will 80% of sites build on this?" By that rule, MCP belongs in core, and `/random/` belongs in a plugin. In 7.2 it's the other way around, although MCP is planned for 7.3. AI features now [first have to show adoption and practical value](https://make.wordpress.org/core/2026/09/18/roadmap-to-7-2/) before they are considered for core. I think that's a good rule, and I'd like to see it used for everything else too.

## Striving for simplicity

WordPress should get easier to use with every release. If agents do part of the work, that goes for the code and the concepts too, and not only for the interface.

The page uses updates as its example, and there WordPress deserves a lot of credit. It brags about updating with one click, and since then it got even better: many sites now update without any click. WordPress 7.2 came out on December 8, and less than three weeks later it runs on [52% of WordPress sites](https://wordpress.org/about/stats/). Very few platforms can do that with software that other people host.

Yet upkeep is still what people hold against WordPress, and agents do too. In the test I mentioned earlier, agents brought up security or updates on 132 of the 193 sites when they had to explain why they didn't use WordPress. Core is not where the risk is. According to Patchstack, [91% of the new vulnerabilities in 2025](https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/) were in plugins. The ones that attackers go for most are typically exploited about five hours after they become public. Hardly any site owner updates that fast by hand. (I'm on Patchstack's board, and we're an investor in it.)

So I would turn on automatic updates for plugins by default. Core already updates itself on new sites, but for plugins you still have to switch it on yourself. That made sense when a bad update could take your site down and nobody would notice. But WordPress now goes back to the old version if an automatic plugin update causes a fatal error. And since September, WordPress.org [checks every plugin release for security problems](https://make.wordpress.org/plugins/2026/09/09/automated-security-review-for-plugin-releases/) before it sends it out, and blocks the risky ones.

The hard parts are already there. I would start with new sites, like core did, and let people who want to test updates first switch it off. It won't fix everything, because some plugins never get a patch, and an update can break your checkout without a fatal error. But most site owners can't judge whether an update is urgent, and by the "decisions, not options" principle, WordPress shouldn't ask them to.

WordPress already gives this advice, just not to you. [Its guide for agents](https://github.com/WordPress/agent-guide/blob/trunk/guide/core/choose-wordpress.md) says to turn on automatic plugin updates on every site they build. If that's right for every site an agent builds, it should be the default for everybody.

Making the rest simpler is harder, because WordPress adds new ways to do something and rarely removes the old one. There is a good reason for that. Backward compatibility is why sites from ten years ago still work, and I don't want to lose it. But it does mean that every release has more to learn than the one before, for people and for agents.

## Deadlines are not arbitrary

WordPress 7.0 was planned for April 9. It was [delayed](https://make.wordpress.org/core/2026/03/31/extending-the-7-0-cycle/) to get real-time collaboration right. On May 8, Matt Mullenweg [took the feature out](https://make.wordpress.org/core/2026/05/08/rtc-removed-from-7-0/) after all, and 7.0 came out on May 20. So everybody waited six weeks for something that wasn't in the release.

This principle was written to prevent that. WordPress aims for three major releases a year, and a feature that isn't ready waits for the next one. Removing real-time collaboration was the right decision, but it should have been made in March.

AI makes this more important. Writing code is getting cheap, so there will always be another feature that is almost done. Reviewing it, testing it and maintaining it for twenty years is still expensive.

Apart from 7.0, WordPress does fairly well here. In 2025 there were only two major releases, but this year there were three, and 7.2 came out on the planned day. There is now also [a proposal for release channels](https://make.wordpress.org/core/2026/12/14/proposal-release-channels-for-wordpress/), like Chrome has. Sites could choose to get new features early, and a feature would only move to everybody once it's proven. I like that a lot, because it takes away much of the pressure to squeeze things into a release.

## The vocal minority

Only about 1% of people online create the content that everybody else reads. So the people who complain on forums are not your average user, and you shouldn't build for them alone. WordPress says it talks to the quiet users at WordCamps instead.

I only half agree with this one now. The loud people are still not the average user. But you can't afford to ignore them anymore, because AI learned from what they wrote. For years, developers wrote that WordPress was bad, and we shrugged because our users didn't read it. Now [their agents repeat it](/agents-dont-pick-wordpress/). The 1% trained the thing that the other 99% asks for advice.

I also don't believe the WordCamp part. Most people you meet at a WordCamp work with WordPress for a living, so they are a vocal minority too. You will rarely meet the editor of a small publication there, or somebody who runs a shop. You certainly won't meet the people who asked an AI for a website and never heard the word WordPress. If you want to know what they need, you have to go and look for them.

And the biggest decisions, like the one about real-time collaboration, are made by one person. I agreed with that one, but this principle promises something else. (We're an investor in Automattic, Matt's company, through [Emilia Capital](https://emilia.capital/).)

## Our bill of rights

The last one is the GPL. You can run WordPress for any purpose, study and change it, share it, and share your changed version.

AI makes these freedoms worth much more. Everybody was always allowed to change the code, but in practice you had to be a developer, or pay one. Now anybody with an agent can do it. You can't tell an agent to change how Wix works on the inside. With WordPress, you can. I think that's the best argument for WordPress we have right now, and we hardly use it.

The protection behind those freedoms is getting weaker, though. The GPL works because of copyright, and [AI is eroding that](/rise-architect/). I don't think WordPress has an answer to it yet.

Does WordPress live up to its own bill of rights? For the software, yes. The plugins and themes on WordPress.org are GPL too. But the license doesn't give you a right to the service that delivers them, and to their updates. In 2024, WP Engine was cut off from it, and the listing of its plugin Advanced Custom Fields was taken over. It took [a judge](https://webhosting.today/2026/09/29/automattic-is-not-an-owner-of-the-wordpress-marks-it-asserted-in-court-a-judge-rules/) to reverse both for now, and the trial is planned for October 2027. None of that violated the GPL, which is why I think a license [is not enough](/who-can-cut-you-off/).

## What I would change on the page

Most of the page still holds up, even though it was written long before AI. I would change four things:

1. Say who WordPress is for, like the guide for agents does, and that agents are users too.
2. Make the 80% rule about what sites are built on, and not about which features people use.
3. Add security, because the page doesn't mention it at all.
4. Extend the bill of rights to WordPress.org, so that it covers how you get your updates too.

The rest can stay, but WordPress has to start following it. For a publication, a shop or a membership site, I still think it can be the best choice. A leaner and safer core, that makes more decisions for you, would make that a lot easier to defend.
