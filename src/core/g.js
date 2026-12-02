// Shared mutable values that more than one module reassigns (an imported binding can't be reassigned).
// Split out of main.js in v0.23.3; read and write them as G.name.
export const G = {};
