// Retos voluntarios (peligro elegido, más premio). El perfil guarda los activos en p.sellos.
export default [
  { id: 'sello-hambre', nombre: 'Ayuno', desc: 'Una cuarta parte menos de energía', premio: 0.3, mods(st) { st.energia = Math.round(st.energia * 0.75); } },
  { id: 'sello-cristal', nombre: 'De cristal', desc: 'Los golpes quitan el doble', premio: 0.25, mods(st) { st.golpe *= 2; } },
  { id: 'sello-solo', nombre: 'Boca pequeña', desc: 'Túnel más estrecho y sin imán', premio: 0.35, mods(st) { st.rad *= 0.75; st.iman = 0; } },
];
