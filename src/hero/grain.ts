// Value noise in surface coordinates. Fade details smaller than a pixel on camera moves.
export const grain = /* glsl */ `
  float surfaceHash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z)-.5;
  }
  float surfaceGrain(vec2 p) {
    vec2 base=floor(p);
    vec2 t=fract(p);
    t=t*t*(3.-2.*t);
    float bottom=mix(surfaceHash(base),surfaceHash(base+vec2(1,0)),t.x);
    float top=mix(surfaceHash(base+vec2(0,1)),surfaceHash(base+vec2(1)),t.x);
    vec2 footprint=fwidth(p);
    return mix(bottom,top,t.y)*(1.-smoothstep(.55,1.9,max(footprint.x,footprint.y)));
  }
`
