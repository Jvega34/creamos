---
layout: default
title: Inicio
---

<div class="home-grid-layout">

  <div class="main-column">
    <section class="latest-posts">
      <h2 style="font-family: 'Playfair Display', serif; font-size: 1.8rem; color: #63055d; border-bottom: 3px solid #ffcc29; display: inline-block; padding-bottom: 5px; margin-bottom: 30px;">
        {{ site.data.inicio.entradas_titulo }}
      </h2>

      {% for post in site.posts limit: site.data.inicio.entradas_cantidad %}
      <article class="featured-story" style="margin-bottom: 40px;">
        <p style="color: #666; font-weight: 700; text-transform: uppercase; font-size: 0.75rem; margin-bottom: 5px;">
          {{ post.date | date: "%d/%m/%Y" }} | {{ post.categories | join: ", " }}
        </p>
        <h3 style="font-family: 'Playfair Display', serif; font-size: 2.2rem; margin-top: 0; line-height: 1.1;">
          <a href="{{ post.url }}" style="text-decoration: none; color: #111;">{{ post.title }}</a>
        </h3>
        <p style="font-size: 1.1rem; color: #444;">
          {% if post.description %}{{ post.description }}{% else %}{{ post.excerpt | strip_html | truncatewords: 30 }}{% endif %}
        </p>
        <a href="{{ post.url }}" style="font-weight: 700; color: #63055d; text-decoration: none; border-bottom: 2px solid #ffcc29;">
          {{ site.data.inicio.entradas_enlace }} →
        </a>
      </article>
      {% if forloop.last == false %}
        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
      {% endif %}
      {% endfor %}
    </section>

    {% if site.data.inicio.cifras and site.data.inicio.cifras.size > 0 %}
    <section style="margin-top: 50px;">
      <h3 style="font-family: 'Playfair Display', serif; font-size: 1.5rem;">{{ site.data.inicio.cifras_titulo }}</h3>
      <div class="data-dashboard">
        {% for cifra in site.data.inicio.cifras %}
        <div class="data-card">
          <h4>{{ cifra.titulo }}</h4>
          <div class="data-value">{{ cifra.valor }}</div>
          <p>{{ cifra.descripcion }}</p>
        </div>
        {% endfor %}
      </div>
    </section>
    {% endif %}
  </div>

  <aside class="home-sidebar">
    <h3 class="sidebar-title">{{ site.data.inicio.cacareos_titulo }}</h3>
    {% assign cacareos_ordenados = site.cacareos | sort: 'date' | reverse %}
    {% for post in cacareos_ordenados limit: site.data.inicio.cacareos_cantidad %}
      <div class="sidebar-card">
        <div style="font-size: 0.7rem; font-weight: 700; color: #666;">
          #{{ post.number }} | {{ post.date | date: "%d/%m" }}
        </div>
        <h4><a href="{{ post.url }}" style="text-decoration: none; color: #111;">{{ post.title }}</a></h4>
      </div>
    {% endfor %}
    <a href="/cacareos" style="display: block; margin-top: 20px; font-size: 0.8rem; font-weight: 700; color: #63055d; text-decoration: none;">
      {{ site.data.inicio.cacareos_enlace }} →
    </a>
  </aside>

</div>
