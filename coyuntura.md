---
layout: default
title: Análisis de Coyuntura
---

<div class="category-header">
  <p class="section-label">Archivo de Investigaciones</p>
  <h1 class="category-title">Coyuntura Nacional</h1>
  <p class="category-description">Análisis técnico y político sobre la realidad colombiana, procesado desde nuestro laboratorio de datos.</p>
</div>

<hr class="double-divider">

<div class="tarjetas">
  {% for post in site.categories.coyuntura %}
    {% include tarjeta.html doc=post con_imagen=true %}
  {% else %}
    <p>Próximamente publicaremos nuevos análisis en esta sección.</p>
  {% endfor %}
</div>
