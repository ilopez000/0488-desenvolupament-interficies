-- ════════════════════════════════════════════════════════════════════════════
--  Botiga DAM2 · Dades inicials: 3 categories i els 6 productes de sempre
-- ════════════════════════════════════════════════════════════════════════════

INSERT INTO categories (id, nom) VALUES
  (1, 'Roba'),
  (2, 'Accessoris'),
  (3, 'Escriptori');

-- Preus en cèntims. La dessuadora comença esgotada (estoc 0) per veure com ho mostra la web
INSERT INTO productes (id, nom, descripcio, preu_centims, estoc, emoji, categoria_id) VALUES
  ('samarreta', 'Samarreta DAM2', 'Cotó orgànic amb el logo del cicle', 1500, 25, '👕', 1),
  ('dessuadora', 'Dessuadora Prat FP', 'Amb caputxa i butxaca davantera', 3200, 0, '🧥', 1),
  ('gorra', 'Gorra DAM2', 'Talla única, ajustable', 1200, 15, '🧢', 1),
  ('motxilla', 'Motxilla per al portàtil', 'Fins a 15,6 polzades', 2800, 3, '🎒', 2),
  ('tassa', 'Tassa «A la meva màquina funciona»', 'Ceràmica, 350 ml', 900, 12, '☕', 3),
  ('adhesius', 'Paquet d''adhesius', 'React, TypeScript, Vite i Node', 400, 40, '🏷️', 3);
