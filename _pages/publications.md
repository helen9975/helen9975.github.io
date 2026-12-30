---
layout: profile
title: Publications
permalink: /publications/
---
<section>
<div class="heading"><h1>Publications</h1><a href="{{ site.author.googlescholar }}">Google Scholar ↗</a></div>
<div class="filters">
<label>Topic <select id="topic"><option value="">All topics</option>{% for topic in site.data.themes %}<option>{{ topic[0] }}</option>{% endfor %}</select></label>
<label>Year <select id="year"><option value="">All years</option>{% assign years = site.publications | map: 'date' %}{% assign last_year = '' %}{% for date in years reversed %}{% assign yr = date | date: '%Y' %}{% if yr != last_year %}<option>{{ yr }}</option>{% endif %}{% assign last_year = yr %}{% endfor %}</select></label>
<output aria-live="polite"></output><button class="motion" hidden>Pause previews</button>
</div>
{% for post in site.publications reversed %}
{% assign year = post.date | date: '%Y' %}
{% if post.venue contains '2026' %}{% assign year = '2026' %}{% endif %}
<article data-year="{{ year }}" data-topics="{% for theme in site.data.themes %}{% for key in theme[1] %}{% if post.url contains key %}{{ theme[0] }} {% endif %}{% endfor %}{% endfor %}">
<div>
{% if post.image %}
<a class="preview" href="{{ site.baseurl }}/images/{{ post.image }}" aria-label="Open original media for {{ post.title | escape }}">
{% include project-video.html media=post.image title=post.title %}
</a>
{% endif %}
</div>
<div>
<strong>{{ post.venue }}{% unless post.venue contains '2026' %} · {{ post.date | date: '%Y' }}{% endunless %}</strong>
<h3>{{ post.title }}</h3>
<div>{{ post.authors | replace: 'Yi Ru Wang', '<strong>Yi Ru Wang</strong>' }}</div>
<p>{{ post.excerpt }}</p>
<a href="{{ post.paperurl }}">Paper ↗</a>
{% if post.website %}<a href="{{ post.website }}">Project ↗</a>{% endif %}
{% if post.code %}<a href="{{ post.code }}">Code ↗</a>{% endif %}
<details class="bib"><summary>BibTeX · arXiv</summary>
<pre>@misc{robotics{{ post.paperurl | split: '/' | last | remove: '.' }},
  title = &#123;&#123;{{ post.title }}&#125;&#125;,
  author = { {{ post.authors | remove: '*' | replace: ', ', ' and ' }} },
  year = { 20{{ post.paperurl | split: '/' | last | slice: 0, 2 }} },
  eprint = { {{ post.paperurl | split: '/' | last }} },
  archivePrefix = {arXiv},
  url = { {{ post.paperurl }} }
}</pre>
<button data-copy>Copy BibTeX</button>
</details>
</div>
</article>
{% endfor %}
</section>
