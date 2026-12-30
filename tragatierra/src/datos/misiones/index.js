import huerto from './huerto.js';
import cristal from './cristal.js';
import panal from './panal.js';
import { aplica } from './retos.js';
export default aplica([...huerto, ...cristal, ...panal]);
