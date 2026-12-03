/* Shared tuning; classic scripts share only the SC namespace. */
'use strict';
window.SC = {
  WIDTH: 1280, HEIGHT: 800, STEP: 1 / 120, LAPS: 3, ROAD: 38,
  COLORS: ['#ffcb61', '#66d9e8', '#f57891', '#c6abff'],
  NAMES: ['YOU', 'AQUA', 'ROSE', 'VIOLET'],
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  angle: a => Math.atan2(Math.sin(a), Math.cos(a)),
  time: t => t == null ? '—' : `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`,
  ordinal: n => ['1st', '2nd', '3rd', '4th'][n - 1]
};
