import { FONTE } from "../src/lib/escala.js";
const hoje = new Date().toISOString().slice(0, 10);
console.log(`fonte registrada em ${FONTE.registradoEm}, validade ate ${FONTE.validadeAte}, hoje ${hoje}`);
if (hoje > FONTE.validadeAte) { console.error("FONTE VENCIDA: revisar a dor e a escala-semente"); process.exit(1); }
console.log("frescor OK");
