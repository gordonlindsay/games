/* A posed man as plain corners, for Blender */
PROOF.posed = (m) => {
  const { A, H } = PP.data, P = A['pos.' + m.build], B = A.bone, W = A.weight, b = m.bones, n = H.corners, v = [];
  for (let i = 0; i < n; i++) { const p = [P[3*i]/16000, P[3*i+1]/16000, P[3*i+2]/16000], o = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = W[4*i+k]/255; if (w) for (let r = 0; r < 3; r++) { const a = B[4*i+k]*12 + 4*r; o[r] += w*(b[a]*p[0] + b[a+1]*p[1] + b[a+2]*p[2] + b[a+3]); } } v.push(...o.map(x => +(x*m.sc).toFixed(4))); }
  const out = { v, f:Array.from(A.index), part:Array.from(A.part), pat:Array.from(A.pat).filter((_, i) => i%2).map(x => x/8192), cuff:Array.from({ length:n }, (_, i) => PP.data.info[4*i+2]/255) };
  if (m.hair) { const h = `hair.${m.hair}.`, F = H.builds[m.build].hair, Q = A[h + 'pos'], a = PP_B.head*12; out.hair = { v:[], f:Array.from(A[h + 'index']), uv:Array.from(A[h + 'uv']).map(x => +(x/65535).toFixed(4)), name:m.hair }; for (let i = 0; i < Q.length/3; i++) { const p = [Q[3*i]/16000, Q[3*i+1]/16000, Q[3*i+2]/16000], q = [0, 1, 2].map(r => F[4*r]*p[0] + F[4*r+1]*p[1] + F[4*r+2]*p[2] + F[4*r+3]); for (let r = 0; r < 3; r++) out.hair.v.push(+((b[a+4*r]*q[0] + b[a+4*r+1]*q[1] + b[a+4*r+2]*q[2] + b[a+4*r+3])*m.sc).toFixed(4)); } }
  return out;
};
