// Tog' yo'li balandligi. Fizika tekislikda hisoblanadi, tepalik esa hamma narsaga bir xil balandlik formulasi bilan beriladi.
// HZ: z = mashina turgan joy balandligi, w = kuchi (0 bo'lsa tekis xarita, rasm umuman o'zgarmaydi).
const HZ = { x: 0, y: 0, z: 0, w: 0 };
const HZ_GLSL = 'uniform vec4 hz;\nfloat hzH(vec2 p){return .075*p.y+9.*sin(p.x*.012)+5.*sin(p.y*.021+1.);}\n';
const hzY = (x, z) => .075 * z + 9 * Math.sin(x * .012) + 5 * Math.sin(z * .021 + 1);
{
  const C = THREE.ShaderChunk, L = THREE.ShaderLib, W = 'vec4 hp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nhp=instanceMatrix*hp;\n#endif\nhp=modelMatrix*hp;';
  HZ.flat = C.project_vertex; C.clipping_planes_pars_vertex = HZ_GLSL + C.clipping_planes_pars_vertex;
  C.project_vertex = C.project_vertex.replace('gl_Position', `if(hz.w!=0.){${W.replace(/;(?=v|h)/g, ';\n')}\nmvPosition.xyz+=(viewMatrix*vec4(0.,hzH(hp.xz)-hz.z,0.,0.)).xyz;}\ngl_Position`);
  C.worldpos_vertex = C.worldpos_vertex.replace(/#endif\s*$/, 'if(hz.w!=0.)worldPosition.y+=hzH(worldPosition.xz)-hz.z;\n#endif\n');
  L.sprite.vertexShader = L.sprite.vertexShader.replace(/(vec4 mvPosition = [^;]*;)/, '$1\nif(hz.w!=0.)mvPosition.xyz+=(viewMatrix*vec4(0.,hzH(modelMatrix[3].xz)-hz.z,0.,0.)).xyz;');
  for (const k in L) if (L[k].uniforms) L[k].uniforms.hz = { value: HZ };
  // soya materiali kesish tekisliklarini ulamaydi, shuning uchun unga balandlik formulasi alohida qo'shiladi
  for (const k in L) if (/<(project|worldpos)_vertex>/.test(L[k].vertexShader) && !/<clipping_planes_pars_vertex>/.test(L[k].vertexShader)) L[k].vertexShader = HZ_GLSL + L[k].vertexShader;
}
