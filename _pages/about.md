---
layout: profile
permalink: /
title: About
redirect_from: [/about/, /about.html]
---
<section class="hero">
<div class="intro">
<h1>Yi Ru (Helen) Wang</h1>
<p>I'm a Ph.D. student at the <strong>University of Washington</strong> in Seattle, advised by <a href="https://goodrobot.ai">Siddhartha Srinivasa</a> and <a href="https://homes.cs.washington.edu/~fox/">Dieter Fox</a>.</p>
<p>My research lies at the intersection of robot learning and human–robot interaction. I'm interested in how people can probe the capabilities of learned robot policies through evaluation and shape their behavior through interaction.</p>
<p>Much of my work examines how the tasks we choose and the metrics we use influence our understanding of what robots have learned. I develop methods that enable people to <a href="#robocommons">specify manipulation tasks in natural language</a>, <a href="#roboeval">characterize policy behavior beyond binary task success</a>, and <a href="#aha">identify and explain manipulation failures</a>.</p>
<p>I'm particularly interested in how we can extend this feedback to the course of task execution, when people can still influence the outcome. How can robots learn to communicate with people, incorporate corrections into ongoing actions, and generalize from these interactions to new tasks?</p>
<div class="social">
<span class="email"><a href="mailto:{{ site.author.email }}">Email</a><button data-copy="{{ site.author.email }}" aria-label="Copy email address" title="Copy email address"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="7" y="7" width="10" height="11" rx="2"/><path d="M4 13H3V2h10v2"/></svg></button></span>
<a href="{{ site.author.googlescholar }}">Scholar</a>
<a href="https://github.com/{{ site.author.github }}">GitHub</a>
<a href="{{ site.author.linkedin }}">LinkedIn</a>
<a href="https://x.com/{{ site.author.twitter }}" aria-label="X profile for Yi Ru Wang">X</a>
</div>
</div>
<img class="portrait" src="{{ site.baseurl }}/images/{{ site.author.avatar }}" width="1024" height="1024" alt="Yi Ru (Helen) Wang">
</section>
<section id="research" class="featured">
<div class="heading"><h2>Selected research</h2><div class="actions"><button class="motion" hidden>Pause previews</button><a href="{{ site.baseurl }}/publications/">All publications</a></div></div>
{% for project in site.data.gallery %}
{% assign paper = site.publications | where: 'image', project.image | first %}
{% assign file = project.image | split: '.' | first %}
<details class="project" id="{{ project.name | downcase }}">
<summary>
{% include project-video.html media=project.image title=project.name %}
<span><strong>{{ project.name }}</strong>{{ project.summary }}</span>
</summary>
<div class="description">
<div class="level" role="group" aria-label="Explanation for {{ project.name }}">
<button aria-pressed="true">Intuition</button><button aria-pressed="false">Technical</button>
</div>
<p class="simple">{{ project.note }}</p>
<div class="technical" hidden>
<p>{{ project.technical }}</p>
<details class="definition"><summary>{{ project.term }}</summary><p>{{ project.definition }}</p></details>
</div>
{% include project-video.html media=project.image title=project.name %}
{% if project.image contains '.jpg' %}<a href="{{ site.baseurl }}/images/{{ project.image }}">Full figure</a>{% endif %}
<a href="{% if file == 'molmo_act' %}https://molmo-act.github.io{% else %}{{ paper.website }}{% endif %}">Project site</a>
<a href="{{ paper.paperurl }}">Paper</a>
{% if paper.code %}<a href="{{ paper.code }}">Code</a>{% endif %}
</div>
</details>
{% endfor %}
</section>
<section id="news">
<h2>News</h2>
{% for item in site.data.news %}
{% if forloop.index == 5 %}<details><summary>Earlier news</summary>{% endif %}
<div class="item news-{{ item.type }}">
<strong>{% include news-icon.html type=item.type %}{{ item.date }}</strong>
<div>{{ item.text | markdownify }}</div>
</div>
{% if forloop.last and forloop.index >= 5 %}</details>{% endif %}
{% endfor %}
</section>
<section id="about">
<h2>About me</h2>
<p>At UW’s Paul G. Allen School, I work with the <a href="https://personalrobotics.cs.washington.edu/">Personal Robotics Lab</a> and the <a href="https://rse-lab.cs.washington.edu/people/">Robotics and State Estimation Lab</a>. My Ph.D. research is supported by an <a href="https://www.nserc-crsng.gc.ca/Students-Etudiants/PG-CS/cgrsd-besrd_eng.asp">NSERC doctoral scholarship</a> and the Amazon Robotics Scholarship. </p>
<p>I’ve also worked at the <a href="https://allenai.org">Allen Institute for AI</a> and <a href="https://research.nvidia.com/labs/srl/">NVIDIA Seattle Robotics Lab</a>.</p>
<details><summary>Background and awards</summary>
{% capture history %}{% include history.md %}{% endcapture %}
{{ history | markdownify }}
</details>
<p>Interested in working together? <a href="mailto:{{ site.author.email }}">Email me</a> or reach out on <a href="{{ site.author.linkedin }}">LinkedIn</a> or <a href="https://x.com/{{ site.author.twitter }}">X</a>.</p>
</section>
