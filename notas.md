---
layout: default
title: "Notas, Crónicas y Opinión"
permalink: /notas/
---

<div class="category-header">
  <p class="section-label">Investigación, Memoria y Pensamiento</p>
  <h1 class="category-title">Notas, Crónicas y Opinión</h1>
  <p class="category-description">
    Un espacio para la profundidad: relatos de memoria, crónicas desde el territorio y reflexiones técnicas para la soberanía.
  </p>
</div>

<hr class="double-divider">

{% assign entradas = site.notas | sort: 'date' | reverse %}
<div class="tarjetas">
  {% for doc in entradas %}
    {% include tarjeta.html doc=doc con_imagen=true %}
  {% else %}
    <p>Estamos preparando nuestras primeras crónicas. Vuelve pronto.</p>
  {% endfor %}
</div>
